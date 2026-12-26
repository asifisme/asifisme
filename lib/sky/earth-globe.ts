import { clamp01, smoothstep } from "@/lib/sky/mission-path";
import { loadPixels } from "@/lib/sky/load-pixels";

/**
 * The turning Earth of the background sky, shaded from real NASA pictures:
 * Blue Marble for the ground, Black Marble for the city lights, and the clouds
 * of one VIIRS day (21 March 2022). Everything that does not change is worked
 * out once, so a new picture costs only a few milliseconds.
 */

export const EARTH_OBLIQUITY_RAD = (23.44 * Math.PI) / 180; // Earth's real axial tilt
const EARTH_VIEW_TILT_RAD = (11.5 * Math.PI) / 180; // We look from a little north
export const EARTH_COS_O = Math.cos(EARTH_OBLIQUITY_RAD);
export const EARTH_SIN_O = Math.sin(EARTH_OBLIQUITY_RAD);
export const EARTH_COS_V = Math.cos(EARTH_VIEW_TILT_RAD);
export const EARTH_SIN_V = Math.sin(EARTH_VIEW_TILT_RAD);

/** The picture is this many times as wide as the Earth's radius. */
export const EARTH_SPRITE_RATIO = 256 / 84;

const MAP_W = 1024;
const MAP_H = 512;
const DEEP_SEA = [9, 26, 58] as const;

export interface EarthGlobe {
    canvas: HTMLCanvasElement;
    /** False until the pictures have arrived, or are known to be missing. */
    ready: boolean;
    render: (
        rotAngle: number,
        cloudShift: number,
        sx: number,
        sy: number,
        sz: number,
        bloodDepth: number
    ) => void;
    sampleMap: (
        latRad: number,
        lonRad: number,
        rotAngle: number,
        cloudShift: number
    ) => { isWater: boolean; cloud: number };
}

/** A curve of the sunlight, -1 (midnight) to 1 (noon), looked up not computed. */
function lightCurve(shape: (dot: number) => number): Float32Array {
    const table = new Float32Array(1025);
    for (let i = 0; i <= 1024; i++) table[i] = shape(i / 512 - 1);
    return table;
}

