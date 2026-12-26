"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

export interface CloudVeilHandle {
    /** Clouds gather until nothing behind them can be seen. */
    close(durationMs: number): Promise<void>;
    /** Clouds sweep past the camera and part. */
    open(durationMs: number): Promise<void>;
}

interface CloudVeilProps {
    ref: Ref<CloudVeilHandle>;
    reducedMotion: boolean;
    /** Over the Moon there is only darkness: no clouds. */
    airless: boolean;
    /** Shown while the planet is still loading behind the clouds. */
    message: string | null;
}

const LAYERS = [
    { spin: "0deg", closed: 1.25, open: 2.1, opacity: 0.95, drift: 46 },
    { spin: "150deg", closed: 1.5, open: 2.9, opacity: 0.8, drift: 34 },
    { spin: "255deg", closed: 1.85, open: 4, opacity: 0.6, drift: 26 },
] as const;

/** One soft, wispy cloud field, painted once and shared by every layer. */
function paintClouds(size: number): string {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    const image = ctx.createImageData(size, size);

    const noise = (x: number, y: number) => {
        const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
        return n - Math.floor(n);
    };
    const smooth = (x: number, y: number) => {
        const xi = Math.floor(x);
        const yi = Math.floor(y);
        const fx = (x - xi) ** 2 * (3 - 2 * (x - xi));
        const fy = (y - yi) ** 2 * (3 - 2 * (y - yi));
        const top = noise(xi, yi) * (1 - fx) + noise(xi + 1, yi) * fx;
        const low = noise(xi, yi + 1) * (1 - fx) + noise(xi + 1, yi + 1) * fx;
        return top * (1 - fy) + low * fy;
    };
    const cloud = (x: number, y: number) => {
        let sum = 0;
        let amp = 0.5;
        for (let i = 0; i < 5; i++) {
            sum += smooth(x, y) * amp;
            x = x * 2.03 + 17.3;
            y = y * 2.03 + 9.1;
            amp *= 0.5;
        }
        return sum;
    };

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const u = x / size;
            const v = y / size;
            const warp = cloud(u * 3 + 5, v * 3 + 2);
            const density = cloud(u * 4.5 + warp * 1.4, v * 4.5 + warp);
            const rim = Math.hypot(u - 0.5, v - 0.5) * 2;
            const edge = Math.min(1, Math.max(0, (1 - rim) / 0.35));
            const alpha = Math.min(1, Math.max(0, (density - 0.36) / 0.34));
            const light = 0.72 + density * 0.42;
            const i = (y * size + x) * 4;
            // Moonlit stone, never white
            image.data[i] = 108 * light;
            image.data[i + 1] = 112 * light;
            image.data[i + 2] = 121 * light;
            image.data[i + 3] = 255 * alpha * alpha * (3 - 2 * alpha) * edge;
        }
    }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL();
}

/**
 * The passage between the drawn sky and the real planet. Layers move only by
 * transform and opacity, so the clouds keep flowing on the compositor even
 * while the map engine is busy starting on the main thread.
 */
export function CloudVeil({
    ref,
    reducedMotion,
    airless,
    message,
}: CloudVeilProps) {
    const plain = reducedMotion || airless;
    const sheetRef = useRef<HTMLDivElement>(null);
    const closedRef = useRef(false);
    const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        if (plain) return;
        const image = `url(${paintClouds(320)})`;
        const drifts: Animation[] = [];
        layerRefs.current.forEach((layer, i) => {
            const cloud = layer?.firstElementChild as HTMLElement | null;
            if (!cloud) return;
            cloud.style.backgroundImage = image;
            const { spin, drift } = LAYERS[i];
            drifts.push(
                cloud.animate(
                    [
                        { transform: `rotate(${spin}) scale(1)` },
                        {
                            transform: `rotate(calc(${spin} + 10deg)) scale(1.3)`,
                        },
                    ],
                    {
                        duration: drift * 1000,
                        direction: "alternate",
                        iterations: Infinity,
                        easing: "linear",
                    }
                )
            );
        });
        return () => drifts.forEach((drift) => drift.cancel());
    }, [plain]);

    useImperativeHandle(ref, () => {
        const move = (
            el: HTMLElement | null,
            to: { opacity: number; transform?: string },
            duration: number,
            easing: string,
            delay = 0
        ): Promise<unknown> => {
            if (!el) return Promise.resolve();
            const now = getComputedStyle(el);
            const from = {
                opacity: Number(now.opacity),
                ...(to.transform
                    ? {
                          transform:
                              now.transform === "none"
                                  ? "scale(0.9)"
                                  : now.transform,
                      }
                    : {}),
            };
            el.getAnimations().forEach((animation) => animation.cancel());
            return el
                .animate([from, to], {
                    duration,
                    delay,
                    easing,
                    fill: "both",
                })
                .finished.catch(() => undefined);
        };

        return {
            async close(durationMs) {
                if (closedRef.current) return;
                closedRef.current = true;
                if (plain) {
                    await move(
                        sheetRef.current,
                        { opacity: 1 },
                        durationMs,
                        "ease"
                    );
                    return;
                }
                await Promise.all([
                    // The sheet comes last, once clouds already fill the view
                    move(
                        sheetRef.current,
                        { opacity: 1 },
                        durationMs * 0.6,
                        "ease-in-out",
                        durationMs * 0.4
                    ),
                    ...LAYERS.map((layer, i) => {
                        const el = layerRefs.current[i];
                        el?.getAnimations().forEach((a) => a.cancel());
                        return move(
                            el,
                            {
                                opacity: layer.opacity,
                                transform: `scale(${layer.closed})`,
                            },
                            durationMs,
                            "cubic-bezier(0.4, 0, 0.6, 1)"
                        );
                    }),
                ]);
            },
            async open(durationMs) {
                closedRef.current = false;
                await Promise.all([
                    move(
                        sheetRef.current,
                        { opacity: 0 },
                        durationMs * (plain ? 1 : 0.7),
                        "ease-in-out"
                    ),
                    ...(plain
                        ? []
                        : LAYERS.map((layer, i) =>
                              move(
                                  layerRefs.current[i],
                                  {
                                      opacity: 0,
                                      transform: `scale(${layer.open})`,
                                  },
                                  durationMs,
                                  "cubic-bezier(0.45, 0, 0.55, 1)"
                              )
                          )),
                ]);
            },
        };
    }, [plain]);

    return (
        <div className="atlas-veil" aria-hidden={message ? undefined : true}>
            <div ref={sheetRef} className="atlas-veil-sheet" />
            {!plain &&
                LAYERS.map((layer, i) => (
                    <div
                        key={layer.spin}
                        ref={(el) => {
                            layerRefs.current[i] = el;
                        }}
                        className="atlas-veil-layer"
                    >
                        <div />
                    </div>
                ))}
            {message && (
                <p role="status" className="atlas-veil-message">
                    {message}
                </p>
            )}
        </div>
    );
}
