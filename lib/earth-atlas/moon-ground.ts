import { addProtocol } from "maplibre-gl";
import {
    APOLLO_SITES,
    HEIGHTS,
    SURFACE,
    trekUrl,
} from "@/lib/earth-atlas/moon-sources";

/**
 * NASA's lunar tiles are equirectangular; MapLibre wants Web Mercator. Columns
 * of level z − 1 there and level z here are the same strips of longitude, so
 * only rows need resampling. One custom protocol does it in the browser:
 *
 *   lunar://image/{layer}/{jpg|png}/{z}/{x}/{y}
 *   lunar://height/{z}/{x}/{y}      (terrarium encoding, plain metres)
 */

const SIZE = 256;
const CACHE_LIMIT = 96;

/** Fitted to the 8-bit height tiles; within 50 m at Apollo 11, 15 and 17. */
const METRES_PER_GREY = 78.1;
const LOWEST_METRES = -9150;
const BLUR = 3;

const LIFTS = new Map<string, number>([
    [SURFACE, 0.35],
    ...APOLLO_SITES.map(({ layer, lift }) => [layer, lift] as const),
]);
const BOUNDS = new Map<string, readonly number[]>(
    APOLLO_SITES.map(({ layer, bounds }) => [layer, bounds])
);

class TileError extends Error {
    constructor(readonly status: number) {
        super(`Lunar tile: ${status}`);
    }
}

/** Neighbouring tiles share their sources, so recent ones are kept decoded. */
const cache = new Map<string, Promise<ImageBitmap>>();

function fetchTile(url: string): Promise<ImageBitmap> {
    const known = cache.get(url);
    if (known) {
        cache.delete(url);
        cache.set(url, known);
        return known;
    }
    const tile = (async () => {
        const response = await fetch(url);
        if (!response.ok) throw new TileError(response.status);
        return createImageBitmap(await response.blob());
    })();
    cache.set(url, tile);
    tile.catch(() => cache.delete(url));
    // Dropped tiles may still be in use; the browser frees them afterwards
    if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value!);
    return tile;
}

function newCanvas(width: number, height: number, readBack = false) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: readBack })!;
    return { canvas, ctx };
}

/** Pixel row in the equirectangular level for a pixel row of a Mercator tile. */
function sourceRow(z: number, y: number, row: number): number {
    const v = (y + row / SIZE) / 2 ** z;
    const lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * v)));
    return (0.5 - lat / Math.PI) * SIZE * 2 ** (z - 1);
}

async function reprojectImage(
    layer: string,
    kind: "jpg" | "png",
    z: number,
    x: number,
    y: number
): Promise<ImageBitmap> {
    const level = z - 1;
    // A close-up mosaic ends at its bounds, and past them the server has nothing
    const [, south, , north] = BOUNDS.get(layer) ?? [0, -90, 0, 90];
    const rowOf = (lat: number) => ((90 - lat) / 180) * 2 ** level;
    const first = Math.max(
        Math.floor(rowOf(north)),
        Math.floor(sourceRow(z, y, 0) / SIZE)
    );
    const last = Math.min(
        Math.ceil(rowOf(south)) - 1,
        Math.floor((sourceRow(z, y, SIZE) - 1e-6) / SIZE)
    );
    const rows: Promise<ImageBitmap | null>[] = [];
    for (let row = first; row <= last; row++) {
        rows.push(
            fetchTile(trekUrl(layer, kind, level, row, x)).catch((error) => {
                // One missing strip must not take its neighbour with it
                if (last > first && layer !== SURFACE) return null;
                throw error;
            })
        );
    }
    const tiles = await Promise.all(rows);
    const stack = newCanvas(SIZE, SIZE * tiles.length);
    tiles.forEach((tile, i) => {
        if (tile) stack.ctx.drawImage(tile, 0, i * SIZE);
    });

    const { canvas, ctx } = newCanvas(SIZE, SIZE);
    // Deep tiles are nearly linear, so broad strips are exact enough
    const strip = z < 5 ? 1 : z < 8 ? 4 : 32;
    const lift = LIFTS.get(layer) ?? 0;
    for (let row = 0; row < SIZE; row += strip) {
        const from = sourceRow(z, y, row) - first * SIZE;
        const to = sourceRow(z, y, row + strip) - first * SIZE;
        ctx.drawImage(
            stack.canvas,
            0,
            from,
            SIZE,
            Math.max(0.01, to - from),
            0,
            row,
            SIZE,
            strip
        );
    }
    // Screened over itself, a picture gains in the dark and never burns out
    if (lift > 0) {
        const copy = await createImageBitmap(canvas);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = lift;
        ctx.drawImage(copy, 0, 0);
        copy.close();
    }
    return createImageBitmap(canvas);
}

