"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
    earthLive,
    getSkyGlide,
    moonLive,
    publishEarthFrame,
    sky,
    subscribeSky,
} from "@/lib/earth-atlas/bridge";
import { isHomePathname } from "@/lib/journey";
import { CANVAS_CENTER_LON_OFFSET, wrapLon } from "@/lib/earth-atlas/view";
import {
    createEarthGlobe,
    EARTH_COS_O,
    EARTH_COS_V,
    EARTH_OBLIQUITY_RAD,
    EARTH_SIN_O,
    EARTH_SIN_V,
    EARTH_SPRITE_RATIO,
} from "@/lib/sky/earth-globe";
import { paintGalaxy } from "@/lib/sky/galaxy";
import { loadPixels } from "@/lib/sky/load-pixels";
import {
    commandMission,
    missionLive,
    missionView,
    publishMissionChange,
    subscribeMissionCommands,
    type MissionCommand,
} from "@/lib/sky/mission-bridge";
import {
    drawMissionBehind,
    drawMissionFront,
    drawPath,
    getCameraShot,
    getShipShot,
    type MissionScene,
} from "@/lib/sky/mission-draw";
import {
    clamp01,
    planMission,
    smoothstep,
    type MissionPlan,
} from "@/lib/sky/mission-path";
import { getStageIndex, getStory, MISSIONS, T } from "@/lib/sky/mission-story";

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

interface MoonAnchor {
    x: number;
    y: number;
    discR: number;
    scale: number;
    orbitAngle: number;
    isCompact: boolean;
    bloodDepth: number;
    illumination: number;
}

interface EarthAnchor {
    x: number;
    y: number;
    discR: number;
    scale: number;
    isCompact: boolean;
    rotAngle: number;
    cloudShift: number;
    /** Fainter where text runs over it. */
    alpha: number;
    sunX: number;
    sunY: number;
    sunZ: number;
    bloodDepth: number;
}

interface OceanShipRoute {
    speed: number;
    phaseOffset: number;
    waypoints: readonly (readonly [number, number])[];
}

interface LeoSatelliteState {
    x: number;
    y: number;
    angle: number;
    zDepth: number;
    sunlit: number;
    glint: number;
}

interface EarthGeoSite {
    name: string;
    lonDeg: number;
    latDeg: number;
}

/** Offsets from the middle of the Earth, where its radius is 1. */
interface MissionSites {
    key: string;
    name: string;
    pad: { x: number; y: number };
    splash: { x: number; y: number };
}

type AlienPhaseName =
    | "INACTIVE"
    | "WARP_IN"
    | "GLIDE_APPROACH"
    | "SCAN_HOVER"
    | "VECTOR_DART"
    | "WARP_OUT";

interface AlienEncounterState {
    active: boolean;
    phase: AlienPhaseName;
    targetKind: "earth" | "moon" | "comet";
    x: number;
    y: number;
    tilt: number;
    alpha: number;
    scale: number;
    warpRing: number; // 0..1 gravitational micro-warp lensing ring
    warpX: number;
    warpY: number;
    scanStrength: number; // 0..1 translucent cyan-emerald reconnaissance scan cone
    scanTargetX: number;
    scanTargetY: number;
    dartTailX: number;
    dartTailY: number;
    dartStrength: number; // 0..1 sharp right-angle non-inertial plasma streak
    earthAurora: number; // 0..1 subtle polar aurora shimmer on Earth's limb
    rimPhase: number;
}

interface CometAnchor {
    x: number;
    y: number;
    scale: number;
    isCompact: boolean;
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
    ready: boolean;
    renderPhase: (lunar: LunarPhaseInfo) => void;
}

const SYNODIC_MONTH_DAYS = 29.530588853;
const LUNAR_CYCLE_DURATION_MS = 10 * 60 * 1000; // 1 full lunar month + eclipses every 10 minutes
const MOON_R = 62; // CSS pixels on a wide screen
const READING_HALF_PX = 334; // Half the width of a page's text column
const START_MOON_DAY = 6; // A new visit begins with a bright half Moon
const MOON_SESSION_KEY = "asifisme-moon-cycle-start";
const MISSION_OFFSET_KEY = "asifisme-mission-offset"; // Survives a refresh, like the Moon
const MOON_REFRESH_STEP_MS = 1200; // Normal phase shading cadence
const ECLIPSE_REFRESH_STEP_MS = 120; // Silky real-time shadow glide during eclipses
const GALAXY_SEED = 0xa51f2026; // Deterministic starfield seed so stars never jump on refresh

// Living Planet Earth physics constants
const EARTH_ROTATION_PERIOD_SEC = 160; // Calm prograde West -> East full 360° planetary spin
const EARTH_REFRESH_STEP_MS = 75; // ~13.3 surface re-shades/sec onto 60 FPS canvas
const EARTH_INITIAL_LON_RAD = (-78 * Math.PI) / 180; // Centers South Asia/Indian Ocean/Africa at landing
const LEO_ORBIT_PERIOD_SEC = 32; // Fast Keplerian Low Earth Orbit (~51.6° ISS inclination)
const LEO_ORBIT_TILT = -0.62;
const ALIEN_CYCLE_SEC = 420; // A rare visitor, once in about seven minutes
const ALIEN_WINDOW_SEC = 13.5;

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

function parseMissionOverride(): number | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = new URLSearchParams(window.location.search).get("mission");
        if (raw === null || raw.trim() === "") return null;
        const parsed = Math.floor(Number(raw));
        return Number.isFinite(parsed) && parsed >= 1 ? parsed : null;
    } catch {
        return null;
    }
}

function readMissionOffset(): number {
    if (typeof window === "undefined") return 0;
    try {
        const saved = Number(window.sessionStorage.getItem(MISSION_OFFSET_KEY));
        return Number.isFinite(saved) ? saved : 0;
    } catch {
        return 0;
    }
}

