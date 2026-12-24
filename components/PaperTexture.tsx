"use client";

import React, { useEffect, useRef } from "react";

interface Star {
    x: number;
    y: number;
    z: number; // Depth factor: 0.14 (far backdrop) -> 1.0 (near foreground)
    layer: 0 | 1 | 2 | 3;
    radius: number;
    vx: number;
    vy: number;
    wanderPhase: number;
    wanderSpeed: number;
    wanderStrength: number;
    baseAlpha: number;
    twinklePhase: number;
    twinkleSpeed: number;
    twinkleAmp: number;
    spriteIndex: number;
    hasCrossFlare: boolean;
}

interface DistantGlider {
    x: number;
    y: number;
    vx: number;
    vy: number;
    length: number;
    age: number;
    duration: number;
    peakAlpha: number;
    active: boolean;
}

interface CometParticle {
    dist: number; // 0..1 progress along the tail
    spread: number; // Lateral drift factor
    speed: number;
    size: number;
    alpha: number;
    shimmerPhase: number;
}

interface LunarPhaseInfo {
    ageDays: number; // 0 .. 29.530588853
    phase: number; // 0 (New) -> 0.25 (First Quarter) -> 0.5 (Full) -> 0.75 (Last Quarter) -> 1 (New)
    illumination: number; // 0.0 .. 1.0
    name: string;
    /** 0..1 progress through the Full Moon Blood Lunar Eclipse (null when inactive) */
    bloodEclipseProgress: number | null;
    /** 0..1 intensity of the month-closing Total Eclipse corona right before Day 1 restarts */
    closingEclipseStrength: number;
    /** True while an active eclipse animation is gliding across the disc */
    isEclipseActive: boolean;
}

interface MoonRenderer {
    canvas: HTMLCanvasElement;
    renderPhase: (lunar: LunarPhaseInfo) => void;
}

const SYNODIC_MONTH_DAYS = 29.530588853;
const LUNAR_CYCLE_DURATION_MS = 10 * 60 * 1000; // 1 full lunar month + eclipses every 10 minutes
const START_MOON_DAY = 1.5; // Begin on Day 1 (crisp visible Waxing Crescent) on initial landing
const MOON_SESSION_KEY = "asifisme-moon-cycle-start";
const MOON_REFRESH_STEP_MS = 1200; // Normal phase shading cadence
const ECLIPSE_REFRESH_STEP_MS = 120; // Silky real-time shadow glide during eclipses
const GALAXY_SEED = 0xa51f2026; // Deterministic starfield seed so stars never jump on refresh

// Eclipse windows inside the 10-minute circular cycle (0.0 -> 1.0 -> 0.0)
const BLOOD_ECLIPSE_START = 0.415; // ~4:09 (Full Moon lunar eclipse begins)
const BLOOD_ECLIPSE_END = 0.485; // ~4:51 (Full Moon lunar eclipse clears)
const CLOSING_ECLIPSE_START = 0.915; // ~9:09 (Month-closing Total Eclipse begins)
const CLOSING_ECLIPSE_END = 0.985; // ~9:51 (Fades smoothly back into Day 1 at 10:00)

type MoonPreviewMode = "eclipse" | "closing" | null;

/**
 * Fast deterministic Mulberry32 PRNG so the starfield layout and drift remain
 * visually continuous across browser refreshes instead of scattering randomly.
 */
function createSeededRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Persists the landing timestamp in sessionStorage so:
 * - A fresh tab/visit always begins on Day 1 (Waxing Crescent).
 * - Reloading / refreshing the browser NEVER resets the Moon phase, eclipse,
 *   circular orbit, or starfield back to zero.
 */
function getOrInitCycleStartMs(): number {
    const now = Date.now();
    if (typeof window === "undefined") return now;
    try {
        const stored = window.sessionStorage.getItem(MOON_SESSION_KEY);
        if (stored) {
            const parsed = Number(stored);
            if (Number.isFinite(parsed) && parsed > 0 && parsed <= now) {
                return parsed;
            }
        }
        window.sessionStorage.setItem(MOON_SESSION_KEY, String(now));
    } catch {
        // Ignore storage restrictions in private browsing
    }
    return now;
}

function getLunarPhaseName(
    phase: number,
    bloodEclipseProgress: number | null,
    closingEclipseStrength: number,
): string {
    if (bloodEclipseProgress !== null) return "Blood Moon Eclipse";
    if (closingEclipseStrength > 0.12) return "Total Eclipse";
    if (phase < 0.03 || phase >= 0.97) return "New Moon";
    if (phase < 0.22) return "Waxing Crescent";
    if (phase < 0.28) return "First Quarter";
    if (phase < 0.47) return "Waxing Gibbous";
    if (phase < 0.53) return "Full Moon";
    if (phase < 0.72) return "Waning Gibbous";
    if (phase < 0.78) return "Last Quarter";
    return "Waning Crescent";
}