export function createEarthGlobe(r: number, onReady: () => void): EarthGlobe {
    const ground = new Uint8Array(MAP_W * MAP_H * 3);
    const clouds = new Uint8Array(MAP_W * MAP_H);
    const lights = new Uint8Array(MAP_W * MAP_H);
    const water = new Uint8Array(MAP_W * MAP_H).fill(255);
    for (let i = 0; i < ground.length; i++) ground[i] = DEEP_SEA[i % 3];

    const size = Math.ceil(r * EARTH_SPRITE_RATIO);
    const center = size / 2;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const min = Math.floor(center - r - 2);
    const box = Math.ceil(center + r + 2) - min + 1;
    const disc = document.createElement("canvas");
    disc.width = box;
    disc.height = box;
    const dctx = disc.getContext("2d");
    const picture = dctx?.createImageData(box, box) ?? null;

    // ---- What each pixel of the disc looks at ----
    const count = box * box;
    const at = new Int32Array(count);
    const nxs = new Float32Array(count);
    const nys = new Float32Array(count);
    const nzs = new Float32Array(count);
    const rows = new Int32Array(count);
    const lons = new Float32Array(count);
    /** How much air the line of sight passes through, 0 at the middle. */
    const air = new Float32Array(count);
    let used = 0;
    for (let py = 0; py < box; py++) {
        for (let px = 0; px < box; px++) {
            const dx = min + px + 0.5 - center;
            const dy = min + py + 0.5 - center;
            const dist = Math.hypot(dx, dy);
            const edge = clamp01(r + 0.5 - dist);
            if (edge === 0) continue;
            const k = dist > r ? 1 / dist : 1 / r;
            const nx = dx * k;
            const ny = dy * k;
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));

            // Screen -> undo the view tilt -> undo the axial tilt
            const y1 = -ny * EARTH_COS_V - nz * EARTH_SIN_V;
            const z1 = -ny * EARTH_SIN_V + nz * EARTH_COS_V;
            const x2 = nx * EARTH_COS_O - y1 * EARTH_SIN_O;
            const y2 = nx * EARTH_SIN_O + y1 * EARTH_COS_O;
            const lat = Math.asin(Math.max(-1, Math.min(1, y2)));

            at[used] = (py * box + px) * 4;
            nxs[used] = nx;
            nys[used] = ny;
            nzs[used] = nz;
            rows[used] =
                Math.min(MAP_H - 1, Math.floor((0.5 - lat / Math.PI) * MAP_H)) *
                MAP_W;
            lons[used] = Math.atan2(x2, z1) / (Math.PI * 2) + 0.5;
            air[used] = 0.1 + 0.9 * Math.pow(1 - nz, 2.4);
            if (picture) {
                picture.data[at[used] + 3] = Math.round(edge * 255);
            }
            used++;
        }
    }

    const day = lightCurve((d) => smoothstep(-0.12, 0.16, d));
    const sunlight = lightCurve(
        (d) =>
            smoothstep(-0.1, 0.2, d) *
            (0.16 + 1.06 * Math.pow(Math.max(0, d), 0.7))
    );
    const dusk = lightCurve((d) => Math.exp(-Math.pow((d - 0.03) / 0.075, 2)));
    const night = lightCurve((d) => 1 - smoothstep(-0.2, 0.02, d));

    const render: EarthGlobe["render"] = (
        rotAngle,
        cloudShift,
        sx,
        sy,
        sz,
        bloodDepth
    ) => {
        if (!ctx || !dctx || !picture) return;
        const out = picture.data;

        // Half way between the Sun and the viewer: where the sea shines
        const hMag = Math.hypot(sx, sy, sz + 1) || 1;
        const hx = sx / hMag;
        const hy = sy / hMag;
        const hz = (sz + 1) / hMag;

        const turn = (rotAngle / (Math.PI * 2)) % 1;
        const drift = (cloudShift / (Math.PI * 2)) % 1;
        const shadowShift = Math.round(sx * 4) + MAP_W;
        const wrap = MAP_W - 1;

        for (let i = 0; i < used; i++) {
            const nx = nxs[i];
            const ny = nys[i];
            const nz = nzs[i];
            const row = rows[i];
            const dot = nx * sx + ny * sy + nz * sz;
            const li = ((dot + 1) * 512) | 0;
            const isDay = day[li];

            // Between two columns, so the turning looks smooth
            const u = (lons[i] - turn + 2) * MAP_W;
            const col = u | 0;
            const f = u - col;
            const a = row + (col & wrap);
            const b = row + ((col + 1) & wrap);
            const cu = (lons[i] - drift + 2) * MAP_W;
            const cCol = cu | 0;
            const cf = cu - cCol;
            const cloud =
                (clouds[row + (cCol & wrap)] * (1 - cf) +
                    clouds[row + ((cCol + 1) & wrap)] * cf) /
                255;
            const shadow = clouds[row + ((cCol + shadowShift) & wrap)] / 255;

            const light = sunlight[li] * (1 - shadow * 0.32) + 0.03;
            let red = (ground[a * 3] * (1 - f) + ground[b * 3] * f) * light;
            let green =
                (ground[a * 3 + 1] * (1 - f) + ground[b * 3 + 1] * f) * light;
            let blue =
                (ground[a * 3 + 2] * (1 - f) + ground[b * 3 + 2] * f) * light;

            if (water[a] > 127 && dot > 0.02) {
                const h = nx * hx + ny * hy + nz * hz;
                const h2 = h * h;
                const h8 = h2 * h2 * h2 * h2;
                const h32 = h8 * h8 * h8 * h8;
                const shine = (h32 * 0.42 + h8 * 0.07) * isDay * (1 - cloud);
                red += shine * 235;
                green += shine * 226;
                blue += shine * 205;
            }

            if (dot < 0.02) {
                const glow = (lights[a] / 255) * night[li] * (1 - cloud * 0.75);
                red += glow * 255;
                green += glow * 196;
                blue += glow * 112;
            }

            const cover = cloud * 0.9;
            const white = sunlight[li] * 226 + 5;
            const warm = dusk[li] * (34 + bloodDepth * 60);
            red = red * (1 - cover) + (white + warm) * cover;
            green = green * (1 - cover) + (white + warm * 0.35) * cover;
            blue = blue * (1 - cover) + white * 1.02 * cover;

            // The air scatters blue light, most of all towards the edge
            const haze = air[i] * isDay;
            const through = 1 - haze * 0.42;
            red = red * through + haze * (74 + bloodDepth * 60) + warm * 0.4;
            green = green * through + haze * 136 + warm * 0.12;
            blue = blue * through + haze * 226;

            const o = at[i];
            out[o] = red;
            out[o + 1] = green;
            out[o + 2] = blue;
        }

        // ---- The thin glowing air around the day side ----
        ctx.clearRect(0, 0, size, size);
        const gx = center + sx * r * 0.13;
        const gy = center + sy * r * 0.13;
        const glow = ctx.createRadialGradient(
            gx,
            gy,
            r * 0.9,
            gx,
            gy,
            r * 1.36
        );
        const red = 96 + bloodDepth * 70;
        glow.addColorStop(0, `rgba(${red}, 170, 246, 0.5)`);
        glow.addColorStop(0.16, `rgba(${red - 14}, 150, 236, 0.24)`);
        glow.addColorStop(0.42, `rgba(${red - 36}, 112, 200, 0.07)`);
        glow.addColorStop(1, "rgba(40, 80, 160, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);

        dctx.putImageData(picture, 0, 0);
        ctx.drawImage(disc, min, min);
    };

    const sampleMap: EarthGlobe["sampleMap"] = (
        latRad,
        lonRad,
        rotAngle,
        cloudShift
    ) => {
        const row =
            Math.max(
                0,
                Math.min(
                    MAP_H - 1,
                    Math.floor((0.5 - latRad / Math.PI) * MAP_H)
                )
            ) * MAP_W;
        const column = (turn: number) =>
            Math.floor((turn - Math.floor(turn)) * MAP_W) & (MAP_W - 1);
        const u = lonRad / (Math.PI * 2) + 0.5;
        return {
            isWater: water[row + column(u)] > 127,
            cloud:
                clouds[
                    row + column(u + (rotAngle - cloudShift) / (Math.PI * 2))
                ] / 255,
        };
    };

    const globe: EarthGlobe = { canvas, ready: false, render, sampleMap };

    void Promise.all([
        loadPixels("/sky/earth-day.webp"),
        loadPixels("/sky/earth-layers.webp"),
    ])
        .then(([map, layers]) => {
            const n = MAP_W * MAP_H;
            for (let i = 0; i < n; i++) {
                ground[i * 3] = map[i * 4];
                ground[i * 3 + 1] = map[i * 4 + 1];
                ground[i * 3 + 2] = map[i * 4 + 2];
                clouds[i] = layers[i * 4];
                lights[i] = layers[(i + n) * 4];
                water[i] = layers[(i + n * 2) * 4];
            }
        })
        // Offline: a plain blue planet is still a planet
        .catch(() => undefined)
        .then(() => {
            globe.ready = true;
            onReady();
        });

    return globe;
}