function parseEarthLonOverride(): number | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = new URLSearchParams(window.location.search).get("earthLon");
        if (raw === null || raw.trim() === "") return null;
        const parsed = Number(raw);
        return Number.isFinite(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

function parseAlienPreview(): boolean {
    if (typeof window === "undefined") return false;
    try {
        const raw = new URLSearchParams(window.location.search).get("alien");
        return raw === "1" || raw === "true" || raw === "uap";
    } catch {
        return false;
    }
}

/**
 * Evaluates a point and unit tangent on an inclined elliptical orbit around
 * either Earth or the Moon (supports both CCW `orbitDir = -1` and CW `orbitDir = +1`
 * with 2.5D far-side depth occlusion).
 */
function evalLunarOrbit(
    body: { x: number; y: number; discR: number },
    phi: number,
    rxMult: number,
    ryMult: number,
    tilt: number,
    orbitDir: -1 | 1 = -1,
): { x: number; y: number; tx: number; ty: number; zDepth: number } {
    const rx = body.discR * rxMult;
    const ry = body.discR * ryMult;
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    const lx = rx * c;
    const ly = ry * s;
    const x = body.x + lx * cosT - ly * sinT;
    const y = body.y + lx * sinT + ly * cosT;

    // Derivative along orbitDir (+1 = increasing phi / CW, -1 = decreasing phi / CCW)
    const dlx = -rx * s * orbitDir;
    const dly = ry * c * orbitDir;
    const rvx = dlx * cosT - dly * sinT;
    const rvy = dlx * sinT + dly * cosT;
    const mag = Math.hypot(rvx, rvy) || 1;

    return {
        x,
        y,
        tx: rvx / mag,
        ty: rvy / mag,
        // Upper arc (sin(phi) < 0) sits behind the Moon; lower arc sits in front
        zDepth: s,
    };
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
    // Whisper warm moonlit champagne starlight (harmonizes with Moonlit Sand palette)
    [
        "rgba(240, 232, 214, 1)",
        "rgba(218, 198, 162, 0.24)",
        "rgba(196, 174, 134, 0)",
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
 * The Moon as it looks from the Earth: real colour and real height from NASA's
 * Lunar Reconnaissance Orbiter, lit again for each day of the lunar month. The
 * heights tilt the ground a little, so craters throw shadows near the edge of
 * the light.
 */
function createMoonRenderer(r: number, onReady: () => void): MoonRenderer {
    const size = Math.ceil((r * 260) / 54);
    const cx = size / 2;
    const cy = size / 2;
    const detail = r / 54;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const discCanvas = document.createElement("canvas");
    discCanvas.width = size;
    discCanvas.height = size;
    const dctx = discCanvas.getContext("2d");

    if (!ctx || !dctx) {
        return { canvas, ready: false, renderPhase: () => {} };
    }

    const minX = Math.max(0, Math.floor(cx - r - 2));
    const minY = Math.max(0, Math.floor(cy - r - 2));
    const boxW = Math.min(size - 1, Math.ceil(cx + r + 2)) - minX + 1;
    const boxH = Math.min(size - 1, Math.ceil(cy + r + 2)) - minY + 1;
    const pixelCount = boxW * boxH;

    const baseData = new Uint8ClampedArray(pixelCount * 4).fill(196);
    const outImg = dctx.createImageData(boxW, boxH);
    const outData = outImg.data;

    const nxArr = new Float32Array(pixelCount);
    const nyArr = new Float32Array(pixelCount);
    const nzArr = new Float32Array(pixelCount);
    const slopeX = new Float32Array(pixelCount);
    const slopeY = new Float32Array(pixelCount);
    const edgeArr = new Uint8Array(pixelCount);

    for (let py = 0; py < boxH; py++) {
        const dy = minY + py + 0.5 - cy;
        for (let px = 0; px < boxW; px++) {
            const dx = minX + px + 0.5 - cx;
            const dist = Math.hypot(dx, dy);
            const pIdx = py * boxW + px;
            edgeArr[pIdx] = Math.round(clamp01(r + 0.5 - dist) * 255);
            if (edgeArr[pIdx] === 0) continue;
            const nx = Math.max(-1, Math.min(1, dx / r));
            const ny = Math.max(-1, Math.min(1, dy / r));
            nxArr[pIdx] = nx;
            nyArr[pIdx] = ny;
            nzArr[pIdx] = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        }
    }

    /** Colour in the upper half of the picture, height in the lower half. */
    const useSurface = (pixels: Uint8ClampedArray) => {
        const n = Math.sqrt(pixels.length / 8);
        const sample = (x: number, y: number, channel: number) => {
            const x0 = Math.floor(x);
            const y0 = Math.floor(y);
            const fx = x - x0;
            const fy = y - y0;
            const at = (i: number, j: number) =>
                pixels[
                    (Math.min(n * 2 - 1, j) * n + Math.min(n - 1, i)) * 4 +
                        channel
                ];
            return (
                (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) +
                (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy
            );
        };
        const half = n / 2;
        const relief = 0.65 / 255;
        /** Height, averaged over a small patch so the light stays smooth. */
        const height = (x: number, y: number) =>
            sample(x - 1, y, 0) +
            sample(x + 1, y, 0) +
            sample(x, y - 1, 0) +
            sample(x, y + 1, 0);
        for (let pIdx = 0; pIdx < pixelCount; pIdx++) {
            if (edgeArr[pIdx] === 0) continue;
            const x = half - 0.5 + nxArr[pIdx] * (half - 3.5);
            const y = half - 0.5 + nyArr[pIdx] * (half - 3.5);
            const grey =
                sample(x, y, 0) * 0.35 +
                sample(x, y, 1) * 0.45 +
                sample(x, y, 2) * 0.2;
            for (let c = 0; c < 3; c++) {
                // Half the colour: to the eye the Moon is nearly grey
                baseData[pIdx * 4 + c] =
                    (sample(x, y, c) * 0.5 + grey * 0.5) * 0.98;
            }
            const h = y + n;
            const flat = relief * nzArr[pIdx];
            slopeX[pIdx] = (height(x + 1, h) - height(x - 1, h)) * flat * 0.5;
            slopeY[pIdx] = (height(x, h + 1) - height(x, h - 1)) * flat * 0.5;
        }
    };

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

        // Month-closing Total Eclipse outer warm champagne & silver corona ring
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
                `rgba(232, 218, 192, ${0.72 * closingStrength})`,
            );
            coronaGrad.addColorStop(
                0.14,
                `rgba(212, 190, 150, ${0.46 * closingStrength})`,
            );
            coronaGrad.addColorStop(
                0.42,
                `rgba(186, 162, 122, ${0.22 * closingStrength})`,
            );
            coronaGrad.addColorStop(
                0.76,
                `rgba(128, 110, 82, ${0.06 * closingStrength})`,
            );
            coronaGrad.addColorStop(1, "rgba(110, 96, 74, 0)");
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
            const dot =
                (nx - slopeX[pIdx]) * sx + (ny - slopeY[pIdx]) * sy + nz * sz;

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

            // Apply Month-Closing Total Eclipse dark silhouette + glowing champagne corona limb
            if (closingStrength > 0.01) {
                const silhouetteKeep = 1 - closingStrength * 0.88;
                const coronaRim =
                    nz < 0.34 ? Math.pow((0.34 - nz) / 0.34, 1.8) * closingStrength : 0;
                outR = outR * silhouetteKeep + coronaRim * 228;
                outG = outG * silhouetteKeep + coronaRim * 204;
                outB = outB * silhouetteKeep + coronaRim * 164;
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
            const gRad = 18 * detail * closingStrength;

            const gleamGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gRad);
            gleamGrad.addColorStop(
                0,
                `rgba(242, 232, 212, ${0.92 * closingStrength})`,
            );
            gleamGrad.addColorStop(
                0.28,
                `rgba(222, 200, 160, ${0.56 * closingStrength})`,
            );
            gleamGrad.addColorStop(
                0.62,
                `rgba(186, 162, 122, ${0.22 * closingStrength})`,
            );
            gleamGrad.addColorStop(1, "rgba(116, 98, 72, 0)");
            ctx.fillStyle = gleamGrad;
            ctx.beginPath();
            ctx.arc(gx, gy, gRad, 0, Math.PI * 2);
            ctx.fill();

            // Subtle 4-point diamond flare
            const arm = 13 * detail * closingStrength;
            ctx.save();
            ctx.globalAlpha = 0.65 * closingStrength;
            ctx.strokeStyle = "rgba(235, 222, 196, 0.92)";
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

    const renderer: MoonRenderer = { canvas, ready: false, renderPhase };
    void loadPixels("/sky/moon.webp")
        .then(useSurface)
        // Offline: a plain grey Moon
        .catch(() => undefined)
        .then(() => {
            renderer.ready = true;
            onReady();
        });
    return renderer;
}

// =============================================================================
// REALISTIC 3D ROTATING PLANET EARTH ENGINE (Geography, Oceans, Clouds & Ships)
// =============================================================================


// Verified global land-based spaceports (lonDeg, latDeg) — rockets NEVER launch from open oceans!
const EARTH_SPACEPORTS: readonly EarthGeoSite[] = [
    { name: "Sriharikota", lonDeg: 79.5, latDeg: 15.0 },
    { name: "Dhaka Spaceport", lonDeg: 90.2, latDeg: 24.0 },
    { name: "Baikonur", lonDeg: 63.3, latDeg: 45.9 },
    { name: "Cape Canaveral", lonDeg: -81.4, latDeg: 28.5 },
    { name: "Vandenberg", lonDeg: -119.5, latDeg: 35.0 },
    { name: "Starbase", lonDeg: -98.0, latDeg: 27.0 },
    { name: "Kourou", lonDeg: -54.0, latDeg: 4.5 },
    { name: "Alcantara", lonDeg: -45.0, latDeg: -4.0 },
    { name: "Jiuquan", lonDeg: 100.3, latDeg: 40.9 },
    { name: "Plesetsk", lonDeg: 40.6, latDeg: 62.5 },
    { name: "Esrange", lonDeg: 21.0, latDeg: 66.0 },
    { name: "Sahara Launch Site", lonDeg: 6.0, latDeg: 29.0 },
    { name: "Southern Africa Pad", lonDeg: 21.5, latDeg: -28.0 },
    { name: "Woomera", lonDeg: 136.8, latDeg: -29.5 },
];

// Verified open-ocean Apollo/Dragon splashdown recovery zones (lonDeg, latDeg)
const EARTH_OCEAN_SPLASH_ZONES: readonly EarthGeoSite[] = [
    { name: "Bay of Bengal", lonDeg: 89.0, latDeg: 12.0 },
    { name: "Arabian Sea", lonDeg: 64.0, latDeg: 11.0 },
    { name: "Indian Ocean", lonDeg: 78.0, latDeg: -16.0 },
    { name: "East Indian Ocean", lonDeg: 98.0, latDeg: -20.0 },
    { name: "North Atlantic", lonDeg: -48.0, latDeg: 32.0 },
    { name: "West Atlantic", lonDeg: -66.0, latDeg: 25.0 },
    { name: "South Atlantic", lonDeg: -18.0, latDeg: -18.0 },
    { name: "Central Pacific", lonDeg: -158.0, latDeg: 16.0 },
    { name: "East Pacific", lonDeg: -124.0, latDeg: 18.0 },
    { name: "Equatorial Pacific", lonDeg: -108.0, latDeg: -6.0 },
    { name: "Philippine Sea", lonDeg: 140.0, latDeg: 18.0 },
    { name: "Coral Sea", lonDeg: 160.0, latDeg: -20.0 },
];

// Curated open-ocean maritime shipping corridors (lonDeg, latDeg) moving at realistic calm pace
const OCEAN_SHIP_ROUTES: readonly OceanShipRoute[] = [
    // Bay of Bengal -> Indian Ocean lane
    {
        speed: 0.0042,
        phaseOffset: 0.12,
        waypoints: [[89, 15], [90, 8], [93, 2], [85, -5], [78, 3]],
    },
    // Arabian Sea -> Indian Ocean trade lane
    {
        speed: 0.0038,
        phaseOffset: 0.45,
        waypoints: [[60, 16], [66, 11], [70, 3], [63, -8], [56, 3]],
    },
    // North Atlantic Trans-Oceanic crossing
    {
        speed: 0.0034,
        phaseOffset: 0.28,
        waypoints: [[-62, 36], [-46, 39], [-28, 40], [-18, 35], [-38, 31]],
    },
    // South Atlantic maritime corridor
    {
        speed: 0.0036,
        phaseOffset: 0.64,
        waypoints: [[-32, -14], [-18, -19], [-2, -24], [4, -15], [-16, -9]],
    },
    // Central Pacific shipping lane
    {
        speed: 0.0031,
        phaseOffset: 0.08,
        waypoints: [[-166, 22], [-150, 27], [-134, 29], [-126, 20], [-148, 17]],
    },
    // Western Pacific / Philippine Sea corridor
    {
        speed: 0.0039,
        phaseOffset: 0.77,
        waypoints: [[134, 24], [144, 20], [148, 12], [137, 11], [133, 18]],
    },
    // Southern Indian Ocean freight lane
    {
        speed: 0.0032,
        phaseOffset: 0.51,
        waypoints: [[58, -24], [74, -26], [94, -24], [102, -17], [82, -16]],
    },
    // Eastern Pacific equatorial lane
    {
        speed: 0.0035,
        phaseOffset: 0.34,
        waypoints: [[-116, 6], [-102, 4], [-90, -2], [-96, -11], [-112, -4]],
    },
];

/**
 * Exact forward 3D orthographic projection from planetary (lat, lon) onto Earth's
 * tilted, rotating screen sphere. Matches the Earth globe's inverse transform
 * identically so ocean ships never drift across coastlines.
 */
function projectLatLonToEarth(
    latRad: number,
    lonRad: number,
    earth: EarthAnchor,
): { x: number; y: number; nz: number; sunDot: number } {
    const lonScreen = lonRad + earth.rotAngle;
    const cosLat = Math.cos(latRad);
    const px = cosLat * Math.sin(lonScreen);
    const py = Math.sin(latRad);
    const pz = cosLat * Math.cos(lonScreen);

    // Apply 23.44° axial obliquity around Z, then 11.5° northern view tilt around X
    const x1 = px * EARTH_COS_O + py * EARTH_SIN_O;
    const y1 = -px * EARTH_SIN_O + py * EARTH_COS_O;
    const z1 = pz;

    const sxn = x1;
    const syn = y1 * EARTH_COS_V + z1 * EARTH_SIN_V;
    const szn = -y1 * EARTH_SIN_V + z1 * EARTH_COS_V;

    // Screen canvas Y points down, so normal Y = -syn
    const sunDot = sxn * earth.sunX + -syn * earth.sunY + szn * earth.sunZ;
    return {
        x: earth.x + sxn * earth.discR,
        y: earth.y - syn * earth.discR,
        nz: szn,
        sunDot,
    };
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

        // Real stars keep their places: the whole sky slides slowly as one,
        // and nearer layers a little faster
        const vx = -speed * 0.2;
        const vy = speed * 0.05;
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
            wanderStrength: 0,
            baseAlpha,
            twinklePhase: rand() * Math.PI * 2,
            twinkleSpeed: 0.45 + rand() * 1.45,
            twinkleAmp: 0.08 + rand() * 0.2,
            spriteIndex,
            hasCrossFlare: layer === 3 && rand() < 0.45,
        });
    }

    return stars;
}