function getCycleLunarPhase(
    nowMs: number,
    cycleStartMs: number,
    overrideMoonDay: number | null,
    previewMode: MoonPreviewMode,
): LunarPhaseInfo {
    if (previewMode === "eclipse") {
        // Live looping Blood Moon preview (~18s glide across Full Moon)
        const loopT = ((nowMs - cycleStartMs) % 18000) / 18000;
        const ageDays = SYNODIC_MONTH_DAYS * 0.5;
        return {
            ageDays,
            phase: 0.5,
            illumination: 1,
            name: "Blood Moon Eclipse",
            bloodEclipseProgress: loopT,
            closingEclipseStrength: 0,
            isEclipseActive: true,
        };
    }

    if (previewMode === "closing") {
        const pulse =
            0.78 + 0.22 * Math.sin(((nowMs - cycleStartMs) / 6000) * Math.PI * 2);
        return {
            ageDays: 0,
            phase: 0,
            illumination: 0,
            name: "Total Eclipse",
            bloodEclipseProgress: null,
            closingEclipseStrength: pulse,
            isEclipseActive: true,
        };
    }

    let ageDays: number;
    let bloodEclipseProgress: number | null = null;
    let closingEclipseStrength = 0;

    if (
        typeof overrideMoonDay === "number" &&
        Number.isFinite(overrideMoonDay)
    ) {
        ageDays =
            ((overrideMoonDay % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) %
            SYNODIC_MONTH_DAYS;
    } else {
        const elapsedMs = Math.max(0, nowMs - cycleStartMs);
        const cycleProgress =
            (elapsedMs % LUNAR_CYCLE_DURATION_MS) / LUNAR_CYCLE_DURATION_MS;
        ageDays =
            (START_MOON_DAY + cycleProgress * SYNODIC_MONTH_DAYS) %
            SYNODIC_MONTH_DAYS;

        if (
            cycleProgress >= BLOOD_ECLIPSE_START &&
            cycleProgress <= BLOOD_ECLIPSE_END
        ) {
            bloodEclipseProgress =
                (cycleProgress - BLOOD_ECLIPSE_START) /
                (BLOOD_ECLIPSE_END - BLOOD_ECLIPSE_START);
        }

        if (
            cycleProgress >= CLOSING_ECLIPSE_START &&
            cycleProgress <= CLOSING_ECLIPSE_END
        ) {
            const closingT =
                (cycleProgress - CLOSING_ECLIPSE_START) /
                (CLOSING_ECLIPSE_END - CLOSING_ECLIPSE_START);
            closingEclipseStrength = Math.sin(closingT * Math.PI);
        }
    }

    const phase = ageDays / SYNODIC_MONTH_DAYS;
    const illumination = (1 - Math.cos(phase * Math.PI * 2)) / 2;

    return {
        ageDays,
        phase,
        illumination,
        name: getLunarPhaseName(
            phase,
            bloodEclipseProgress,
            closingEclipseStrength,
        ),
        bloodEclipseProgress,
        closingEclipseStrength,
        isEclipseActive:
            bloodEclipseProgress !== null || closingEclipseStrength > 0.01,
    };
}

function parseMoonDayOverride(): number | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = new URLSearchParams(window.location.search).get("moonDay");
        if (raw === null || raw.trim() === "") return null;
        const parsed = Number(raw);
        return Number.isFinite(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

function parseMoonPreviewMode(): MoonPreviewMode {
    if (typeof window === "undefined") return null;
    try {
        const raw = new URLSearchParams(window.location.search)
            .get("moonPhase")
            ?.trim()
            .toLowerCase();
        if (raw === "eclipse" || raw === "blood") return "eclipse";
        if (raw === "closing" || raw === "corona" || raw === "total") {
            return "closing";
        }
        return null;
    } catch {
        return null;
    }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
}

const SPRITE_PALETTES: readonly [string, string, string][] = [
    // Cool starlight blue-white
    [
        "rgba(240, 246, 255, 1)",
        "rgba(186, 210, 255, 0.34)",
        "rgba(130, 168, 255, 0)",
    ],
    // Pure crisp galactic silver-white
    [
        "rgba(255, 255, 255, 1)",
        "rgba(228, 230, 238, 0.32)",
        "rgba(210, 214, 224, 0)",
    ],
    // Warm pale champagne starlight
    [
        "rgba(255, 248, 236, 1)",
        "rgba(255, 224, 186, 0.3)",
        "rgba(255, 200, 150, 0)",
    ],
    // Whisper cosmic rose-ivory (harmonizes subtly with crimson ink)
    [
        "rgba(255, 240, 240, 1)",
        "rgba(255, 178, 178, 0.24)",
        "rgba(245, 120, 120, 0)",
    ],
];

const BLEED = 48;

function createStarSprites(): HTMLCanvasElement[] {
    const size = 32;
    const half = size / 2;

    return SPRITE_PALETTES.map(([core, mid, edge]) => {
        const offscreen = document.createElement("canvas");
        offscreen.width = size;
        offscreen.height = size;
        const ctx = offscreen.getContext("2d");
        if (!ctx) return offscreen;

        const gradient = ctx.createRadialGradient(
            half,
            half,
            0,
            half,
            half,
            half,
        );
        gradient.addColorStop(0, core);
        gradient.addColorStop(0.18, core);
        gradient.addColorStop(0.42, mid);
        gradient.addColorStop(1, edge);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        return offscreen;
    });
}

/**
 * Zero-allocation reusable 3D Moon sprite renderer.
 * Pre-computes the detailed lunar geography (maria, craters, Tycho ejecta rays)
 * and spherical surface normals ONCE on mount, then updates the live 3D phase
 * shading in-place (< 0.4ms per update) across the 10-minute lunar month cycle.
 */
function createMoonRenderer(): MoonRenderer {
    const size = 260;
    const cx = size / 2;
    const cy = size / 2;
    const r = 54;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const discCanvas = document.createElement("canvas");
    discCanvas.width = size;
    discCanvas.height = size;
    const dctx = discCanvas.getContext("2d");

    if (!ctx || !dctx) {
        return { canvas, renderPhase: () => {} };
    }

    // 1. Paint detailed unlit lunar surface albedo ONCE
    dctx.save();
    dctx.beginPath();
    dctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
    dctx.clip();

    const regolith = dctx.createRadialGradient(
        cx - r * 0.18,
        cy - r * 0.16,
        r * 0.1,
        cx,
        cy,
        r * 1.05,
    );
    regolith.addColorStop(0, "#f4f2ea");
    regolith.addColorStop(0.55, "#e3e0d7");
    regolith.addColorStop(1, "#cccac2");
    dctx.fillStyle = regolith;
    dctx.fillRect(cx - r - 2, cy - r - 2, (r + 2) * 2, (r + 2) * 2);

    const maria: readonly [number, number, number, number, number, number][] = [
        [-0.24, -0.24, 0.34, 0.25, -0.32, 0.32], // Mare Imbrium
        [0.14, -0.22, 0.22, 0.19, 0.15, 0.28], // Mare Serenitatis
        [0.32, -0.02, 0.26, 0.2, 0.35, 0.31], // Mare Tranquillitatis
        [0.54, -0.22, 0.14, 0.12, -0.1, 0.3], // Mare Crisium
        [0.44, 0.22, 0.2, 0.16, 0.25, 0.26], // Mare Fecunditatis
        [-0.48, -0.02, 0.28, 0.36, -0.18, 0.29], // Oceanus Procellarum
        [-0.2, 0.24, 0.26, 0.19, 0.22, 0.25], // Mare Nubium
        [-0.08, -0.56, 0.28, 0.11, -0.08, 0.24], // Mare Frigoris
    ];

    for (const [ox, oy, rx, ry, rot, alpha] of maria) {
        dctx.save();
        dctx.translate(cx + ox * r, cy + oy * r);
        dctx.rotate(rot);
        const mareGrad = dctx.createRadialGradient(0, 0, 0, 0, 0, rx * r);
        mareGrad.addColorStop(0, `rgba(90, 94, 108, ${alpha})`);
        mareGrad.addColorStop(0.65, `rgba(106, 110, 124, ${alpha * 0.62})`);
        mareGrad.addColorStop(1, "rgba(106, 110, 124, 0)");
        dctx.fillStyle = mareGrad;
        dctx.beginPath();
        dctx.ellipse(0, 0, rx * r, ry * r, 0, 0, Math.PI * 2);
        dctx.fill();
        dctx.restore();
    }

    // Subtle ejecta rays around Tycho & Copernicus
    const rayCenters: readonly [number, number, number][] = [
        [-0.12, 0.56, 0.26],
        [-0.28, 0.04, 0.18],
    ];
    for (const [ox, oy, rayR] of rayCenters) {
        const px = cx + ox * r;
        const py = cy + oy * r;
        const rayGrad = dctx.createRadialGradient(px, py, 0, px, py, rayR * r);
        rayGrad.addColorStop(0, "rgba(255, 254, 248, 0.35)");
        rayGrad.addColorStop(0.45, "rgba(248, 246, 238, 0.12)");
        rayGrad.addColorStop(1, "rgba(248, 246, 238, 0)");
        dctx.fillStyle = rayGrad;
        dctx.beginPath();
        dctx.arc(px, py, rayR * r, 0, Math.PI * 2);
        dctx.fill();
    }

    const craters: readonly [number, number, number, number][] = [
        [-0.12, 0.56, 0.075, 0.28],
        [-0.28, 0.04, 0.08, 0.26],
        [-0.48, 0.06, 0.055, 0.2],
        [-0.16, -0.52, 0.068, 0.24],
        [0.08, 0.34, 0.085, 0.22],
        [0.34, 0.42, 0.065, 0.2],
        [0.48, -0.02, 0.052, 0.2],
        [0.24, -0.44, 0.06, 0.2],
        [-0.42, -0.34, 0.058, 0.19],
        [-0.36, 0.38, 0.062, 0.21],
        [0.02, -0.04, 0.065, 0.19],
        [0.22, 0.16, 0.05, 0.18],
        [-0.04, 0.22, 0.048, 0.18],
        [-0.58, 0.26, 0.045, 0.18],
        [0.6, 0.14, 0.046, 0.18],
    ];

    for (const [ox, oy, cr, alpha] of craters) {
        const px = cx + ox * r;
        const py = cy + oy * r;
        const rad = cr * r;

        dctx.fillStyle = `rgba(82, 86, 98, ${alpha})`;
        dctx.beginPath();
        dctx.arc(px, py, rad, 0, Math.PI * 2);
        dctx.fill();

        dctx.strokeStyle = `rgba(252, 250, 244, ${alpha * 0.65})`;
        dctx.lineWidth = 0.85;
        dctx.beginPath();
        dctx.arc(px, py, rad * 0.94, 0, Math.PI * 2);
        dctx.stroke();
    }
    dctx.restore();

    // 2. Snapshot immutable albedo pixels + precompute sphere normals once
    const minX = Math.max(0, Math.floor(cx - r - 2));
    const maxX = Math.min(size - 1, Math.ceil(cx + r + 2));
    const minY = Math.max(0, Math.floor(cy - r - 2));
    const maxY = Math.min(size - 1, Math.ceil(cy + r + 2));
    const boxW = maxX - minX + 1;
    const boxH = maxY - minY + 1;
    const pixelCount = boxW * boxH;

    const baseData = new Uint8ClampedArray(
        dctx.getImageData(minX, minY, boxW, boxH).data,
    );
    const outImg = dctx.createImageData(boxW, boxH);
    const outData = outImg.data;

    const nxArr = new Float32Array(pixelCount);
    const nyArr = new Float32Array(pixelCount);
    const nzArr = new Float32Array(pixelCount);
    const edgeArr = new Uint8Array(pixelCount);

    for (let py = 0; py < boxH; py++) {
        const dy = minY + py - cy;
        for (let px = 0; px < boxW; px++) {
            const dx = minX + px - cx;
            const dist = Math.hypot(dx, dy);
            const pIdx = py * boxW + px;

            if (dist > r + 0.8) {
                edgeArr[pIdx] = 0;
                continue;
            }
            const edge = Math.max(0, Math.min(1, r + 0.55 - dist));
            edgeArr[pIdx] = Math.round(edge * 255);
            const nx = Math.max(-1, Math.min(1, dx / r));
            const ny = Math.max(-1, Math.min(1, dy / r));
            nxArr[pIdx] = nx;
            nyArr[pIdx] = ny;
            nzArr[pIdx] = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        }
    }

    const renderPhase = (lunar: LunarPhaseInfo) => {
        ctx.clearRect(0, 0, size, size);

        const theta = lunar.phase * Math.PI * 2;
        const rawSx = Math.sin(theta);
        const rawSy = -0.14 * Math.sin(theta);
        const rawSz = -Math.cos(theta);
        const sMag = Math.hypot(rawSx, rawSy, rawSz) || 1;
        const sx = rawSx / sMag;
        const sy = rawSy / sMag;
        const sz = rawSz / sMag;

        // Dynamic phase- & eclipse-responsive outer aura
        const bloodT = lunar.bloodEclipseProgress;
        const bloodDepth =
            bloodT !== null ? Math.sin(bloodT * Math.PI) : 0;
        const closingStrength = lunar.closingEclipseStrength;

        const haloShiftX = sx * r * 0.2 * (1 - lunar.illumination * 0.65);
        const haloShiftY = sy * r * 0.2 * (1 - lunar.illumination * 0.65);
        const haloStrength =
            (0.03 + lunar.illumination * 0.14) * (1 - bloodDepth * 0.45);
        // Keep offscreen halo strictly inside the sprite bounds; expansive sky-area
        // moonlight illumination is rendered directly on the main viewport canvas.
        const haloRadius = size * (0.34 + lunar.illumination * 0.09);

        const halo = ctx.createRadialGradient(
            cx + haloShiftX,
            cy + haloShiftY,
            r * 0.72,
            cx + haloShiftX,
            cy + haloShiftY,
            haloRadius,
        );
        if (bloodDepth > 0.02) {
            const crimsonHalo = haloStrength + bloodDepth * 0.19;
            halo.addColorStop(
                0,
                `rgba(240, 108, 92, ${crimsonHalo * 0.95})`,
            );
            halo.addColorStop(
                0.34,
                `rgba(205, 58, 52, ${crimsonHalo * 0.46})`,
            );
            halo.addColorStop(
                0.68,
                `rgba(130, 28, 34, ${crimsonHalo * 0.14})`,
            );
            halo.addColorStop(1, "rgba(90, 18, 24, 0)");
        } else {
            halo.addColorStop(0, `rgba(226, 236, 255, ${haloStrength})`);
            halo.addColorStop(
                0.32,
                `rgba(186, 206, 244, ${haloStrength * 0.44})`,
            );
            halo.addColorStop(
                0.68,
                `rgba(130, 158, 214, ${haloStrength * 0.12})`,
            );
            halo.addColorStop(1, "rgba(100, 130, 190, 0)");
        }
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, size, size);

        // Month-closing Total Eclipse outer silver-crimson corona ring
        if (closingStrength > 0.01) {
            const coronaGrad = ctx.createRadialGradient(
                cx,
                cy,
                r * 0.92,
                cx,
                cy,
                r * 1.92,
            );
            coronaGrad.addColorStop(
                0,
                `rgba(255, 244, 238, ${0.72 * closingStrength})`,
            );
            coronaGrad.addColorStop(
                0.14,
                `rgba(255, 148, 128, ${0.46 * closingStrength})`,
            );
            coronaGrad.addColorStop(
                0.42,
                `rgba(235, 62, 62, ${0.22 * closingStrength})`,
            );
            coronaGrad.addColorStop(
                0.76,
                `rgba(155, 26, 36, ${0.06 * closingStrength})`,
            );
            coronaGrad.addColorStop(1, "rgba(110, 16, 24, 0)");
            ctx.fillStyle = coronaGrad;
            ctx.fillRect(0, 0, size, size);
        }

        // Earth's circular umbra position during Blood Moon Lunar Eclipse
        const umbraX = bloodT !== null ? -2.35 + bloodT * 4.7 : 99;
        const umbraY = bloodT !== null ? -0.18 + bloodT * 0.36 : 99;
        const umbraRadius = 1.28;

        // Fast zero-alloc per-pixel 3D shading + eclipse umbra
        const baseEarthshine =
            (0.048 + (1 - lunar.illumination) * 0.032) *
            (1 - closingStrength * 0.65);
        const isNearNewMoon = lunar.illumination < 0.045;

        for (let pIdx = 0; pIdx < pixelCount; pIdx++) {
            const alphaByte = edgeArr[pIdx];
            const idx = pIdx * 4;
            if (alphaByte === 0) {
                outData[idx + 3] = 0;
                continue;
            }

            const nx = nxArr[pIdx];
            const ny = nyArr[pIdx];
            const nz = nzArr[pIdx];
            const dot = nx * sx + ny * sy + nz * sz;

            const terminator = smoothstep(-0.04, 0.11, dot);
            const diffuse =
                terminator *
                (0.76 + 0.24 * Math.pow(Math.max(0, dot), 0.4)) *
                (0.86 + 0.14 * Math.pow(nz, 0.32));

            const rimGlow =
                terminator > 0.16 && nz < 0.38
                    ? (0.38 - nz) * 0.4 * terminator
                    : 0;

            const earth = baseEarthshine * (0.68 + 0.32 * nz) * (1 - terminator);
            const newMoonRim =
                isNearNewMoon && nz < 0.3 ? (0.3 - nz) * 0.46 : 0;

            const rAl = baseData[idx];
            const gAl = baseData[idx + 1];
            const bAl = baseData[idx + 2];

            let outR =
                rAl * (diffuse + earth * 0.72) +
                rimGlow * 245 +
                newMoonRim * 165;
            let outG =
                gAl * (diffuse + earth * 0.84) +
                rimGlow * 248 +
                newMoonRim * 185;
            let outB =
                bAl * (diffuse * 0.99 + earth * 1.12) +
                rimGlow * 255 +
                newMoonRim * 225;

            // Apply Blood Moon Lunar Eclipse (Earth's copper-crimson umbra)
            if (bloodT !== null) {
                const umbraDist = Math.hypot(nx - umbraX, ny - umbraY);
                const inUmbra =
                    1 -
                    smoothstep(
                        umbraRadius - 0.26,
                        umbraRadius + 0.16,
                        umbraDist,
                    );
                if (inUmbra > 0.001) {
                    const depthShade = 0.74 + 0.26 * Math.pow(nz, 0.38);
                    const edgeCopper =
                        inUmbra > 0.08 && inUmbra < 0.92
                            ? Math.sin(inUmbra * Math.PI) * 32
                            : 0;
                    const bloodR = rAl * 0.68 * depthShade + edgeCopper;
                    const bloodG = gAl * 0.16 * depthShade + edgeCopper * 0.28;
                    const bloodB = bAl * 0.11 * depthShade;

                    outR = outR * (1 - inUmbra) + bloodR * inUmbra;
                    outG = outG * (1 - inUmbra) + bloodG * inUmbra;
                    outB = outB * (1 - inUmbra) + bloodB * inUmbra;
                }
            }

            // Apply Month-Closing Total Eclipse dark silhouette + glowing corona limb
            if (closingStrength > 0.01) {
                const silhouetteKeep = 1 - closingStrength * 0.88;
                const coronaRim =
                    nz < 0.34 ? Math.pow((0.34 - nz) / 0.34, 1.8) * closingStrength : 0;
                outR = outR * silhouetteKeep + coronaRim * 255;
                outG = outG * silhouetteKeep + coronaRim * 145;
                outB = outB * silhouetteKeep + coronaRim * 128;
            }

            outData[idx] = Math.max(4, Math.min(255, Math.round(outR)));
            outData[idx + 1] = Math.max(4, Math.min(255, Math.round(outG)));
            outData[idx + 2] = Math.max(7, Math.min(255, Math.round(outB)));
            outData[idx + 3] = alphaByte;
        }

        dctx.putImageData(outImg, minX, minY);
        ctx.drawImage(discCanvas, 0, 0);

        // Delicate right-limb diamond-ring glint during Month-Closing Total Eclipse
        // (transitions directly into the right-side Day 1 Waxing Crescent!)
        if (closingStrength > 0.05) {
            const gleamAngle = -0.32;
            const gx = cx + Math.cos(gleamAngle) * (r + 0.5);
            const gy = cy + Math.sin(gleamAngle) * (r + 0.5);
            const gRad = 18 * closingStrength;

            const gleamGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gRad);
            gleamGrad.addColorStop(
                0,
                `rgba(255, 255, 255, ${0.95 * closingStrength})`,
            );
            gleamGrad.addColorStop(
                0.28,
                `rgba(255, 214, 198, ${0.58 * closingStrength})`,
            );
            gleamGrad.addColorStop(
                0.62,
                `rgba(245, 82, 74, ${0.22 * closingStrength})`,
            );
            gleamGrad.addColorStop(1, "rgba(245, 66, 66, 0)");
            ctx.fillStyle = gleamGrad;
            ctx.beginPath();
            ctx.arc(gx, gy, gRad, 0, Math.PI * 2);
            ctx.fill();

            // Subtle 4-point diamond flare
            const arm = 13 * closingStrength;
            ctx.save();
            ctx.globalAlpha = 0.65 * closingStrength;
            ctx.strokeStyle = "rgba(255, 245, 240, 0.95)";
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(gx - arm, gy);
            ctx.lineTo(gx + arm, gy);
            ctx.moveTo(gx, gy - arm * 0.85);
            ctx.lineTo(gx, gy + arm * 0.85);
            ctx.stroke();
            ctx.restore();
        }
    };

    return { canvas, renderPhase };
}