/**
 * Heights arrive as 8-bit steps of 78 m. Blurring over whole neighbourhoods,
 * neighbours included, turns the steps back into slopes with no seams.
 */
async function reprojectHeights(
    z: number,
    x: number,
    y: number
): Promise<ImageData> {
    const level = z - 1;
    const columns = 2 ** z;
    const height = SIZE * 2 ** level;
    const pad = BLUR * 2 + 1;
    const top = Math.floor(sourceRow(z, y, 0)) - pad;
    const bottom = Math.ceil(sourceRow(z, y, SIZE)) + pad;
    const w = SIZE + pad * 2;
    const h = bottom - top;

    const patch = newCanvas(w, h, true);
    const jobs: Promise<void>[] = [];
    const firstRow = Math.max(0, Math.floor(top / SIZE));
    const lastRow = Math.min(2 ** level - 1, Math.floor((bottom - 1) / SIZE));
    for (let row = firstRow; row <= lastRow; row++) {
        for (const side of [-1, 0, 1]) {
            const column = (x + side + columns) % columns;
            jobs.push(
                fetchTile(trekUrl(HEIGHTS, "png", level, row, column)).then(
                    (tile) =>
                        patch.ctx.drawImage(
                            tile,
                            side * SIZE + pad,
                            row * SIZE - top
                        )
                )
            );
        }
    }
    await Promise.all(jobs);

    const { data } = patch.ctx.getImageData(0, 0, w, h);
    let field = new Float32Array(w * h);
    for (let row = 0; row < h; row++) {
        // Beyond the poles there is nothing: hold the last real row
        const real = Math.min(height - 1 - top, Math.max(-top, row));
        for (let col = 0; col < w; col++) {
            field[row * w + col] = data[(real * w + col) * 4];
        }
    }
    for (let pass = 0; pass < 2; pass++) {
        field = blur(blur(field, w, h, 1, w), w, h, w, h);
    }

    const out = new ImageData(SIZE, SIZE);
    for (let row = 0; row < SIZE; row++) {
        const at = sourceRow(z, y, row + 0.5) - 0.5 - top;
        const upper = Math.floor(at);
        const mix = at - upper;
        for (let col = 0; col < SIZE; col++) {
            const i = upper * w + col + pad;
            const grey = field[i] * (1 - mix) + field[i + w] * mix;
            const metres = LOWEST_METRES + METRES_PER_GREY * grey + 32768;
            const o = (row * SIZE + col) * 4;
            out.data[o] = metres >> 8;
            out.data[o + 1] = metres & 255;
            out.data[o + 2] = (metres % 1) * 256;
            out.data[o + 3] = 255;
        }
    }
    return out;
}

/** Box blur along one axis: `step` between samples, `length` samples a line. */
function blur(
    from: Float32Array<ArrayBuffer>,
    w: number,
    h: number,
    step: number,
    length: number
): Float32Array<ArrayBuffer> {
    const to = new Float32Array(from.length);
    const lines = step === 1 ? h : w;
    const lineStep = step === 1 ? w : 1;
    const span = BLUR * 2 + 1;
    for (let line = 0; line < lines; line++) {
        const start = line * lineStep;
        const read = (i: number) =>
            from[start + Math.min(length - 1, Math.max(0, i)) * step];
        let sum = 0;
        for (let i = -BLUR; i <= BLUR; i++) sum += read(i);
        for (let i = 0; i < length; i++) {
            to[start + i * step] = sum / span;
            sum += read(i + BLUR + 1) - read(i - BLUR);
        }
    }
    return to;
}

let registered = false;

export function registerLunarProtocol(): void {
    if (registered) return;
    registered = true;
    addProtocol("lunar", async ({ url }, { signal }) => {
        const [what, ...parts] = url.slice("lunar://".length).split("/");
        const [z, x, y] = parts.slice(-3).map(Number);
        const data =
            what === "height"
                ? await createImageBitmap(await reprojectHeights(z, x, y))
                : await reprojectImage(
                      parts[0],
                      parts[1] as "jpg" | "png",
                      z,
                      x,
                      y
                  );
        signal.throwIfAborted();
        return { data };
    });
}

/** Asks early for the photographs under a destination. */
export function warmLunarGround(layer: string, lat: number, lon: number): void {
    for (const level of [2, 4, 6]) {
        const n = 2 ** level;
        const row = Math.min(n - 1, Math.floor(((90 - lat) / 180) * n));
        const column = Math.floor(((lon + 180) / 180) * n) % (2 * n);
        fetchTile(trekUrl(layer, "jpg", level, row, column)).catch(
            () => undefined
        );
    }
}