function spawnGlider(
    width: number,
    height: number,
    at?: { x: number; y: number },
): DistantGlider {
    const fromLeft = at ? at.x < width * 0.5 : Math.random() < 0.5;
    const startX = at
        ? at.x
        : fromLeft
        ? width * (0.05 + Math.random() * 0.35)
        : width * (0.6 + Math.random() * 0.35);
    const startY = at ? at.y : height * (0.06 + Math.random() * 0.45);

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
        peakAlpha: at ? 0.8 : 0.22 + Math.random() * 0.16,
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
    const galaxyRef = useRef<HTMLCanvasElement | null>(null);
    const isHome = isHomePathname(usePathname());
    const isHomeRef = useRef(isHome);
    useEffect(() => {
        isHomeRef.current = isHome;
        // With reduced motion nothing else would redraw the sky
        commandMission({ type: "redraw" });
    }, [isHome]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const skyCtx = canvas.getContext("2d", { alpha: true });
        if (!skyCtx) return;
        /** Every drawing below goes here: the sky, or for a moment the close-up. */
        let ctx: CanvasRenderingContext2D = skyCtx;

        const motionQuery = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );
        const finePointerQuery = window.matchMedia("(pointer: fine)");

        let reducedMotion = motionQuery.matches;
        let width = window.innerWidth;
        let height = window.innerHeight;
        /** Large monitors set the whole page in larger type. */
        let rootScale = 1;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const sprites = createStarSprites();
        const isSmall = width < 768;
        const moonRenderer = createMoonRenderer(isSmall ? 90 : 144, () => {
            moonReadyAt = performance.now();
            updateMoonPhase(Date.now(), true);
            drawStill();
        });
        const earthGlobe = createEarthGlobe(isSmall ? 128 : 184, () => {
            earthReadyAt = performance.now();
            lastEarthShadeMs = 0;
            // Now the launch site can be on land
            missionSites = null;
            drawStill();
        });
        let moonReadyAt = Infinity;
        let earthReadyAt = Infinity;
        /** The worlds fade in once their pictures have arrived. */
        const fadeIn = (readyAt: number) =>
            rafId === null && readyAt < Infinity
                ? 1
                : clamp01((performance.now() - readyAt) / 900);
        const cometParticles = createCometParticles();
        let missionSites: MissionSites | null = null;
        let lastTelemetrySig = "";
        let frameCount = 0;
        let stars: Star[] = [];

        // Persist landing anchor in sessionStorage so a fresh tab starts on Day 1,
        // while browser reloads/refreshes NEVER reset the Moon, Earth, orbits, missions, or starfield.
        const cycleStartMs = getOrInitCycleStartMs();
        const getSessionElapsedSec = () =>
            Math.max(0, (Date.now() - cycleStartMs) * 0.001);
        const moonDayOverride = parseMoonDayOverride();
        const moonPreviewMode = parseMoonPreviewMode();
        let missionOverride = parseMissionOverride();
        let missionOffsetSec = readMissionOffset();
        /** With reduced motion the story stands still at this moment. */
        let stillMission = missionOverride ?? 1;
        let stillTime = 78;
        const earthLonOverride = parseEarthLonOverride();
        const alienPreviewMode = parseAlienPreview();
        let lastMoonShadeMs = 0;
        let lastEarthShadeMs = 0;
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
        let stopped = false;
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

            if (galaxyRef.current) {
                paintGalaxy(
                    galaxyRef.current,
                    width,
                    height,
                    Math.min(dpr, 1.5),
                    createSeededRandom(GALAXY_SEED ^ 0x6d696c6b),
                );
            }

            rootScale =
                parseFloat(
                    getComputedStyle(document.documentElement).fontSize,
                ) / 16 || 1;

            if (rebuildStars || stars.length === 0) {
                stars = createStarField(width, height, getSessionElapsedSec());
            }
        };

        /** Phones, upright or held sideways. */
        const isCompactSky = () => width < 768 || height < 500;

        const computeMoonAnchor = (elapsedSec: number): MoonAnchor => {
            const isCompact = isCompactSky();
            const moonScale = isCompact
                ? Math.max(0.38, Math.min(0.54, width / 960))
                : Math.max(0.76, Math.min(1.06, width / 1440));

            // Keep Moon gracefully clear of the fixed top-left Back pill on mobile
            // A chapter's title, or a phone held sideways, leaves only the gap
            // between the two buttons at the top
            const isInGap =
                isCompact && (height < 500 || !isHomeRef.current);
            const gapX =
                width >= 640
                    ? width * (isHomeRef.current ? 0.66 : 0.49)
                    : (121 + width - (width < 380 ? 101 : 147)) / 2;
            const baseX = isInGap ? gapX : width * (isCompact ? 0.15 : 0.135);
            const baseY = isInGap
                ? 36
                : isCompact
                  ? Math.max(134, height * 0.175)
                  : height * 0.21;

            // Smooth continuous circular celestial orbit (~45s per revolution)
            const orbitRadius = isInGap ? 4 : isCompact ? 8 : 16;
            const orbitAngle = elapsedSec * ((Math.PI * 2) / 45);
            const orbitX = reducedMotion
                ? 0
                : Math.cos(orbitAngle) * orbitRadius;
            const orbitY = reducedMotion
                ? 0
                : Math.sin(orbitAngle) * orbitRadius;

            const moonX = baseX + orbitX + smoothPointerX * 7.5;
            const moonY =
                baseY +
                orbitY +
                smoothPointerY * 5.5 -
                Math.min(smoothScrollY * 0.045, height * 0.18);

            const bloodT = currentLunar.bloodEclipseProgress;
            const bloodDepth =
                bloodT !== null ? Math.sin(bloodT * Math.PI) : 0;

            return {
                x: moonX,
                y: moonY,
                discR: MOON_R * moonScale,
                scale: moonScale,
                orbitAngle,
                isCompact,
                bloodDepth,
                illumination: currentLunar.illumination,
            };
        };

        const computeCometAnchor = (elapsedSec: number): CometAnchor => {
            const isCompact = isCompactSky();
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

            return {
                x: baseX + floatX + smoothPointerX * 11,
                y:
                    baseY +
                    floatY +
                    smoothPointerY * 8 -
                    Math.min(smoothScrollY * 0.065, height * 0.22),
                scale,
                isCompact,
            };
        };

        const computeEarthAnchor = (elapsedSec: number): EarthAnchor => {
            const isCompact = isCompactSky();
            // As big as the space beside the text allows
            const readingHalf = READING_HALF_PX * rootScale;
            const beside = width / 2 - readingHalf;
            // On small screens the text of a chapter runs over the Earth
            const isBehindText = width < 1024 && !isHomeRef.current;
            const discR = isCompact
                ? Math.max(42, Math.min(60, width * 0.128)) *
                  (isBehindText || height < 640 ? 0.75 : 1)
                : Math.max(
                      72,
                      Math.min(176, width * 0.092, height * 0.17, beside * 0.44),
                  );
            const scale = discR / 84;

            const baseX = isCompact
                ? width * (height < 640 ? 0.9 : 0.84)
                : Math.min(
                      width - discR * 1.1,
                      Math.max(
                          width * 0.862,
                          width / 2 + readingHalf + discR + 10,
                      ),
                  );
            const baseY = height * (isCompact ? 0.82 : 0.79);

            const rotAngle =
                earthLonOverride !== null
                    ? (-earthLonOverride * Math.PI) / 180
                    : reducedMotion
                      ? EARTH_INITIAL_LON_RAD
                      : EARTH_INITIAL_LON_RAD +
                        (elapsedSec * Math.PI * 2) / EARTH_ROTATION_PERIOD_SEC;

            // Independent Coriolis clouds drift slightly faster eastward than Earth's surface
            const cloudShift =
                rotAngle +
                (reducedMotion
                    ? 0
                    : ((elapsedSec * Math.PI * 2) / EARTH_ROTATION_PERIOD_SEC) *
                      0.18);

            // Synchronized solar vector coupled to the lunar cycle while keeping
            // both sunlit oceans/forests and a glowing night-side terminator legible
            const sunAz = 0.72 + Math.sin(currentLunar.phase * Math.PI * 2) * 0.44;
            const rawSx = Math.sin(sunAz);
            const rawSy = -0.24;
            const rawSz = Math.cos(sunAz);
            const sMag = Math.hypot(rawSx, rawSy, rawSz) || 1;

            const bloodT = currentLunar.bloodEclipseProgress;
            const bloodDepth =
                bloodT !== null ? Math.sin(bloodT * Math.PI) : 0;

            return {
                x: baseX + smoothPointerX * 9.5,
                y:
                    baseY +
                    smoothPointerY * 6.5 -
                    Math.min(smoothScrollY * 0.035, height * 0.14),
                discR,
                scale,
                isCompact,
                rotAngle,
                cloudShift,
                alpha: isBehindText ? 0.45 : 1,
                sunX: rawSx / sMag,
                sunY: rawSy / sMag,
                sunZ: rawSz / sMag,
                bloodDepth,
            };
        };

        /** Earth part of the way between its corner and the middle of the view. */
        const glideEarth = (earth: EarthAnchor, glide: number): EarthAnchor => {
            const growth = Math.pow(sky.targetR / earth.discR, glide);
            return {
                ...earth,
                x: earth.x + (sky.targetX - earth.x) * glide,
                y: earth.y + (sky.targetY - earth.y) * glide,
                discR: earth.discR * growth,
                scale: earth.scale * growth,
                alpha: earth.alpha + (1 - earth.alpha) * glide,
            };
        };

        const glideMoon = (moon: MoonAnchor, glide: number): MoonAnchor => {
            const growth = Math.pow(sky.targetR / moon.discR, glide);
            return {
                ...moon,
                x: moon.x + (sky.targetX - moon.x) * glide,
                y: moon.y + (sky.targetY - moon.y) * glide,
                discR: moon.discR * growth,
                scale: moon.scale * growth,
            };
        };

        const updateEarthSurface = (
            nowMs: number,
            earth: EarthAnchor,
            force = false,
        ) => {
            if (!force && nowMs - lastEarthShadeMs < EARTH_REFRESH_STEP_MS) {
                return;
            }
            lastEarthShadeMs = nowMs;
            earthGlobe.render(
                earth.rotAngle,
                earth.cloudShift,
                earth.sunX,
                earth.sunY,
                earth.sunZ,
                earth.bloodDepth,
            );
            if (containerRef.current) {
                const centerLonDeg =
                    (((((-earth.rotAngle * 180) / Math.PI) % 360) + 540) %
                        360) -
                    180;
                containerRef.current.dataset.earthLon = `${centerLonDeg.toFixed(1)}deg`;
            }
        };

        /**
         * Renders live rotating 3D Planet Earth and miniature ocean-going vessels
         * sailing strictly along open-water maritime corridors with 19.5° Kelvin wakes
         * and 3D spherical horizon foreshortening.
         */
        const drawEarthAndOceanShips = (
            elapsedSec: number,
            earth: EarthAnchor,
        ) => {
            const spriteScale = earth.discR / 84;
            const drawSize = earth.discR * EARTH_SPRITE_RATIO;

            ctx.save();
            ctx.globalAlpha = earth.alpha * fadeIn(earthReadyAt);
            ctx.drawImage(
                earthGlobe.canvas,
                earth.x - drawSize * 0.5,
                earth.y - drawSize * 0.5,
                drawSize,
                drawSize,
            );

            // Living ocean vessels on sunlit & twilight open seas
            const shipTime = reducedMotion ? 0 : elapsedSec;
            for (let rIdx = 0; rIdx < OCEAN_SHIP_ROUTES.length; rIdx++) {
                const route = OCEAN_SHIP_ROUTES[rIdx];
                const pts = route.waypoints;
                const segCount = pts.length;

                const sampleRoute = (tVal: number): [number, number] => {
                    const wrapped = ((tVal % 1) + 1) % 1;
                    const scaled = wrapped * segCount;
                    const i0 = Math.floor(scaled) % segCount;
                    const i1 = (i0 + 1) % segCount;
                    const f = scaled - Math.floor(scaled);
                    const lon0 = pts[i0][0];
                    let lon1 = pts[i1][0];
                    if (lon1 - lon0 > 180) lon1 -= 360;
                    if (lon1 - lon0 < -180) lon1 += 360;
                    const lon = lon0 + (lon1 - lon0) * f;
                    const lat = pts[i0][1] + (pts[i1][1] - pts[i0][1]) * f;
                    return [lon, lat];
                };

                const prog = route.phaseOffset + shipTime * route.speed;
                const [lonDeg, latDeg] = sampleRoute(prog);
                const [lonNextDeg, latNextDeg] = sampleRoute(prog + 0.0045);
                const [lonPrevDeg, latPrevDeg] = sampleRoute(prog - 0.005);

                const latRad = (latDeg * Math.PI) / 180;
                const lonRad = (lonDeg * Math.PI) / 180;
                const atlasSample = earthGlobe.sampleMap(
                    latRad,
                    lonRad,
                    earth.rotAngle,
                    earth.cloudShift,
                );
                const aheadSample = earthGlobe.sampleMap(
                    (latNextDeg * Math.PI) / 180,
                    (lonNextDeg * Math.PI) / 180,
                    earth.rotAngle,
                    earth.cloudShift,
                );
                const behindSample = earthGlobe.sampleMap(
                    (latPrevDeg * Math.PI) / 180,
                    (lonPrevDeg * Math.PI) / 180,
                    earth.rotAngle,
                    earth.cloudShift,
                );
                // Enforce 3-point maritime water safety so ships & wakes stay strictly over open ocean
                if (!atlasSample.isWater || atlasSample.cloud > 0.72) {
                    continue;
                }
                const coastMargin =
                    (aheadSample.isWater ? 0.5 : 0.0) +
                    (behindSample.isWater ? 0.5 : 0.0);
                if (coastMargin <= 0.01) {
                    continue;
                }

                const cur = projectLatLonToEarth(latRad, lonRad, earth);
                if (cur.nz <= 0.24) continue;

                const nxt = projectLatLonToEarth(
                    (latNextDeg * Math.PI) / 180,
                    (lonNextDeg * Math.PI) / 180,
                    earth,
                );
                const heading = Math.atan2(nxt.y - cur.y, nxt.x - cur.x);
                const horizonFade =
                    smoothstep(0.24, 0.5, cur.nz) *
                    (1 - atlasSample.cloud * 0.75) *
                    coastMargin;
                const foreshorten = 0.52 + 0.48 * cur.nz;
                const s = Math.min(spriteScale, 1) * 0.8 * foreshorten;

                ctx.save();
                ctx.translate(cur.x, cur.y);
                ctx.rotate(heading);
                ctx.globalAlpha =
                    horizonFade * (earth.isCompact ? 0.55 : 0.85);

                // Physically accurate ~19.5° half-angle V-shaped Kelvin wake behind stern
                if (cur.sunDot > -0.06) {
                    const wakeLit = smoothstep(-0.06, 0.22, cur.sunDot);
                    const wakeLen = 5.4 * s;
                    const wakeHalfW = wakeLen * 0.354; // tan(19.5°) ≈ 0.354
                    ctx.strokeStyle = `rgba(176, 208, 224, ${0.42 * wakeLit})`;
                    ctx.lineWidth = Math.max(0.45, 0.6 * s);
                    ctx.lineCap = "round";
                    ctx.beginPath();
                    ctx.moveTo(-1.1 * s, 0);
                    ctx.lineTo(-1.1 * s - wakeLen, -wakeHalfW);
                    ctx.moveTo(-1.1 * s, 0);
                    ctx.lineTo(-1.1 * s - wakeLen, wakeHalfW);
                    ctx.stroke();
                }

                // Miniature ocean vessel hull silhouette
                const hullLight = smoothstep(-0.08, 0.28, cur.sunDot);
                ctx.fillStyle =
                    hullLight > 0.25
                        ? `rgba(216, 208, 192, ${0.55 + 0.35 * hullLight})`
                        : "rgba(116, 124, 138, 0.55)";
                ctx.beginPath();
                ctx.moveTo(1.7 * s, 0);
                ctx.lineTo(0.7 * s, -0.55 * s);
                ctx.lineTo(-1.5 * s, -0.48 * s);
                ctx.lineTo(-1.5 * s, 0.48 * s);
                ctx.lineTo(0.7 * s, 0.55 * s);
                ctx.closePath();
                ctx.fill();

                // Faint warm masthead/deck light on twilight & night seas
                if (cur.sunDot < 0.16) {
                    const nightVis = 1 - smoothstep(-0.08, 0.16, cur.sunDot);
                    ctx.fillStyle = `rgba(226, 188, 122, ${0.78 * nightVis})`;
                    ctx.beginPath();
                    ctx.arc(0.35 * s, 0, Math.max(0.55, 0.72 * s), 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            }

            ctx.restore();
        };

        /**
         * Evaluates a miniature ISS-style Earth-orbiting satellite on an inclined
         * 51.6° Low Earth Orbit with real Keplerian speed and conical Earth-umbra dimming.
         */
        const computeLeoSatellite = (
            elapsedSec: number,
            earth: EarthAnchor,
        ): LeoSatelliteState => {
            const phi = reducedMotion
                ? 0.58
                : -(elapsedSec * Math.PI * 2) / LEO_ORBIT_PERIOD_SEC + 0.58;
            const orb = evalLunarOrbit(
                earth,
                phi,
                1.25,
                0.56,
                LEO_ORBIT_TILT,
                -1,
            );

            // Real cylindrical/conical Earth shadow umbra test relative to solar vector
            const rx = (orb.x - earth.x) / earth.discR;
            const ry = (orb.y - earth.y) / earth.discR;
            const rz = orb.zDepth * 0.78;
            const alongSun =
                rx * earth.sunX + ry * earth.sunY + rz * earth.sunZ;
            const rSq = rx * rx + ry * ry + rz * rz;
            const perp = Math.sqrt(Math.max(0, rSq - alongSun * alongSun));

            const inUmbra =
                alongSun < 0 ? 1 - smoothstep(0.84, 1.05, perp) : 0;
            const sunlit = 1 - inUmbra * 0.84;
            const glint =
                alongSun < 0
                    ? Math.exp(-Math.pow((perp - 0.96) / 0.08, 2))
                    : 0;

            return {
                x: orb.x,
                y: orb.y,
                angle: Math.atan2(orb.ty, orb.tx),
                zDepth: orb.zDepth,
                sunlit,
                glint,
            };
        };

        const drawLeoSatellite = (
            sat: LeoSatelliteState,
            earth: EarthAnchor,
        ) => {
            const s = earth.isCompact ? 0.52 : 0.78;
            const alpha = (earth.isCompact ? 0.62 : 0.86) * sat.sunlit;
            if (alpha <= 0.05) return;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(sat.x, sat.y);
            ctx.rotate(sat.angle);

            // Twin amber-blue ISS solar arrays
            ctx.fillStyle = "rgba(176, 152, 112, 0.76)";
            ctx.fillRect(-1.1 * s, -5.6 * s, 2.2 * s, 4.1 * s);
            ctx.fillRect(-1.1 * s, 1.5 * s, 2.2 * s, 4.1 * s);

            // Pressurized metallic truss
            ctx.fillStyle = "#cfc8ba";
            ctx.fillRect(-3.6 * s, -0.8 * s, 7.2 * s, 1.6 * s);

            // Terminator sunrise/sunset solar panel glint
            if (sat.glint > 0.05) {
                const gR = 6.5 * s * sat.glint;
                const gGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, gR);
                gGrad.addColorStop(
                    0,
                    `rgba(232, 214, 178, ${0.72 * sat.glint})`,
                );
                gGrad.addColorStop(1, "rgba(210, 188, 148, 0)");
                ctx.fillStyle = gGrad;
                ctx.beginPath();
                ctx.arc(0, 0, gR, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        };

        const drawMoon = (
            elapsedSec: number,
            moon: MoonAnchor,
            lightsSky = true,
        ) => {
            const {
                x: moonX,
                y: moonY,
                discR,
                orbitAngle,
                isCompact,
                bloodDepth,
            } = moon;
            const spriteDrawSize = (260 / 54) * discR;

            const breathe = reducedMotion
                ? 1
                : 0.96 + Math.sin(elapsedSec * 0.35) * 0.04;
            const alpha = (isCompact ? 0.86 : 1) * fadeIn(moonReadyAt);

            // --- Dynamic Atmospheric Moonlight Area Field ---
            // As the Moon grows from Day 1 Crescent -> Half -> Full Moon, its
            // atmospheric light wash expands smoothly across the surrounding sky,
            // shifts into deep crimson-copper during a Blood Moon Eclipse, and
            // contracts cleanly back to dark starlight near New Moon.
            const illum = currentLunar.illumination;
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
            if (lightsSky && silverIllum > 0.008) {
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

            // Month-Closing Total Eclipse warm champagne-amber & silver coronal sky glow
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
                    `rgba(232, 218, 192, ${coronaPeak})`,
                );
                coronaSkyGrad.addColorStop(
                    0.3,
                    `rgba(192, 168, 126, ${coronaPeak * 0.48})`,
                );
                coronaSkyGrad.addColorStop(
                    0.66,
                    `rgba(128, 110, 82, ${coronaPeak * 0.14})`,
                );
                coronaSkyGrad.addColorStop(1, "rgba(96, 82, 60, 0)");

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

        const drawDhumketu = (
            dt: number,
            elapsedSec: number,
            comet: CometAnchor,
        ) => {
            const { x: headX, y: headY, scale, isCompact } = comet;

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

        /** Which flight is in the air, and how many seconds it has been going. */
        const readClock = (elapsedSec: number) => {
            if (reducedMotion) return { number: stillMission, t: stillTime };
            const cycle = T.end * 300;
            const total =
                (((elapsedSec + missionOffsetSec) % cycle) + cycle) % cycle;
            return {
                number: missionOverride ?? Math.floor(total / T.end) + 1,
                t: total % T.end,
            };
        };

        /**
         * A launch site on land and a landing site at sea, both on the side of
         * the Earth that faces the viewer at that moment.
         */
        const pickSites = (
            earth: EarthAnchor,
            number: number,
            t: number,
        ): MissionSites => {
            const still = reducedMotion || earthLonOverride !== null;
            const rate = still
                ? 0
                : (Math.PI * 2) / EARTH_ROTATION_PERIOD_SEC;
            const earthAt = (time: number): EarthAnchor => ({
                ...earth,
                rotAngle: earth.rotAngle + (time - t) * rate,
            });
            const choose = (
                sites: readonly EarthGeoSite[],
                time: number,
                wantWater: boolean,
                score: (nz: number, nx: number, ny: number, i: number) => number,
            ) => {
                const then = earthAt(time);
                let best: EarthGeoSite | null = null;
                let bestScore = -Infinity;
                const consider = (site: EarthGeoSite, i: number) => {
                    const lat = (site.latDeg * Math.PI) / 180;
                    const lon = (site.lonDeg * Math.PI) / 180;
                    const { isWater } = earthGlobe.sampleMap(
                        lat,
                        lon,
                        then.rotAngle,
                        then.cloudShift,
                    );
                    if (isWater !== wantWater) return;
                    const p = projectLatLonToEarth(lat, lon, then);
                    if (p.nz < 0.14) return;
                    const value = score(
                        p.nz,
                        (p.x - then.x) / then.discR,
                        (p.y - then.y) / then.discR,
                        i,
                    );
                    if (value > bestScore) {
                        bestScore = value;
                        best = site;
                    }
                };
                sites.forEach(consider);
                if (!best) {
                    // The wide Pacific faces us: any land or sea will do
                    for (let latDeg = -48; latDeg <= 60; latDeg += 12) {
                        for (let lonDeg = -180; lonDeg < 180; lonDeg += 12) {
                            consider({ name: "a remote coast", latDeg, lonDeg }, 0);
                        }
                    }
                }
                return best ?? sites[0];
            };
            // Best seen near the edge, where the rocket climbs against the dark
            const pad = choose(
                EARTH_SPACEPORTS,
                T.liftoff,
                false,
                (nz, nx, ny, i) =>
                    -Math.abs(nz - 0.45) * 1.6 -
                    nx * 0.5 -
                    ny * 0.6 +
                    ((i + number * 3) % EARTH_SPACEPORTS.length) * 0.03,
            );
            const splash = choose(
                EARTH_OCEAN_SPLASH_ZONES,
                T.splash,
                true,
                (nz) => nz,
            );
            const place = (site: EarthGeoSite, time: number) => {
                const then = earthAt(time);
                const p = projectLatLonToEarth(
                    (site.latDeg * Math.PI) / 180,
                    (site.lonDeg * Math.PI) / 180,
                    then,
                );
                return {
                    x: (p.x - then.x) / then.discR,
                    y: (p.y - then.y) / then.discR,
                };
            };
            return {
                key: "",
                name: pad.name,
                pad: place(pad, T.liftoff),
                splash: place(splash, T.splash),
            };
        };

        /** The flight at this moment, planned around where the worlds are now. */
        const readMission = (
            elapsedSec: number,
            moon: MoonAnchor,
            comet: CometAnchor,
            earth: EarthAnchor,
        ): { scene: MissionScene; number: number; site: string } => {
            const { number, t } = readClock(elapsedSec);
            const began = reducedMotion ? 0 : Math.round(elapsedSec - t);
            const key = `${number}:${began}`;
            if (missionSites?.key !== key) {
                missionSites = { ...pickSites(earth, number, t), key };
            }
            // Large enough to see on a phone, but life size beside its small Moon
            const ashore =
                getStory(number).kind === "landing"
                    ? smoothstep(58, 62, t) * (1 - smoothstep(88, 92, t))
                    : 0;
            const unit = moon.isCompact ? 1.05 - 0.33 * ashore : 1.3;
            const onEarth = (p: { x: number; y: number }) => ({
                x: earth.x + p.x * earth.discR,
                y: earth.y + p.y * earth.discR,
            });
            const plan: MissionPlan = planMission(getStory(number).kind, number, {
                earth,
                moon,
                comet,
                pad: onEarth(missionSites.pad),
                splash: onEarth(missionSites.splash),
                unit,
            });
            return {
                number,
                site: missionSites.name,
                scene: {
                    plan,
                    t,
                    earth,
                    moon,
                    comet,
                    unit,
                    earthSun: Math.atan2(earth.sunY, earth.sunX),
                    moonSun: Math.atan2(
                        -0.3,
                        Math.sin(currentLunar.phase * Math.PI * 2),
                    ),
                    compact: moon.isCompact,
                    clock: reducedMotion ? 0.5 : elapsedSec,
                },
            };
        };

        const publishMission = (
            scene: MissionScene,
            number: number,
            site: string,
            hidden: boolean,
        ) => {
            const ship = scene.plan.ship(scene.t);
            const stage = getStageIndex(getStory(number), scene.t);
            const changed =
                !missionLive.ready ||
                missionLive.number !== number ||
                missionLive.stage !== stage;
            missionLive.ready = true;
            missionLive.number = number;
            missionLive.stage = stage;
            missionLive.time = scene.t;
            missionLive.site = site;
            missionLive.shipX = ship.x;
            missionLive.shipY = ship.y;
            missionLive.shipVisible =
                !hidden && ship.z >= 0 && scene.t < T.splash;
            if (changed) publishMissionChange();
        };

        /** A thin ring and the ship's name, while the pointer is over it. */
        const drawShipLabel = (number: number) => {
            const { shipX: x, shipY: y } = missionLive;
            const story = getStory(number);
            const text = `${story.title} · ${story.stages[missionLive.stage].title}`;
            ctx.save();
            ctx.strokeStyle = "rgba(209, 186, 146, 0.75)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x, y, 24, 0, Math.PI * 2);
            ctx.stroke();
            ctx.font = `500 15px ${getComputedStyle(document.body).fontFamily}`;
            ctx.fillStyle = "rgba(222, 200, 158, 0.95)";
            ctx.shadowColor = "#000";
            ctx.shadowBlur = 6;
            const left = x > width - 230;
            ctx.textAlign = left ? "right" : "left";
            ctx.textBaseline = "middle";
            ctx.fillText(text, x + (left ? -33 : 33), y);
            ctx.restore();
        };

        /** Draws the world again around the ship, many times larger. */
        const drawCloseUp = (
            target: HTMLCanvasElement,
            scene: MissionScene,
            drawWorld: (scene: MissionScene) => void,
        ) => {
            const view = target.getContext("2d");
            const w = target.clientWidth;
            const h = target.clientHeight;
            if (!view || !w || !h) return;
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            const pw = Math.round(w * ratio);
            const ph = Math.round(h * ratio);
            if (target.width !== pw || target.height !== ph) {
                target.width = pw;
                target.height = ph;
            }
            const shot = getCameraShot(scene);
            view.setTransform(ratio, 0, 0, ratio, 0, 0);
            view.globalAlpha = 1;
            view.fillStyle = "#020204";
            view.fillRect(0, 0, w, h);
            // Stars slide past slowly as the camera follows the ship
            const rand = createSeededRandom(GALAXY_SEED ^ 0x63616d);
            for (let i = 0; i < 90; i++) {
                const depth = 0.12 + rand() * 0.3;
                const sx = rand() * (w + 20) - shot.x * depth;
                const sy = rand() * (h + 20) - shot.y * depth;
                const size = 0.5 + Math.pow(rand(), 4) * 1.5;
                view.globalAlpha = 0.25 + rand() * 0.6;
                view.fillStyle = i % 5 ? "#eef1ff" : "#ffe6c4";
                view.fillRect(
                    ((sx % (w + 20)) + w + 20) % (w + 20),
                    ((sy % (h + 20)) + h + 20) % (h + 20),
                    size,
                    size,
                );
            }
            view.globalAlpha = 1;
            const { fontFamily } = getComputedStyle(document.body);
            const film = (
                from: Pick<typeof shot, "x" | "y" | "zoom" | "up">,
                centerX: number,
                centerY: number,
                what: MissionScene,
            ) => {
                view.save();
                view.translate(centerX, centerY);
                view.rotate(-Math.PI / 2 - from.up);
                view.scale(from.zoom, from.zoom);
                view.imageSmoothingQuality = "high";
                view.translate(-from.x, -from.y);
                ctx = view;
                try {
                    drawWorld(what);
                } finally {
                    ctx = skyCtx;
                    view.restore();
                }
            };
            // A lower window shows the same picture smaller, not a cut one
            const isPeek = target === missionView.peek;
            const fit = isPeek ? h / 152 : Math.min(1, h / 200);
            film({ ...shot, zoom: shot.zoom * fit }, w / 2, h / 2, {
                ...scene,
                // The smallest view shows the ship and no words
                font: isPeek ? undefined : fontFamily,
            });

            // Zayan is not forgotten: a second camera stays with the ship
            const second = getShipShot(scene);
            if (second.shown > 0.02 && !isPeek) {
                const pilot = getStory(missionLive.number).crew[1]?.name;
                view.save();
                view.translate(
                    w - 44 - 96 * fit,
                    10 * fit - (1 - second.shown) * 90,
                );
                view.scale(fit, fit);
                view.beginPath();
                view.roundRect(0, 0, 96, 62, 7);
                view.fillStyle = "#020204";
                view.fill();
                view.save();
                view.clip();
                film(second, 48, 26, scene);
                view.restore();
                view.strokeStyle = "rgba(209, 186, 146, 0.5)";
                view.lineWidth = 1;
                view.beginPath();
                view.roundRect(0, 0, 96, 62, 7);
                view.stroke();
                view.font = `500 12px ${fontFamily}`;
                view.fillStyle = "rgb(244, 230, 200)";
                view.shadowColor = "#000";
                view.shadowBlur = 5;
                view.fillText(`${pilot}, in the ship`, 6, 56);
                view.restore();
            }
        };

        /**
         * Evaluates a rare, cinematic, physics-defying Alien / UAP Deep-Space Encounter:
         * - Gravitational micro-warp lensing entry (zero rocket exhaust!)
         * - Effortless non-ballistic hover & volumetric cyan-emerald reconnaissance scan
         *   over Earth (with subtle polar aurora response), the Moon, or Dhumketu
         * - Signature instantaneous right-angle non-inertial vector dart & silent warp-out
         */
        const computeAlienEncounter = (
            elapsedSec: number,
            moon: MoonAnchor,
            earth: EarthAnchor,
            comet: CometAnchor,
        ): AlienEncounterState => {
            const inactive: AlienEncounterState = {
                active: false,
                phase: "INACTIVE",
                targetKind: "earth",
                x: 0,
                y: 0,
                tilt: 0,
                alpha: 0,
                scale: 1,
                warpRing: 0,
                warpX: 0,
                warpY: 0,
                scanStrength: 0,
                scanTargetX: 0,
                scanTargetY: 0,
                dartTailX: 0,
                dartTailY: 0,
                dartStrength: 0,
                earthAurora: 0,
                rimPhase: 0,
            };

            if (reducedMotion) return inactive;

            let cycleIdx: number;
            let t: number;
            if (alienPreviewMode) {
                cycleIdx = Math.floor(elapsedSec / ALIEN_WINDOW_SEC);
                t = (elapsedSec % ALIEN_WINDOW_SEC) / ALIEN_WINDOW_SEC;
            } else {
                cycleIdx = Math.floor(elapsedSec / ALIEN_CYCLE_SEC);
                const cycleTime = elapsedSec % ALIEN_CYCLE_SEC;
                const windowStart = 300;
                if (
                    cycleTime < windowStart ||
                    cycleTime >= windowStart + ALIEN_WINDOW_SEC
                ) {
                    return inactive;
                }
                t = (cycleTime - windowStart) / ALIEN_WINDOW_SEC;
            }

            const targetRoll = cycleIdx % 3;
            const targetKind: "earth" | "moon" | "comet" =
                targetRoll === 0
                    ? "earth"
                    : targetRoll === 1
                      ? "moon"
                      : "comet";

            const isCompact = width < 768;
            const scale = isCompact ? 0.64 : 1.0;

            let warpInX: number;
            let warpInY: number;
            let hoverX: number;
            let hoverY: number;
            let scanTargetX: number;
            let scanTargetY: number;
            let dartEndX: number;
            let dartEndY: number;

            if (targetKind === "earth") {
                warpInX = earth.x - earth.discR * 2.55;
                warpInY = earth.y - earth.discR * 2.15;
                hoverX = earth.x - earth.discR * 0.58;
                hoverY = earth.y - earth.discR * 1.48;
                scanTargetX = earth.x - earth.discR * 0.16;
                scanTargetY = earth.y - earth.discR * 0.35;
                // Sharp ~90° right-angle non-inertial escape dart upward-right
                dartEndX = Math.min(width - 42, hoverX + earth.discR * 2.35);
                dartEndY = Math.max(48, hoverY - earth.discR * 1.85);
            } else if (targetKind === "moon") {
                warpInX = moon.x + moon.discR * 3.1;
                warpInY = moon.y + moon.discR * 2.2;
                hoverX = moon.x + moon.discR * 1.55;
                hoverY = moon.y - moon.discR * 0.92;
                scanTargetX = moon.x + moon.discR * 0.36;
                scanTargetY = moon.y - moon.discR * 0.18;
                dartEndX = Math.min(width - 48, hoverX + moon.discR * 2.8);
                dartEndY = Math.max(46, hoverY - moon.discR * 1.7);
            } else {
                warpInX = comet.x - 190 * scale;
                warpInY = comet.y + 135 * scale;
                hoverX = comet.x - 58 * scale;
                hoverY = comet.y - 46 * scale;
                scanTargetX = comet.x;
                scanTargetY = comet.y;
                dartEndX = Math.max(48, hoverX - 185 * scale);
                dartEndY = Math.max(46, hoverY - 125 * scale);
            }

            const hoverBob = Math.sin(elapsedSec * 3.4) * 2.4 * scale;
            const hoverSway = Math.cos(elapsedSec * 2.1) * 1.6 * scale;
            const baseState: AlienEncounterState = {
                ...inactive,
                active: true,
                targetKind,
                scale,
                scanTargetX,
                scanTargetY,
                rimPhase: elapsedSec * 5.2,
            };

            if (t < 0.14) {
                const u = t / 0.14;
                baseState.phase = "WARP_IN";
                baseState.x = warpInX;
                baseState.y = warpInY;
                baseState.alpha = smoothstep(0.18, 0.92, u);
                baseState.warpRing = Math.sin(u * Math.PI);
                baseState.warpX = warpInX;
                baseState.warpY = warpInY;
                baseState.tilt = -0.08 * (1 - u);
                return baseState;
            }

            if (t < 0.34) {
                const u = smoothstep(0.14, 0.34, t);
                // Effortless curved anti-gravity glide into silent observation hover
                const midX = (warpInX + hoverX) * 0.5 + 24 * scale;
                const midY = (warpInY + hoverY) * 0.5 - 26 * scale;
                const inv = 1 - u;
                baseState.phase = "GLIDE_APPROACH";
                baseState.x =
                    inv * inv * warpInX + 2 * inv * u * midX + u * u * hoverX;
                baseState.y =
                    inv * inv * warpInY + 2 * inv * u * midY + u * u * hoverY;
                baseState.alpha = 1;
                baseState.tilt =
                    Math.sin(u * Math.PI) *
                    (hoverX >= warpInX ? 0.16 : -0.16);
                return baseState;
            }

            if (t < 0.72) {
                const u = (t - 0.34) / 0.38;
                const scanEnv =
                    smoothstep(0.06, 0.24, u) * (1 - smoothstep(0.78, 0.96, u));
                baseState.phase = "SCAN_HOVER";
                baseState.x = hoverX + hoverSway;
                baseState.y = hoverY + hoverBob;
                baseState.alpha = 1;
                baseState.tilt = Math.sin(elapsedSec * 1.9) * 0.055;
                baseState.scanStrength = scanEnv;
                baseState.earthAurora =
                    targetKind === "earth" ? scanEnv * 0.9 : 0;
                return baseState;
            }

            if (t < 0.88) {
                // Signature instantaneous right-angle non-inertial UAP vector dart!
                const u = (t - 0.72) / 0.16;
                const snapEase = 1 - Math.pow(1 - u, 3.2);
                const startX = hoverX + hoverSway;
                const startY = hoverY + hoverBob;
                const curX = startX + (dartEndX - startX) * snapEase;
                const curY = startY + (dartEndY - startY) * snapEase;
                const tailEase = Math.max(0, snapEase - 0.34);
                baseState.phase = "VECTOR_DART";
                baseState.x = curX;
                baseState.y = curY;
                baseState.dartTailX = startX + (dartEndX - startX) * tailEase;
                baseState.dartTailY = startY + (dartEndY - startY) * tailEase;
                baseState.dartStrength = Math.sin(u * Math.PI);
                baseState.alpha = 1;
                baseState.tilt = Math.atan2(dartEndY - startY, dartEndX - startX) * 0.18;
                return baseState;
            }

            const u = (t - 0.88) / 0.12;
            baseState.phase = "WARP_OUT";
            baseState.x = dartEndX;
            baseState.y = dartEndY;
            baseState.alpha = 1 - smoothstep(0.1, 0.78, u);
            baseState.warpRing = Math.sin(u * Math.PI);
            baseState.warpX = dartEndX;
            baseState.warpY = dartEndY;
            return baseState;
        };

        /**
         * Renders subtle, cinema-grade Alien / UAP phenomena:
         * - Gravitational micro-warp lensing rings
         * - Soft polar emerald-teal aurora shimmer along Earth's magnetic limb
         * - Volumetric cyan-emerald reconnaissance scan beam with sweeping rings
         * - Sleek obsidian-iridescent lenticular UAP craft with counter-rotating rim nodes
         */
        const drawAlienEncounter = (
            alien: AlienEncounterState,
            earth: EarthAnchor,
            elapsedSec: number,
        ) => {
            if (!alien.active) return;
            const s = alien.scale;

            // 1. Subtle Earth magnetic polar aurora response when UAP scans Earth
            if (alien.earthAurora > 0.02) {
                const au = alien.earthAurora;
                ctx.save();
                ctx.translate(earth.x, earth.y);
                ctx.rotate(EARTH_OBLIQUITY_RAD);
                const arcR = earth.discR * 1.03;
                const shimmer = 0.78 + 0.22 * Math.sin(elapsedSec * 5.6);
                const aurGrad = ctx.createRadialGradient(
                    0,
                    -earth.discR * 0.88,
                    earth.discR * 0.06,
                    0,
                    -earth.discR * 0.88,
                    earth.discR * 0.56,
                );
                aurGrad.addColorStop(
                    0,
                    `rgba(116, 218, 198, ${0.34 * au * shimmer})`,
                );
                aurGrad.addColorStop(
                    0.5,
                    `rgba(136, 178, 224, ${0.14 * au * shimmer})`,
                );
                aurGrad.addColorStop(1, "rgba(104, 152, 210, 0)");
                ctx.strokeStyle = aurGrad;
                ctx.lineWidth = Math.max(1.8, 3.4 * earth.scale);
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.arc(0, 0, arcR, -Math.PI * 0.72, -Math.PI * 0.28);
                ctx.stroke();
                ctx.restore();
            }

            // 2. Gravitational micro-warp lensing rings on entry & exit
            if (alien.warpRing > 0.02) {
                const w = alien.warpRing;
                const ringR = (6 + (1 - w * 0.45) * 18) * s;
                ctx.save();
                const wGrad = ctx.createRadialGradient(
                    alien.warpX,
                    alien.warpY,
                    ringR * 0.2,
                    alien.warpX,
                    alien.warpY,
                    ringR * 1.35,
                );
                wGrad.addColorStop(0, `rgba(142, 224, 212, ${0.42 * w})`);
                wGrad.addColorStop(0.55, `rgba(136, 168, 224, ${0.22 * w})`);
                wGrad.addColorStop(1, "rgba(110, 146, 210, 0)");
                ctx.fillStyle = wGrad;
                ctx.beginPath();
                ctx.arc(alien.warpX, alien.warpY, ringR * 1.35, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = `rgba(154, 228, 214, ${0.58 * w})`;
                ctx.lineWidth = 0.95 * s;
                ctx.beginPath();
                ctx.ellipse(
                    alien.warpX,
                    alien.warpY,
                    ringR,
                    ringR * 0.56,
                    -0.32,
                    0,
                    Math.PI * 2,
                );
                ctx.stroke();
                ctx.restore();
            }

            // 3. Sharp right-angle non-inertial vector dart ionized trail
            if (alien.dartStrength > 0.02) {
                const ds = alien.dartStrength;
                ctx.save();
                const dGrad = ctx.createLinearGradient(
                    alien.x,
                    alien.y,
                    alien.dartTailX,
                    alien.dartTailY,
                );
                dGrad.addColorStop(0, `rgba(152, 230, 216, ${0.68 * ds})`);
                dGrad.addColorStop(0.45, `rgba(122, 198, 212, ${0.28 * ds})`);
                dGrad.addColorStop(1, "rgba(96, 164, 206, 0)");
                ctx.strokeStyle = dGrad;
                ctx.lineWidth = 1.8 * s;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(alien.x, alien.y);
                ctx.lineTo(alien.dartTailX, alien.dartTailY);
                ctx.stroke();
                ctx.restore();
            }

            // 4. Translucent volumetric cyan-emerald reconnaissance scan cone
            if (alien.scanStrength > 0.02) {
                const sc = alien.scanStrength;
                const dx = alien.scanTargetX - alien.x;
                const dy = alien.scanTargetY - alien.y;
                const len = Math.hypot(dx, dy) || 1;
                const perpX = -dy / len;
                const perpY = dx / len;
                const halfBase = Math.min(26 * s, len * 0.24);
                const pulse = 0.85 + 0.15 * Math.sin(elapsedSec * 7.5);

                ctx.save();
                const beamGrad = ctx.createLinearGradient(
                    alien.x,
                    alien.y,
                    alien.scanTargetX,
                    alien.scanTargetY,
                );
                beamGrad.addColorStop(
                    0,
                    `rgba(138, 224, 208, ${0.34 * sc * pulse})`,
                );
                beamGrad.addColorStop(
                    0.65,
                    `rgba(108, 204, 192, ${0.14 * sc * pulse})`,
                );
                beamGrad.addColorStop(1, "rgba(92, 184, 178, 0)");
                ctx.fillStyle = beamGrad;
                ctx.beginPath();
                ctx.moveTo(alien.x - perpX * 2.2 * s, alien.y - perpY * 2.2 * s);
                ctx.lineTo(alien.x + perpX * 2.2 * s, alien.y + perpY * 2.2 * s);
                ctx.lineTo(
                    alien.scanTargetX + perpX * halfBase,
                    alien.scanTargetY + perpY * halfBase,
                );
                ctx.lineTo(
                    alien.scanTargetX - perpX * halfBase,
                    alien.scanTargetY - perpY * halfBase,
                );
                ctx.closePath();
                ctx.fill();

                // Sweeping holographic scan wave moving down the beam
                const sweepU = (elapsedSec * 1.15) % 1;
                const sx = alien.x + dx * sweepU;
                const sy = alien.y + dy * sweepU;
                const sw = (2.4 + (halfBase - 2.4) * sweepU) * 0.92;
                ctx.strokeStyle = `rgba(164, 232, 220, ${0.42 * sc * Math.sin(sweepU * Math.PI)})`;
                ctx.lineWidth = 0.9 * s;
                ctx.beginPath();
                ctx.moveTo(sx - perpX * sw, sy - perpY * sw);
                ctx.lineTo(sx + perpX * sw, sy + perpY * sw);
                ctx.stroke();
                ctx.restore();
            }

            // 5. Sleek obsidian-iridescent lenticular UAP craft (zero rocket exhaust!)
            if (alien.alpha > 0.02) {
                ctx.save();
                ctx.globalAlpha = alien.alpha * (earth.isCompact ? 0.78 : 0.92);
                ctx.translate(alien.x, alien.y);
                ctx.rotate(alien.tilt);

                // Subtle anti-gravity ion aura beneath craft
                const auraR = 11.5 * s;
                const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, auraR);
                aura.addColorStop(0, "rgba(132, 220, 206, 0.34)");
                aura.addColorStop(0.55, "rgba(112, 178, 210, 0.12)");
                aura.addColorStop(1, "rgba(96, 152, 200, 0)");
                ctx.fillStyle = aura;
                ctx.beginPath();
                ctx.arc(0, 0, auraR, 0, Math.PI * 2);
                ctx.fill();

                // Upper translucent cupola dome
                const domeGrad = ctx.createLinearGradient(0, -4.4 * s, 0, 0);
                domeGrad.addColorStop(0, "#d4dedc");
                domeGrad.addColorStop(1, "#6c868a");
                ctx.fillStyle = domeGrad;
                ctx.beginPath();
                ctx.ellipse(0, -1.0 * s, 4.2 * s, 2.5 * s, 0, Math.PI, Math.PI * 2);
                ctx.fill();

                // Sleek metallic obsidian-silver lenticular disc hull
                const hullGrad = ctx.createLinearGradient(
                    -8.5 * s,
                    0,
                    8.5 * s,
                    0,
                );
                hullGrad.addColorStop(0, "#5e6a74");
                hullGrad.addColorStop(0.35, "#c6cec8");
                hullGrad.addColorStop(0.55, "#d8d0be");
                hullGrad.addColorStop(1, "#4e5862");
                ctx.fillStyle = hullGrad;
                ctx.beginPath();
                ctx.ellipse(0, 0, 8.2 * s, 2.35 * s, 0, 0, Math.PI * 2);
                ctx.fill();

                // Counter-rotating bioluminescent cyan-teal & warm-gold perimeter nodes
                for (let n = 0; n < 5; n++) {
                    const ang = alien.rimPhase + (n * Math.PI * 2) / 5;
                    const front = Math.sin(ang);
                    if (front < -0.15) continue;
                    const nx = Math.cos(ang) * 6.4 * s;
                    const ny = front * 1.15 * s;
                    const nodeAlpha = 0.45 + 0.55 * Math.max(0, front);
                    ctx.fillStyle =
                        n % 2 === 0
                            ? `rgba(136, 226, 210, ${nodeAlpha})`
                            : `rgba(218, 194, 146, ${nodeAlpha})`;
                    ctx.beginPath();
                    ctx.arc(nx, ny, 0.85 * s, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            }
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

            // Compute live celestial anchors, LEO satellite & Earth <-> Moon mission state
            const nowMs = Date.now();
            const moon = computeMoonAnchor(elapsedSec);
            const comet = computeCometAnchor(elapsedSec);
            const earth = computeEarthAnchor(elapsedSec);

            // Living Atlas bridge: the visited world leaves its corner while a visitor descends or
            // returns. Missions keep flying around the corner anchor and fade meanwhile.
            const glide = getSkyGlide(performance.now());
            const inTransit = glide > 0;
            const starsOnly = sky.command === "atlas";
            const toMoon = inTransit && sky.world === "moon";
            const drawnEarth =
                inTransit && !toMoon ? glideEarth(earth, glide) : earth;
            const drawnMoon = toMoon ? glideMoon(moon, glide) : moon;
            earthLive.x = drawnEarth.x;
            earthLive.y = drawnEarth.y;
            earthLive.discR = drawnEarth.discR;
            earthLive.centerLon = wrapLon(
                CANVAS_CENTER_LON_OFFSET - (earth.rotAngle * 180) / Math.PI,
            );
            earthLive.ready = true;
            moonLive.x = drawnMoon.x;
            moonLive.y = drawnMoon.y;
            moonLive.discR = drawnMoon.discR;
            moonLive.ready = true;
            publishEarthFrame();

            updateEarthSurface(nowMs, earth, lastEarthShadeMs === 0);
            const leoSat = computeLeoSatellite(elapsedSec, earth);
            const { scene, number, site } = readMission(
                elapsedSec,
                moon,
                comet,
                earth,
            );
            const alien = computeAlienEncounter(
                elapsedSec,
                moon,
                earth,
                comet,
            );

            publishMission(scene, number, site, inTransit);
            const telemetrySig = `${number}:${missionLive.stage}:${alien.phase}`;
            if (containerRef.current && telemetrySig !== lastTelemetrySig) {
                lastTelemetrySig = telemetrySig;
                const { dataset } = containerRef.current;
                const story = getStory(number);
                dataset.mission = `${number}: ${story.title}`;
                dataset.missionPhase = story.stages[missionLive.stage].title;
                dataset.launchSpaceport = site;
                dataset.alienEvent = alien.active
                    ? `${alien.phase}:${alien.targetKind}`
                    : "idle";
            }

            const spanW = width + BLEED * 2;
            const spanH = height + BLEED * 2;

            const drawFarTraffic = () => {
                // Hidden behind the Moon or the Earth
                ctx.globalAlpha = 1;
                drawPath(ctx, scene, "behind", false);
                if (leoSat.zDepth < 0) drawLeoSatellite(leoSat, earth);
                drawMissionBehind(ctx, scene);
            };

            const drawNearTraffic = () => {
                ctx.globalAlpha = 1;
                drawPath(ctx, scene, "front", missionView.canvas !== null);
                if (leoSat.zDepth >= 0) drawLeoSatellite(leoSat, earth);
                drawMissionFront(ctx, scene);
                if (missionView.hovering) drawShipLabel(number);
                drawAlienEncounter(alien, earth, elapsedSec);
            };

            // Everything but stars, Moon and Earth dissolves as the descent begins
            const trafficAlpha = 1 - smoothstep(0, 0.3, glide);
            if (inTransit && !starsOnly && trafficAlpha > 0) {
                drawFarTraffic();
                drawDhumketu(dt, elapsedSec, comet);
                if (toMoon) drawEarthAndOceanShips(elapsedSec, earth);
                drawNearTraffic();
                ctx.save();
                ctx.globalCompositeOperation = "destination-out";
                ctx.globalAlpha = 1 - trafficAlpha;
                ctx.fillStyle = "#000";
                ctx.fillRect(0, 0, width, height);
                ctx.restore();
            }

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

            if (inTransit) {
                ctx.globalAlpha = 1;
                if (toMoon && starsOnly) {
                    // From the Moon, a small Earth hangs where the Moon was
                    drawEarthAndOceanShips(elapsedSec, {
                        ...earth,
                        x: moon.x,
                        y: moon.y,
                        discR: moon.discR,
                        scale: (earth.scale * moon.discR) / earth.discR,
                    });
                } else {
                    drawMoon(elapsedSec, drawnMoon);
                }
                if (!starsOnly && !toMoon) {
                    drawEarthAndOceanShips(elapsedSec, drawnEarth);
                }
            } else {
                drawFarTraffic();
                ctx.globalAlpha = 1;
                drawMoon(elapsedSec, moon);
                drawDhumketu(dt, elapsedSec, comet);
                drawEarthAndOceanShips(elapsedSec, earth);
                drawNearTraffic();
            }

            // Occasional distant gliding star / faint cosmic streak
            if (!reducedMotion && !starsOnly) {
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

            // The mission window gets its own camera, at half the frame rate
            frameCount++;
            const closeUp = missionView.canvas ?? missionView.peek;
            if (closeUp && !inTransit && (frameCount & 1 || !dt)) {
                drawCloseUp(closeUp, scene, (scene) => {
                    if (leoSat.zDepth < 0) drawLeoSatellite(leoSat, earth);
                    drawMissionBehind(ctx, scene);
                    ctx.globalAlpha = 1;
                    // Seen from close by, space is black
                    drawMoon(elapsedSec, moon, false);
                    drawDhumketu(0, elapsedSec, comet);
                    drawEarthAndOceanShips(elapsedSec, earth);
                    if (leoSat.zDepth >= 0) drawLeoSatellite(leoSat, earth);
                    drawMissionFront(ctx, scene);
                });
            }

            if (galaxyRef.current) {
                // Farther than any star, so it moves the least
                galaxyRef.current.style.transform = `translate3d(${(smoothPointerX * 3).toFixed(2)}px, ${(smoothPointerY * 2 - Math.min(smoothScrollY * 0.012, 24)).toFixed(2)}px, 0) scale(1.06)`;
            }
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
            if (sky.command === "atlas") {
                // The atlas owns the screen: one still frame of stars and Moon
                renderFrame(0, getSessionElapsedSec());
                return;
            }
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
                if (reducedMotion || sky.command === "atlas") {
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

        const handleMission = (command: MissionCommand) => {
            // The mission window answers this one
            if (command.type === "watch") return;
            if (command.type === "meteor") {
                if (!reducedMotion) glider = spawnGlider(width, height, command);
                return;
            }
            if (command.type !== "redraw") {
                const { number, t } = readClock(getSessionElapsedSec());
                // The next flight of the chosen mission; they fly in turns
                const turns = MISSIONS.length;
                const ahead =
                    command.type === "launch"
                        ? ((command.mission - (number - 1)) % turns + turns) %
                              turns || turns
                        : 0;
                const next =
                    command.type === "launch"
                        ? T.end * ahead
                        : getStory(number).stages[command.stage].at + 0.02;
                if (reducedMotion) {
                    stillMission += ahead;
                    // A still picture says more a moment after the stage begins
                    stillTime = command.type === "launch" ? 5 : next + 2;
                } else {
                    if (command.type === "launch" && missionOverride !== null) {
                        missionOverride += ahead;
                    }
                    missionOffsetSec += next - t;
                    try {
                        window.sessionStorage.setItem(
                            MISSION_OFFSET_KEY,
                            missionOffsetSec.toFixed(2),
                        );
                    } catch {
                        // Private browsing: the story simply restarts on refresh
                    }
                }
            }
            if (rafId === null && sky.command !== "atlas") {
                renderFrame(0, getSessionElapsedSec());
            }
        };

        /** A picture arrived while nothing is moving: draw it now. */
        const drawStill = () => {
            if (rafId === null && !stopped) {
                renderFrame(0, getSessionElapsedSec());
            }
        };

        const handleSkyCommand = () => {
            if (sky.command === "return") {
                updateMoonPhase(Date.now(), true);
            }
            if (sky.command === "atlas" || reducedMotion) stopLoop();
            startLoop();
        };

        configureCanvas(true);
        startLoop();
        const unsubscribeSky = subscribeSky(handleSkyCommand);
        const unsubscribeMission = subscribeMissionCommands(handleMission);

        window.addEventListener("resize", handleResize, { passive: true });
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("pointermove", handlePointerMove, {
            passive: true,
        });
        document.addEventListener("pointerleave", handlePointerLeave);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        motionQuery.addEventListener("change", handleMotionChange);

        return () => {
            stopped = true;
            stopLoop();
            unsubscribeSky();
            unsubscribeMission();
            missionLive.ready = false;
            earthLive.ready = false;
            moonLive.ready = false;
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
            {/* The Milky Way, painted once, and slow clouds of colour */}
            <canvas
                ref={galaxyRef}
                className="galaxy-milkyway absolute inset-0 block h-full w-full"
            />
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