function createCometParticles(): CometParticle[] {
    const rand = createSeededRandom(GALAXY_SEED ^ 0x434f4d45);
    const count = 32;
    const particles: CometParticle[] = [];

    for (let i = 0; i < count; i++) {
        particles.push({
            dist: rand(),
            spread: (rand() - 0.5) * 2,
            speed: 0.13 + rand() * 0.24,
            size: 0.55 + rand() * 1.15,
            alpha: 0.24 + rand() * 0.48,
            shimmerPhase: rand() * Math.PI * 2,
        });
    }

    return particles;
}

function createStarField(
    width: number,
    height: number,
    initialElapsedSec = 0,
): Star[] {
    const rand = createSeededRandom(GALAXY_SEED);
    const area = width * height;
    const count = Math.round(Math.min(295, Math.max(105, area / 6200)));
    const spanW = width + BLEED * 2;
    const spanH = height + BLEED * 2;
    const stars: Star[] = [];

    for (let i = 0; i < count; i++) {
        const roll = rand();
        let layer: 0 | 1 | 2 | 3;
        let z: number;
        let radius: number;
        let speed: number;
        let baseAlpha: number;

        if (roll < 0.46) {
            layer = 0;
            z = 0.14 + rand() * 0.16;
            radius = 0.42 + rand() * 0.36;
            speed = 1.4 + rand() * 2.2;
            baseAlpha = 0.24 + rand() * 0.34;
        } else if (roll < 0.77) {
            layer = 1;
            z = 0.34 + rand() * 0.22;
            radius = 0.68 + rand() * 0.46;
            speed = 2.8 + rand() * 3.6;
            baseAlpha = 0.38 + rand() * 0.36;
        } else if (roll < 0.93) {
            layer = 2;
            z = 0.58 + rand() * 0.22;
            radius = 1.05 + rand() * 0.55;
            speed = 4.6 + rand() * 4.8;
            baseAlpha = 0.52 + rand() * 0.34;
        } else {
            layer = 3;
            z = 0.82 + rand() * 0.18;
            radius = 1.38 + rand() * 0.62;
            speed = 6.8 + rand() * 5.6;
            baseAlpha = 0.65 + rand() * 0.28;
        }

        // Bias ~28% of faint backdrop stars along a gentle diagonal Milky Way band
        let x0: number;
        let y0: number;
        if (layer === 0 && rand() < 0.28) {
            const t = rand();
            const scatter = (rand() - 0.5) * Math.min(width, height) * 0.36;
            x0 = t * spanW - BLEED + scatter * 0.6;
            y0 = (1 - t) * spanH - BLEED + scatter;
        } else {
            x0 = rand() * spanW - BLEED;
            y0 = rand() * spanH - BLEED;
        }

        const angle = rand() * Math.PI * 2;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        const tintRoll = rand();
        const spriteIndex =
            tintRoll < 0.44
                ? 1
                : tintRoll < 0.72
                  ? 0
                  : tintRoll < 0.9
                    ? 2
                    : 3;

        // Project forward by initialElapsedSec so stars resume exact positions on refresh
        const x =
            ((((x0 + vx * initialElapsedSec + BLEED) % spanW) + spanW) %
                spanW) -
            BLEED;
        const y =
            ((((y0 + vy * initialElapsedSec + BLEED) % spanH) + spanH) %
                spanH) -
            BLEED;

        stars.push({
            x,
            y,
            z,
            layer,
            radius,
            vx,
            vy,
            wanderPhase: rand() * Math.PI * 2,
            wanderSpeed: 0.12 + rand() * 0.28,
            wanderStrength: (0.6 + rand() * 1.4) * z,
            baseAlpha,
            twinklePhase: rand() * Math.PI * 2,
            twinkleSpeed: 0.45 + rand() * 1.45,
            twinkleAmp: 0.16 + rand() * 0.34,
            spriteIndex,
            hasCrossFlare: layer === 3 && rand() < 0.45,
        });
    }

    return stars;
}

function spawnGlider(width: number, height: number): DistantGlider {
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft
        ? width * (0.05 + Math.random() * 0.35)
        : width * (0.6 + Math.random() * 0.35);
    const startY = height * (0.06 + Math.random() * 0.45);

    const baseAngle = fromLeft
        ? 0.22 + Math.random() * 0.42
        : Math.PI - (0.22 + Math.random() * 0.42);
    const speed = 260 + Math.random() * 210;

    return {
        x: startX,
        y: startY,
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed,
        length: 44 + Math.random() * 54,
        age: 0,
        duration: 0.95 + Math.random() * 0.55,
        peakAlpha: 0.22 + Math.random() * 0.16,
        active: true,
    };
}

/**
 * Pure-black deep-space animated galaxy background featuring:
 * - Multi-layer parallax starfield with independent stellar drift, subtle
 *   diagonal Milky Way dust concentration, and twinkling
 * - Live 3D-lit Moon completing a full 29.53-day lunar month every 10 minutes
 *   starting from Day 1 (Waxing Crescent -> Half -> Full -> Half -> New -> Day 1)
 * - Glowing Dhumketu (Comet) with dual ion/dust tail & shedding stardust on
 *   the opposite (right) side of the sky
 */
export function PaperTexture() {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d", { alpha: true });
        if (!ctx) return;

        const motionQuery = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );
        const finePointerQuery = window.matchMedia("(pointer: fine)");

        let reducedMotion = motionQuery.matches;
        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const sprites = createStarSprites();
        const moonRenderer = createMoonRenderer();
        const cometParticles = createCometParticles();
        let stars: Star[] = [];

        // Persist landing anchor in sessionStorage so a fresh tab starts on Day 1,
        // while browser reloads/refreshes NEVER reset the Moon, orbit, or starfield.
        const cycleStartMs = getOrInitCycleStartMs();
        const getSessionElapsedSec = () =>
            Math.max(0, (Date.now() - cycleStartMs) * 0.001);
        const moonDayOverride = parseMoonDayOverride();
        const moonPreviewMode = parseMoonPreviewMode();
        let lastMoonShadeMs = 0;
        let lastEclipseActive = false;
        let currentLunar: LunarPhaseInfo = getCycleLunarPhase(
            Date.now(),
            cycleStartMs,
            moonDayOverride,
            moonPreviewMode,
        );

        const updateMoonPhase = (nowMs: number, force = false) => {
            const stepMs = lastEclipseActive
                ? ECLIPSE_REFRESH_STEP_MS
                : MOON_REFRESH_STEP_MS;
            if (!force && nowMs - lastMoonShadeMs < stepMs) {
                return;
            }
            lastMoonShadeMs = nowMs;
            const lunarInfo = getCycleLunarPhase(
                nowMs,
                cycleStartMs,
                moonDayOverride,
                moonPreviewMode,
            );
            currentLunar = lunarInfo;
            lastEclipseActive = lunarInfo.isEclipseActive;
            moonRenderer.renderPhase(lunarInfo);

            if (containerRef.current) {
                containerRef.current.dataset.moonPhase = lunarInfo.name;
                containerRef.current.dataset.moonDay =
                    lunarInfo.ageDays.toFixed(1);
                containerRef.current.dataset.moonIllumination = `${Math.round(lunarInfo.illumination * 100)}%`;
            }
        };

        updateMoonPhase(Date.now(), true);

        let rafId: number | null = null;
        let lastTime = performance.now();

        // Smooth pointer and scroll parallax state
        let targetPointerX = 0;
        let targetPointerY = 0;
        let smoothPointerX = 0;
        let smoothPointerY = 0;
        let targetScrollY = window.scrollY;
        let smoothScrollY = window.scrollY;

        // Occasional distant star glider state
        let nextGliderIn = 8 + Math.random() * 10;
        let glider: DistantGlider | null = null;

        const configureCanvas = (rebuildStars: boolean) => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            if (rebuildStars || stars.length === 0) {
                stars = createStarField(width, height, getSessionElapsedSec());
            }
        };

        const drawMoon = (elapsedSec: number) => {
            const isCompact = width < 768;
            const moonScale = isCompact
                ? Math.max(0.38, Math.min(0.54, width / 960))
                : Math.max(0.76, Math.min(1.06, width / 1440));
            const spriteDrawSize = 260 * moonScale;

            // Keep Moon gracefully clear of the fixed top-left Back pill on mobile
            const baseX = isCompact ? width * 0.14 : width * 0.135;
            const baseY = isCompact
                ? Math.max(134, height * 0.175)
                : height * 0.21;

            // Smooth continuous circular celestial orbit (~45s per revolution)
            const orbitRadius = isCompact ? 8 : 16;
            const orbitAngle = elapsedSec * ((Math.PI * 2) / 45);
            const orbitX = reducedMotion ? 0 : Math.cos(orbitAngle) * orbitRadius;
            const orbitY = reducedMotion ? 0 : Math.sin(orbitAngle) * orbitRadius;

            const moonX = baseX + orbitX + smoothPointerX * 7.5;
            const moonY =
                baseY +
                orbitY +
                smoothPointerY * 5.5 -
                Math.min(smoothScrollY * 0.045, height * 0.18);

            const breathe = reducedMotion
                ? 1
                : 0.96 + Math.sin(elapsedSec * 0.35) * 0.04;
            const alpha = (isCompact ? 0.68 : 0.96) * breathe;

            // --- Dynamic Atmospheric Moonlight Area Field ---
            // As the Moon grows from Day 1 Crescent -> Half -> Full Moon, its
            // atmospheric light wash expands smoothly across the surrounding sky,
            // shifts into deep crimson-copper during a Blood Moon Eclipse, and
            // contracts cleanly back to dark starlight near New Moon.
            const discR = 54 * moonScale;
            const illum = currentLunar.illumination;
            const bloodT = currentLunar.bloodEclipseProgress;
            const bloodDepth = bloodT !== null ? Math.sin(bloodT * Math.PI) : 0;
            const closingStrength = currentLunar.closingEclipseStrength;
            const mobileLightScale = isCompact ? 0.72 : 1;

            // Effective silver moonlight (dims naturally during Blood Moon totality)
            const silverIllum = illum * (1 - bloodDepth * 0.8);
            const areaFactor = Math.pow(silverIllum, 0.82);
            const intensityFactor = Math.pow(silverIllum, 1.22);

            // Bias moonlight slightly toward the illuminated hemisphere of the Moon
            const litDirX = Math.sin(currentLunar.phase * Math.PI * 2);
            const lightShiftX =
                litDirX * discR * 0.44 * (1 - illum * 0.82);
            const lightShiftY =
                -0.14 * litDirX * discR * 0.44 * (1 - illum * 0.82);
            const lightX = moonX + lightShiftX;
            const lightY = moonY + lightShiftY;

            ctx.save();
            ctx.globalCompositeOperation = "screen";

            // 1. Wide Atmospheric Sky-Area Wash (expands dramatically as Moon waxes)
            if (silverIllum > 0.008) {
                const wideRadius = discR * (2.0 + areaFactor * 9.4);
                const widePeak =
                    (0.016 + intensityFactor * 0.215) *
                    mobileLightScale *
                    breathe;

                const wideGrad = ctx.createRadialGradient(
                    lightX,
                    lightY,
                    discR * 0.45,
                    lightX,
                    lightY,
                    wideRadius,
                );
                wideGrad.addColorStop(
                    0,
                    `rgba(208, 224, 255, ${widePeak})`,
                );
                wideGrad.addColorStop(
                    0.22,
                    `rgba(166, 192, 242, ${widePeak * 0.56})`,
                );
                wideGrad.addColorStop(
                    0.48,
                    `rgba(116, 146, 208, ${widePeak * 0.24})`,
                );
                wideGrad.addColorStop(
                    0.76,
                    `rgba(74, 102, 166, ${widePeak * 0.075})`,
                );
                wideGrad.addColorStop(1, "rgba(44, 66, 118, 0)");

                ctx.fillStyle = wideGrad;
                ctx.beginPath();
                ctx.arc(lightX, lightY, wideRadius, 0, Math.PI * 2);
                ctx.fill();

                // 2. Mid-Field Lunar Aureole (luminous misty ring around the disc)
                const aureoleRadius = discR * (1.45 + areaFactor * 3.15);
                const aureolePeak =
                    (0.025 + intensityFactor * 0.28) *
                    mobileLightScale *
                    breathe;

                const aureoleGrad = ctx.createRadialGradient(
                    lightX,
                    lightY,
                    discR * 0.65,
                    lightX,
                    lightY,
                    aureoleRadius,
                );
                aureoleGrad.addColorStop(
                    0,
                    `rgba(236, 244, 255, ${aureolePeak})`,
                );
                aureoleGrad.addColorStop(
                    0.35,
                    `rgba(192, 214, 250, ${aureolePeak * 0.48})`,
                );
                aureoleGrad.addColorStop(
                    0.7,
                    `rgba(136, 166, 224, ${aureolePeak * 0.14})`,
                );
                aureoleGrad.addColorStop(1, "rgba(96, 128, 192, 0)");

                ctx.fillStyle = aureoleGrad;
                ctx.beginPath();
                ctx.arc(lightX, lightY, aureoleRadius, 0, Math.PI * 2);
                ctx.fill();

                // 3. Crisp Inner Sunlit Limb Bloom
                const innerRadius = discR * (1.18 + areaFactor * 0.92);
                const innerPeak =
                    (0.04 + intensityFactor * 0.24) *
                    mobileLightScale *
                    breathe;

                const innerGrad = ctx.createRadialGradient(
                    lightX,
                    lightY,
                    discR * 0.78,
                    lightX,
                    lightY,
                    innerRadius,
                );
                innerGrad.addColorStop(
                    0,
                    `rgba(248, 252, 255, ${innerPeak})`,
                );
                innerGrad.addColorStop(
                    0.5,
                    `rgba(216, 232, 255, ${innerPeak * 0.36})`,
                );
                innerGrad.addColorStop(1, "rgba(180, 206, 248, 0)");

                ctx.fillStyle = innerGrad;
                ctx.beginPath();
                ctx.arc(lightX, lightY, innerRadius, 0, Math.PI * 2);
                ctx.fill();
            }

            // Blood Moon Lunar Eclipse atmospheric copper-crimson sky wash
            if (bloodDepth > 0.01) {
                const bloodRadius = discR * (2.6 + bloodDepth * 5.6);
                const bloodPeak = 0.22 * bloodDepth * mobileLightScale * breathe;

                const bloodGrad = ctx.createRadialGradient(
                    moonX,
                    moonY,
                    discR * 0.55,
                    moonX,
                    moonY,
                    bloodRadius,
                );
                bloodGrad.addColorStop(
                    0,
                    `rgba(236, 86, 70, ${bloodPeak})`,
                );
                bloodGrad.addColorStop(
                    0.32,
                    `rgba(186, 44, 48, ${bloodPeak * 0.48})`,
                );
                bloodGrad.addColorStop(
                    0.68,
                    `rgba(116, 22, 34, ${bloodPeak * 0.14})`,
                );
                bloodGrad.addColorStop(1, "rgba(74, 12, 22, 0)");

                ctx.fillStyle = bloodGrad;
                ctx.beginPath();
                ctx.arc(moonX, moonY, bloodRadius, 0, Math.PI * 2);
                ctx.fill();
            }

            // Month-Closing Total Eclipse silver-crimson coronal sky glow
            if (closingStrength > 0.01) {
                const coronaRadius = discR * (2.2 + closingStrength * 4.4);
                const coronaPeak =
                    0.24 * closingStrength * mobileLightScale * breathe;

                const coronaSkyGrad = ctx.createRadialGradient(
                    moonX,
                    moonY,
                    discR * 0.85,
                    moonX,
                    moonY,
                    coronaRadius,
                );
                coronaSkyGrad.addColorStop(
                    0,
                    `rgba(255, 226, 214, ${coronaPeak})`,
                );
                coronaSkyGrad.addColorStop(
                    0.3,
                    `rgba(242, 82, 74, ${coronaPeak * 0.48})`,
                );
                coronaSkyGrad.addColorStop(
                    0.66,
                    `rgba(154, 28, 38, ${coronaPeak * 0.14})`,
                );
                coronaSkyGrad.addColorStop(1, "rgba(96, 14, 24, 0)");

                ctx.fillStyle = coronaSkyGrad;
                ctx.beginPath();
                ctx.arc(moonX, moonY, coronaRadius, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();

            // Render the crisp 3D-shaded Moon disc over its atmospheric glow
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(moonX, moonY);
            if (!reducedMotion) {
                // Subtle celestial libration tilt as the Moon circles
                ctx.rotate(Math.sin(orbitAngle) * 0.045);
            }
            ctx.drawImage(
                moonRenderer.canvas,
                -spriteDrawSize * 0.5,
                -spriteDrawSize * 0.5,
                spriteDrawSize,
                spriteDrawSize,
            );
            ctx.restore();
        };

        const drawDhumketu = (dt: number, elapsedSec: number) => {
            const isCompact = width < 768;
            const scale = isCompact
                ? Math.max(0.42, Math.min(0.58, width / 880))
                : Math.max(0.8, Math.min(1.14, width / 1420));

            // Keep Dhumketu cleanly below the fixed top-right Play Music pill on mobile
            const baseX = isCompact ? width * 0.85 : width * 0.815;
            const baseY = isCompact
                ? Math.max(142, height * 0.21)
                : height * 0.29;

            const floatX = reducedMotion
                ? 0
                : Math.sin(elapsedSec * 0.11 + 1.2) * 14 * scale;
            const floatY = reducedMotion
                ? 0
                : Math.cos(elapsedSec * 0.085 + 0.4) * 10 * scale;

            const headX = baseX + floatX + smoothPointerX * 11;
            const headY =
                baseY +
                floatY +
                smoothPointerY * 8 -
                Math.min(smoothScrollY * 0.065, height * 0.22);

            const tailAngle = -0.58;
            const dustTailLen = 235 * scale;
            const ionTailLen = 270 * scale;
            const opacityScale = isCompact ? 0.64 : 0.94;
            const pulse = reducedMotion
                ? 1
                : 0.9 + Math.sin(elapsedSec * 1.15) * 0.1;

            ctx.save();
            ctx.translate(headX, headY);
            ctx.rotate(tailAngle);

            // 1. Wide feathery dust tail
            const dustGrad = ctx.createLinearGradient(0, 0, dustTailLen, 0);
            dustGrad.addColorStop(
                0,
                `rgba(244, 248, 255, ${0.36 * opacityScale * pulse})`,
            );
            dustGrad.addColorStop(
                0.24,
                `rgba(212, 226, 252, ${0.17 * opacityScale})`,
            );
            dustGrad.addColorStop(
                0.62,
                `rgba(170, 194, 235, ${0.06 * opacityScale})`,
            );
            dustGrad.addColorStop(1, "rgba(150, 175, 220, 0)");

            ctx.fillStyle = dustGrad;
            ctx.beginPath();
            ctx.moveTo(-2 * scale, -3.5 * scale);
            ctx.quadraticCurveTo(
                dustTailLen * 0.48,
                -16 * scale,
                dustTailLen,
                -32 * scale,
            );
            ctx.lineTo(dustTailLen * 0.92, 17 * scale);
            ctx.quadraticCurveTo(
                dustTailLen * 0.42,
                9.5 * scale,
                -2 * scale,
                3.5 * scale,
            );
            ctx.closePath();
            ctx.fill();

            // 2. Slender straight pale-cyan ion tail
            ctx.save();
            ctx.rotate(0.085);
            const ionGrad = ctx.createLinearGradient(0, 0, ionTailLen, 0);
            ionGrad.addColorStop(
                0,
                `rgba(182, 224, 255, ${0.44 * opacityScale * pulse})`,
            );
            ionGrad.addColorStop(
                0.3,
                `rgba(130, 188, 255, ${0.16 * opacityScale})`,
            );
            ionGrad.addColorStop(
                0.7,
                `rgba(96, 152, 238, ${0.045 * opacityScale})`,
            );
            ionGrad.addColorStop(1, "rgba(96, 152, 238, 0)");

            ctx.fillStyle = ionGrad;
            ctx.beginPath();
            ctx.moveTo(0, -1.6 * scale);
            ctx.lineTo(ionTailLen, -6.5 * scale);
            ctx.lineTo(ionTailLen, 6.5 * scale);
            ctx.lineTo(0, 1.6 * scale);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // 3. Gently shedding stardust motes flowing back along the tail
            for (let i = 0; i < cometParticles.length; i++) {
                const p = cometParticles[i];
                if (!reducedMotion) {
                    p.dist += p.speed * dt;
                    if (p.dist >= 1) {
                        p.dist = 0;
                        p.spread = (Math.random() - 0.5) * 2;
                    }
                }

                const px = p.dist * dustTailLen * 0.92;
                const py =
                    p.spread * (2.5 + p.dist * 19) * scale -
                    p.dist * p.dist * 6 * scale;
                const fade = Math.sin(p.dist * Math.PI) * (1 - p.dist * 0.55);
                const shimmer = reducedMotion
                    ? 1
                    : 0.72 +
                      Math.sin(elapsedSec * 2.4 + p.shimmerPhase) * 0.28;
                const moteSize = p.size * scale * 2.4;

                ctx.globalAlpha = Math.max(
                    0,
                    p.alpha * fade * shimmer * opacityScale,
                );
                ctx.drawImage(
                    sprites[i % 2 === 0 ? 0 : 1],
                    px - moteSize * 0.5,
                    py - moteSize * 0.5,
                    moteSize,
                    moteSize,
                );
            }

            // 4. Outer luminous coma glow
            ctx.globalAlpha = opacityScale * pulse;
            const comaRadius = 27 * scale;
            const comaGrad = ctx.createRadialGradient(
                0,
                0,
                0,
                0,
                0,
                comaRadius,
            );
            comaGrad.addColorStop(0, "rgba(255, 255, 255, 0.97)");
            comaGrad.addColorStop(0.16, "rgba(225, 240, 255, 0.74)");
            comaGrad.addColorStop(0.42, "rgba(168, 206, 255, 0.23)");
            comaGrad.addColorStop(1, "rgba(120, 170, 240, 0)");

            ctx.fillStyle = comaGrad;
            ctx.beginPath();
            ctx.arc(0, 0, comaRadius, 0, Math.PI * 2);
            ctx.fill();

            // 5. Crisp pinpoint comet nucleus + delicate 4-point star glint
            ctx.fillStyle = "rgba(255, 255, 255, 0.98)";
            ctx.beginPath();
            ctx.arc(0, 0, 2.75 * scale, 0, Math.PI * 2);
            ctx.fill();

            const flare = 12.5 * scale * pulse;
            ctx.globalAlpha = 0.44 * opacityScale * pulse;
            ctx.strokeStyle = "rgba(240, 248, 255, 0.95)";
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(-flare, 0);
            ctx.lineTo(flare, 0);
            ctx.moveTo(0, -flare * 0.85);
            ctx.lineTo(0, flare * 0.85);
            ctx.stroke();

            ctx.restore();
        };

        const renderFrame = (dt: number, elapsedSec: number) => {
            ctx.clearRect(0, 0, width, height);

            if (
                !reducedMotion &&
                (moonDayOverride === null || moonPreviewMode !== null)
            ) {
                updateMoonPhase(Date.now());
            }

            // Ease parallax offsets smoothly
            const ease = 1 - Math.exp(-3.2 * dt);
            smoothPointerX += (targetPointerX - smoothPointerX) * ease;
            smoothPointerY += (targetPointerY - smoothPointerY) * ease;
            smoothScrollY += (targetScrollY - smoothScrollY) * ease;

            const spanW = width + BLEED * 2;
            const spanH = height + BLEED * 2;

            // Render multi-layer parallax starfield
            for (let i = 0; i < stars.length; i++) {
                const star = stars[i];

                if (!reducedMotion) {
                    const wanderAngle =
                        star.wanderPhase + elapsedSec * star.wanderSpeed;
                    star.x +=
                        (star.vx + Math.cos(wanderAngle) * star.wanderStrength) *
                        dt;
                    star.y +=
                        (star.vy + Math.sin(wanderAngle) * star.wanderStrength) *
                        dt;

                    if (star.x < -BLEED) star.x += spanW;
                    else if (star.x > width + BLEED) star.x -= spanW;

                    if (star.y < -BLEED) star.y += spanH;
                    else if (star.y > height + BLEED) star.y -= spanH;
                }

                const parallaxX = smoothPointerX * star.z * 16;
                const parallaxY = smoothPointerY * star.z * 12;
                const scrollShift = smoothScrollY * star.z * 0.14;

                const drawX = star.x + parallaxX;
                let drawY = (star.y - scrollShift + BLEED) % spanH;
                if (drawY < 0) drawY += spanH;
                drawY = drawY - BLEED + parallaxY;

                if (
                    drawX < -24 ||
                    drawX > width + 24 ||
                    drawY < -24 ||
                    drawY > height + 24
                ) {
                    continue;
                }

                const twinkle = reducedMotion
                    ? 1
                    : 1 -
                      star.twinkleAmp * 0.5 +
                      Math.sin(
                          star.twinklePhase + elapsedSec * star.twinkleSpeed,
                      ) *
                          (star.twinkleAmp * 0.5);
                const alpha = Math.max(
                    0.06,
                    Math.min(0.95, star.baseAlpha * twinkle),
                );

                ctx.globalAlpha = alpha;

                if (star.layer <= 1) {
                    const drawSize = star.radius * 2.4;
                    ctx.drawImage(
                        sprites[star.spriteIndex],
                        drawX - drawSize * 0.5,
                        drawY - drawSize * 0.5,
                        drawSize,
                        drawSize,
                    );
                } else {
                    const haloDiameter =
                        star.radius * (star.layer === 3 ? 6.2 : 4.6);
                    ctx.drawImage(
                        sprites[star.spriteIndex],
                        drawX - haloDiameter * 0.5,
                        drawY - haloDiameter * 0.5,
                        haloDiameter,
                        haloDiameter,
                    );

                    if (star.hasCrossFlare && twinkle > 0.88) {
                        const arm = star.radius * 3.1;
                        ctx.globalAlpha = alpha * 0.32;
                        ctx.strokeStyle = "rgba(245, 248, 255, 0.9)";
                        ctx.lineWidth = 0.55;
                        ctx.beginPath();
                        ctx.moveTo(drawX - arm, drawY);
                        ctx.lineTo(drawX + arm, drawY);
                        ctx.moveTo(drawX, drawY - arm);
                        ctx.lineTo(drawX, drawY + arm);
                        ctx.stroke();
                    }
                }
            }

            // Render live 10-minute lunar cycle Moon (left) & Dhumketu comet (right)
            ctx.globalAlpha = 1;
            drawMoon(elapsedSec);
            drawDhumketu(dt, elapsedSec);

            // Occasional distant gliding star / faint cosmic streak
            if (!reducedMotion) {
                if (!glider) {
                    nextGliderIn -= dt;
                    if (nextGliderIn <= 0) {
                        glider = spawnGlider(width, height);
                        nextGliderIn = 11 + Math.random() * 14;
                    }
                } else if (glider.active) {
                    glider.age += dt;
                    glider.x += glider.vx * dt;
                    glider.y += glider.vy * dt;

                    const progress = glider.age / glider.duration;
                    if (progress >= 1) {
                        glider = null;
                    } else {
                        const envelope = Math.sin(progress * Math.PI);
                        const speedMag = Math.hypot(glider.vx, glider.vy) || 1;
                        const tailX =
                            glider.x - (glider.vx / speedMag) * glider.length;
                        const tailY =
                            glider.y - (glider.vy / speedMag) * glider.length;

                        const streakGrad = ctx.createLinearGradient(
                            glider.x,
                            glider.y,
                            tailX,
                            tailY,
                        );
                        streakGrad.addColorStop(
                            0,
                            `rgba(245, 248, 255, ${glider.peakAlpha * envelope})`,
                        );
                        streakGrad.addColorStop(
                            0.35,
                            `rgba(195, 212, 255, ${glider.peakAlpha * 0.45 * envelope})`,
                        );
                        streakGrad.addColorStop(1, "rgba(180, 200, 255, 0)");

                        ctx.globalAlpha = 1;
                        ctx.strokeStyle = streakGrad;
                        ctx.lineWidth = 1.05;
                        ctx.lineCap = "round";
                        ctx.beginPath();
                        ctx.moveTo(glider.x, glider.y);
                        ctx.lineTo(tailX, tailY);
                        ctx.stroke();
                    }
                }
            }

            ctx.globalAlpha = 1;
        };

        const tick = (now: number) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            renderFrame(dt, getSessionElapsedSec());

            if (!reducedMotion && !document.hidden) {
                rafId = window.requestAnimationFrame(tick);
            } else {
                rafId = null;
            }
        };

        const startLoop = () => {
            if (rafId !== null) return;
            lastTime = performance.now();
            if (reducedMotion) {
                renderFrame(0, getSessionElapsedSec());
            } else if (!document.hidden) {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        const stopLoop = () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }
        };

        let resizeTimer: ReturnType<typeof setTimeout> | null = null;
        const handleResize = () => {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                configureCanvas(true);
                if (reducedMotion) {
                    renderFrame(0, getSessionElapsedSec());
                }
            }, 140);
        };

        const handlePointerMove = (event: PointerEvent) => {
            if (!finePointerQuery.matches || reducedMotion) return;
            targetPointerX = (event.clientX / Math.max(width, 1) - 0.5) * 2;
            targetPointerY = (event.clientY / Math.max(height, 1) - 0.5) * 2;
        };

        const handlePointerLeave = () => {
            targetPointerX = 0;
            targetPointerY = 0;
        };

        const handleScroll = () => {
            targetScrollY = window.scrollY;
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopLoop();
            } else {
                updateMoonPhase(Date.now(), true);
                startLoop();
            }
        };

        const handleMotionChange = (event: MediaQueryListEvent) => {
            reducedMotion = event.matches;
            stopLoop();
            startLoop();
        };

        configureCanvas(true);
        startLoop();

        window.addEventListener("resize", handleResize, { passive: true });
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("pointermove", handlePointerMove, {
            passive: true,
        });
        document.addEventListener("pointerleave", handlePointerLeave);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        motionQuery.addEventListener("change", handleMotionChange);

        return () => {
            stopLoop();
            if (resizeTimer) clearTimeout(resizeTimer);
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("pointermove", handlePointerMove);
            document.removeEventListener("pointerleave", handlePointerLeave);
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
            motionQuery.removeEventListener("change", handleMotionChange);
        };
    }, []);

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className="paper-texture galaxy-backdrop no-print pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        >
            {/* Whisper-subtle diagonal Milky Way stardust veil + outer cosmic nebulae */}
            <div className="galaxy-milkyway" />
            <div className="galaxy-nebula galaxy-nebula-a" />
            <div className="galaxy-nebula galaxy-nebula-b" />
            <div className="galaxy-nebula galaxy-nebula-c" />

            {/* Multi-layer parallax starfield with 10-min Day-1 lunar cycle Moon & Dhumketu */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 block h-full w-full"
            />

            {/* Subtle cosmic depth vignette keeping center pure black */}
            <div className="paper-vignette absolute inset-0" />
        </div>
    );
}
