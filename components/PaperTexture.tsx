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

interface MissionTrailPoint {
    x: number;
    y: number;
    z: number;
    valid: boolean;
}

interface ThrusterSpark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    age: number;
    life: number;
    size: number;
    kind: "plume" | "rcs" | "sample";
    active: boolean;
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

interface CometAnchor {
    x: number;
    y: number;
    scale: number;
    isCompact: boolean;
}

type MissionPhaseName =
    | "TLI_BURN"
    | "COAST"
    | "DIRECT_APPROACH"
    | "DIRECT_DESCENT"
    | "DIRECT_LIFTOFF"
    | "LOI_BURN"
    | "LUNAR_ORBIT"
    | "LEM_DESCENT"
    | "LUNAR_SURFACE"
    | "LEM_ASCENT"
    | "GATEWAY_DOCK"
    | "SLINGSHOT_BURN"
    | "COMET_INTERCEPT"
    | "EARTH_RETURN"
    | "STANDBY";

type CraftVariant = "apollo" | "capsule" | "probe";

interface CraftRenderState {
    visible: boolean;
    x: number;
    y: number;
    angle: number; // Heading orientation of nose (rad)
    zDepth: number; // < 0 behind Moon, >= 0 in front of Moon
    alpha: number;
    burnStrength: number; // 0..1 main SPS engine burn intensity
    rcsPulse: number; // 0..1 tiny cold-gas attitude thruster puffs
    samplePulse: number; // 0..1 Dhumketu dust-sampling scanner glint
    dockPulse: number; // 0..1 Gateway docking pulse
    landingGear: number; // 0..1 deployed lander struts during direct Moon landing
    surfaceBeacon: number; // 0..1 subtle sunlit surface glint while landed on Moon
    surfaceDust: number; // 0..1 lunar regolith dust plume kicked up near surface
    dustSiteAngle: number; // Azimuth on Moon disc where surface dust/shadow appears
    reentryGlow: number; // 0..1 subtle atmospheric reentry shimmer near Earth horizon
    variant: CraftVariant;
    eraName: string;
    missionInEra: number; // 1..5
    missionNumber: number; // 1..∞
    phaseName: MissionPhaseName;
    lemVisible: boolean;
    lemX: number;
    lemY: number;
    lemAngle: number;
    lemBurn: number;
    lemSurfaceGlow: number;
    gatewayVisible: boolean;
    gatewayX: number;
    gatewayY: number;
    gatewayAngle: number;
    gatewayZ: number;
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

// Apollo / Gateway / Dhumketu 3-Era x 5-Mission Space Exploration Story
const MISSION_DURATION_SEC = 48;
const MISSIONS_PER_ERA = 5;
const TOTAL_STORY_ERAS = 3;
const ERA_NAMES: readonly string[] = [
    "Apollo Lunar Program",
    "Lunar Gateway Resupply",
    "Artemis Lunar & Dhumketu Finale",
];
const TRAIL_CAPACITY = 30;
const SPARK_POOL_SIZE = 24;
const MOON_ORBIT_TILT = -0.24;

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

function clamp01(v: number): number {
    return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerpAngle(a: number, b: number, t: number): number {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
}

function evalCubicBezier(
    p0x: number,
    p0y: number,
    p1x: number,
    p1y: number,
    p2x: number,
    p2y: number,
    p3x: number,
    p3y: number,
    u: number,
): { x: number; y: number; vx: number; vy: number } {
    const t = clamp01(u);
    const inv = 1 - t;
    const inv2 = inv * inv;
    const t2 = t * t;

    const x =
        inv2 * inv * p0x +
        3 * inv2 * t * p1x +
        3 * inv * t2 * p2x +
        t2 * t * p3x;
    const y =
        inv2 * inv * p0y +
        3 * inv2 * t * p1y +
        3 * inv * t2 * p2y +
        t2 * t * p3y;

    const vx =
        3 * inv2 * (p1x - p0x) +
        6 * inv * t * (p2x - p1x) +
        3 * t2 * (p3x - p2x);
    const vy =
        3 * inv2 * (p1y - p0y) +
        6 * inv * t * (p2y - p1y) +
        3 * t2 * (p3y - p2y);

    return { x, y, vx, vy };
}

interface MissionFlightProfile {
    launchXFrac: number;
    launchYFrac: number;
    returnXFrac: number;
    returnYFrac: number;
    outboundLoft: number; // Shifts TLI Bezier bow up/down for distinct arcs
    returnLoft: number; // Shifts return Bezier bow up/down for distinct arcs
    orbitDir: -1 | 1; // -1 = counter-clockwise, +1 = clockwise
    orbitTilt: number; // Inclination angle (rad)
    rxMult: number;
    ryMult: number;
    entryPhi: number;
    returnExitPhi: number;
    slingshotExitPhi: number;
    landingSiteAngle: number; // Azimuth on Moon disc where touchdown occurs
    cometPassAbove: boolean; // Era III: alternate passing over vs under Dhumketu
}

/**
 * Deterministic per-mission orbital profile so every mission launches from a
 * distinct horizon corridor, arcs along a fresh gravitational trajectory,
 * orbits with varied direction/inclination, lands on a new lunar site, and
 * returns along a different path — while staying identical across refreshes.
 */
function getMissionFlightProfile(
    missionNumber: number,
    eraIdx: number,
): MissionFlightProfile {
    const rand = createSeededRandom(GALAXY_SEED ^ (missionNumber * 2654435761));

    // Curated deep-space horizon corridors (bottom-right, lower-center, far-right, southern arc)
    const corridors: readonly [number, number][] = [
        [0.95, 0.94], // Classic bottom-right Earth horizon
        [0.99, 0.64], // Mid-right equatorial launch corridor
        [0.72, 0.99], // Lower-center-right southern corridor
        [0.98, 0.8], // Lower-right ascending corridor
        [0.42, 0.99], // Southern deep-sky corridor
        [0.99, 0.48], // High-right orbital transfer corridor
    ];

    // Mission 1 always opens with the iconic bottom-right launch -> distinct lower-center return
    const launchIdx =
        missionNumber === 1 ? 0 : (missionNumber * 2 + Math.floor(rand() * 2)) % corridors.length;
    let returnIdx =
        (launchIdx + 1 + Math.floor(rand() * (corridors.length - 2))) %
        corridors.length;
    if (returnIdx === launchIdx) {
        returnIdx = (launchIdx + 2) % corridors.length;
    }

    const [launchXFrac, launchYFrac] = corridors[launchIdx];
    const [returnXFrac, returnYFrac] = corridors[returnIdx];

    // Alternate orbit direction (CCW vs CW) across missions (Mission 1 = CCW)
    const orbitDir: -1 | 1 =
        missionNumber === 1 ? -1 : missionNumber % 2 === 1 ? -1 : 1;

    const orbitTilt =
        missionNumber === 1 ? -0.24 : -0.44 + rand() * 0.84;

    const rxMult =
        eraIdx === 2 ? 1.44 + rand() * 0.14 : 1.54 + rand() * 0.24;
    const ryMult =
        eraIdx === 2 ? 1.06 + rand() * 0.12 : 1.12 + rand() * 0.18;

    // Tangent-matched entry & exit anomalies for smooth C1 transitions in both CCW & CW orbits
    const entryPhi =
        orbitDir === -1
            ? -0.46 + (rand() - 0.5) * 0.34
            : Math.PI * 0.66 + (rand() - 0.5) * 0.28;
    const returnExitPhi =
        orbitDir === -1
            ? -Math.PI * 1.34 + (rand() - 0.5) * 0.26
            : Math.PI * 1.84 + (rand() - 0.5) * 0.24;
    const slingshotExitPhi =
        orbitDir === -1
            ? -Math.PI * 1.48 + (rand() - 0.5) * 0.18
            : Math.PI * 1.52 + (rand() - 0.5) * 0.18;

    // 5 iconic distinct lunar landing sites around the Moon's rim
    const landingSites = [0.46, 0.88, 0.16, 1.24, -0.18] as const;
    const landingSiteAngle =
        landingSites[(missionNumber - 1) % landingSites.length] +
        (rand() - 0.5) * 0.14;

    return {
        launchXFrac,
        launchYFrac,
        returnXFrac,
        returnYFrac,
        outboundLoft: (rand() - 0.5) * 0.32,
        returnLoft: (rand() - 0.5) * 0.32,
        orbitDir,
        orbitTilt,
        rxMult,
        ryMult,
        entryPhi,
        returnExitPhi,
        slingshotExitPhi,
        landingSiteAngle,
        cometPassAbove: missionNumber % 2 === 1,
    };
}

/**
 * Evaluates a point and unit tangent on the Moon's inclined elliptical orbit
 * (supports both CCW `orbitDir = -1` and CW `orbitDir = +1` with 2.5D far-side depth).
 */
function evalLunarOrbit(
    moon: MoonAnchor,
    phi: number,
    rxMult: number,
    ryMult: number,
    tilt = MOON_ORBIT_TILT,
    orbitDir: -1 | 1 = -1,
): { x: number; y: number; tx: number; ty: number; zDepth: number } {
    const rx = moon.discR * rxMult;
    const ry = moon.discR * ryMult;
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    const lx = rx * c;
    const ly = ry * s;
    const x = moon.x + lx * cosT - ly * sinT;
    const y = moon.y + lx * sinT + ly * cosT;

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

/**
 * Gravitational speed modulation: slows slightly at apoapsis / mid-transfer and
 * visibly accelerates near lunar periapsis for authentic Keplerian gravity feel.
 */
function gravityTransferEase(u: number): number {
    const t = clamp01(u);
    // Smooth S-curve with gentle late acceleration as Moon's gravity pulls craft in
    return t + 0.14 * Math.sin(t * Math.PI * 2) / (Math.PI * 2) - 0.08 * t * (1 - t);
}

function gravitySlingshotEase(u: number): number {
    const t = clamp01(u);
    // Fast initial slingshot departure out of lunar periapsis, easing into deep coast
    return 1 - Math.pow(1 - t, 1.38);
}

function createTrailBuffer(): MissionTrailPoint[] {
    const buf: MissionTrailPoint[] = [];
    for (let i = 0; i < TRAIL_CAPACITY; i++) {
        buf.push({ x: 0, y: 0, z: 1, valid: false });
    }
    return buf;
}

function createSparkPool(): ThrusterSpark[] {
    const pool: ThrusterSpark[] = [];
    for (let i = 0; i < SPARK_POOL_SIZE; i++) {
        pool.push({
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            age: 0,
            life: 0.4,
            size: 1,
            kind: "plume",
            active: false,
        });
    }
    return pool;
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
            const gRad = 18 * closingStrength;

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
            const arm = 13 * closingStrength;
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
        const trailBuf = createTrailBuffer();
        const sparkPool = createSparkPool();
        let trailHead = 0;
        let trailSampleAccum = 0;
        let lastMissionKey = -1;
        let lastTelemetrySig = "";
        let sparkCursor = 0;
        let sparkEmitAccum = 0;
        let stars: Star[] = [];

        // Persist landing anchor in sessionStorage so a fresh tab starts on Day 1,
        // while browser reloads/refreshes NEVER reset the Moon, orbit, missions, or starfield.
        const cycleStartMs = getOrInitCycleStartMs();
        const getSessionElapsedSec = () =>
            Math.max(0, (Date.now() - cycleStartMs) * 0.001);
        const moonDayOverride = parseMoonDayOverride();
        const moonPreviewMode = parseMoonPreviewMode();
        const missionOverride = parseMissionOverride();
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

        const computeMoonAnchor = (elapsedSec: number): MoonAnchor => {
            const isCompact = width < 768;
            const moonScale = isCompact
                ? Math.max(0.38, Math.min(0.54, width / 960))
                : Math.max(0.76, Math.min(1.06, width / 1440));

            // Keep Moon gracefully clear of the fixed top-left Back pill on mobile
            const baseX = isCompact ? width * 0.14 : width * 0.135;
            const baseY = isCompact
                ? Math.max(134, height * 0.175)
                : height * 0.21;

            // Smooth continuous circular celestial orbit (~45s per revolution)
            const orbitRadius = isCompact ? 8 : 16;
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
                discR: 54 * moonScale,
                scale: moonScale,
                orbitAngle,
                isCompact,
                bloodDepth,
                illumination: currentLunar.illumination,
            };
        };

        const computeCometAnchor = (elapsedSec: number): CometAnchor => {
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

        const drawMoon = (elapsedSec: number, moon: MoonAnchor) => {
            const {
                x: moonX,
                y: moonY,
                discR,
                scale: moonScale,
                orbitAngle,
                isCompact,
                bloodDepth,
            } = moon;
            const spriteDrawSize = 260 * moonScale;

            const breathe = reducedMotion
                ? 1
                : 0.96 + Math.sin(elapsedSec * 0.35) * 0.04;
            const alpha = (isCompact ? 0.68 : 0.96) * breathe;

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

        const clearMissionTrail = () => {
            for (let i = 0; i < TRAIL_CAPACITY; i++) {
                trailBuf[i].valid = false;
            }
            trailHead = 0;
            trailSampleAccum = 0;
        };

        const emitSpark = (
            x: number,
            y: number,
            vx: number,
            vy: number,
            life: number,
            size: number,
            kind: "plume" | "rcs" | "sample",
        ) => {
            const slot = sparkPool[sparkCursor];
            sparkCursor = (sparkCursor + 1) % SPARK_POOL_SIZE;
            slot.x = x;
            slot.y = y;
            slot.vx = vx;
            slot.vy = vy;
            slot.age = 0;
            slot.life = life;
            slot.size = size;
            slot.kind = kind;
            slot.active = true;
        };

        /**
         * Evaluates the live 3-Era x 5-Mission Space Exploration Story:
         * - Era I (Missions 1-5): Apollo Lunar Program (Free-Return -> Orbit -> Apollo-11 LEM Touchdown & Rendezvous)
         * - Era II (Missions 6-10): Lunar Gateway Micro-Station & Resupply Docking + Gravity Return
         * - Era III (Missions 11-15): Powered Lunar Gravity Slingshot -> Dhumketu Comet Intercept & Sample Return
         */
        const computeMissionState = (
            elapsedSec: number,
            moon: MoonAnchor,
            comet: CometAnchor,
        ): CraftRenderState => {
            const totalCycleMissions = MISSIONS_PER_ERA * TOTAL_STORY_ERAS;
            const rawMissionIdx =
                missionOverride !== null
                    ? missionOverride - 1
                    : Math.floor(elapsedSec / MISSION_DURATION_SEC);
            const missionNumber = rawMissionIdx + 1;
            const cycleSlot =
                ((rawMissionIdx % totalCycleMissions) + totalCycleMissions) %
                totalCycleMissions;
            const eraIdx = Math.floor(cycleSlot / MISSIONS_PER_ERA); // 0, 1, 2
            const missionInEra = (cycleSlot % MISSIONS_PER_ERA) + 1; // 1..5
            const eraName = ERA_NAMES[eraIdx];

            const u = reducedMotion
                ? 0.46
                : (elapsedSec % MISSION_DURATION_SEC) / MISSION_DURATION_SEC;

            // Persistent Lunar Gateway Micro-Station unlocked after Era I completes (Missions 6..15)
            const gatewayVisible = eraIdx >= 1;
            const gatewayPhi = -elapsedSec * 0.24;
            const gwPos = evalLunarOrbit(moon, gatewayPhi, 1.9, 1.32);

            // Base result container
            const state: CraftRenderState = {
                visible: true,
                x: moon.x,
                y: moon.y,
                angle: 0,
                zDepth: 1,
                alpha: 1,
                burnStrength: 0,
                rcsPulse: 0,
                samplePulse: 0,
                dockPulse: 0,
                landingGear: 0,
                surfaceBeacon: 0,
                surfaceDust: 0,
                dustSiteAngle: 0,
                reentryGlow: 0,
                variant:
                    eraIdx === 1
                        ? "capsule"
                        : eraIdx === 2 && missionInEra === 5
                          ? "probe"
                          : "apollo",
                eraName,
                missionInEra,
                missionNumber,
                phaseName: "COAST",
                lemVisible: false,
                lemX: moon.x,
                lemY: moon.y,
                lemAngle: 0,
                lemBurn: 0,
                lemSurfaceGlow: 0,
                gatewayVisible,
                gatewayX: gwPos.x,
                gatewayY: gwPos.y,
                gatewayAngle: Math.atan2(gwPos.ty, gwPos.tx),
                gatewayZ: gwPos.zDepth,
            };

            if (reducedMotion) {
                const rest = evalLunarOrbit(moon, -Math.PI * 1.38, 1.62, 1.18);
                state.x = rest.x;
                state.y = rest.y;
                state.angle = Math.atan2(rest.ty, rest.tx);
                state.zDepth = 1;
                state.phaseName = "LUNAR_ORBIT";
                return state;
            }

            // Quiet cosmic breath between mission completions
            if (u >= 0.96) {
                state.visible = false;
                state.phaseName = "STANDBY";
                return state;
            }

            // Unique deterministic trajectory profile for this mission (never the same path twice!)
            const profile = getMissionFlightProfile(missionNumber, eraIdx);
            const craftScale = moon.isCompact ? 0.66 : 1.0;
            const lemScale = moon.isCompact ? 0.65 : 0.95;
            // Exact radial offsets so deployed landing footpads kiss the Moon rim cleanly
            const craftTouchdownR = moon.discR + 7.6 * craftScale;
            const lemTouchdownR = moon.discR + 2.8 * lemScale;

            const launchX = width * profile.launchXFrac;
            const launchY = height * profile.launchYFrac;
            const returnX = width * profile.returnXFrac;
            const returnY = height * profile.returnYFrac;

            const outSpan = Math.hypot(launchX - moon.x, launchY - moon.y);
            const retSpan = Math.hypot(returnX - moon.x, returnY - moon.y);
            const outHandle = Math.min(outSpan * 0.28, moon.discR * 3.8);
            const retHandle = Math.min(retSpan * 0.28, moon.discR * 3.8);

            const {
                entryPhi,
                returnExitPhi,
                slingshotExitPhi,
                rxMult,
                ryMult,
                orbitTilt,
                orbitDir,
                landingSiteAngle,
            } = profile;

            const pEntry = evalLunarOrbit(
                moon,
                entryPhi,
                rxMult,
                ryMult,
                orbitTilt,
                orbitDir,
            );
            const pReturnExit = evalLunarOrbit(
                moon,
                returnExitPhi,
                rxMult,
                ryMult,
                orbitTilt,
                orbitDir,
            );

            // Distinct curved TLI transfer control points
            const tliCp1X =
                launchX -
                (launchX - moon.x) * (0.34 + profile.outboundLoft * 0.25);
            const tliCp1Y =
                launchY -
                (launchY - moon.y) * (0.56 - profile.outboundLoft * 0.55) +
                profile.outboundLoft * height * 0.22;
            const tliCp2X = pEntry.x - pEntry.tx * outHandle;
            const tliCp2Y = pEntry.y - pEntry.ty * outHandle;

            // Distinct curved return corridor control points
            const retCp1X = pReturnExit.x + pReturnExit.tx * retHandle;
            const retCp1Y = pReturnExit.y + pReturnExit.ty * retHandle;
            const retCp2X =
                returnX -
                (returnX - moon.x) * (0.26 - profile.returnLoft * 0.22);
            const retCp2Y =
                returnY -
                (returnY - moon.y) * (0.42 + profile.returnLoft * 0.5) -
                profile.returnLoft * height * 0.2;

            // Reusable Direct-to-Moon Express Landing sequence (zero orbit:
            // Earth -> direct intercept -> tail-down retro-burn -> touchdown with
            // lunar regolith dust -> surface beacon rest -> vertical liftoff -> distinct return!)
            const runDirectExpressLanding = (): CraftRenderState => {
                // Choose an Earth-facing landing site on the Moon's right/lower rim
                const directSiteAngle =
                    -0.38 + (((missionNumber * 37) % 100) / 100) * 1.18;
                const dLandX =
                    moon.x + Math.cos(directSiteAngle) * craftTouchdownR;
                const dLandY =
                    moon.y + Math.sin(directSiteAngle) * craftTouchdownR;
                const dRadialOut = directSiteAngle;
                const hoverDist = moon.discR * 0.76;
                const hoverX = dLandX + Math.cos(dRadialOut) * hoverDist;
                const hoverY = dLandY + Math.sin(dRadialOut) * hoverDist;

                if (u < 0.34) {
                    const localU = u / 0.34;
                    const eased = gravityTransferEase(localU);
                    const dCp1X =
                        launchX -
                        (launchX - hoverX) * (0.36 + profile.outboundLoft * 0.2);
                    const dCp1Y =
                        launchY -
                        (launchY - hoverY) * (0.52 - profile.outboundLoft * 0.45);
                    const dCp2X =
                        hoverX + Math.cos(dRadialOut) * moon.discR * 1.65;
                    const dCp2Y =
                        hoverY +
                        Math.sin(dRadialOut) * moon.discR * 1.65 +
                        profile.outboundLoft * height * 0.14;

                    const pt = evalCubicBezier(
                        launchX,
                        launchY,
                        dCp1X,
                        dCp1Y,
                        dCp2X,
                        dCp2Y,
                        hoverX,
                        hoverY,
                        eased,
                    );
                    const prograde = Math.atan2(pt.vy, pt.vx);
                    state.x = pt.x;
                    state.y = pt.y;
                    state.zDepth = 1;
                    state.alpha = smoothstep(0.0, 0.08, localU);

                    if (localU < 0.26) {
                        state.angle = prograde;
                        state.burnStrength =
                            Math.sin((localU / 0.26) * Math.PI) * 0.95;
                        state.phaseName = "TLI_BURN";
                    } else if (localU < 0.74) {
                        state.angle = prograde;
                        state.phaseName = "DIRECT_APPROACH";
                    } else {
                        const flipT = smoothstep(0.74, 1.0, localU);
                        state.angle = lerpAngle(prograde, dRadialOut, flipT);
                        state.rcsPulse = Math.sin(flipT * Math.PI);
                        state.phaseName = "DIRECT_APPROACH";
                    }
                    return state;
                }

                if (u < 0.48) {
                    // Powered direct retro-descent ("suicide burn") with lunar regolith dust kick-up
                    const dT = smoothstep(0.34, 0.48, u);
                    const brakeEase = 1 - Math.pow(1 - dT, 2.15);
                    state.x = hoverX + (dLandX - hoverX) * brakeEase;
                    state.y = hoverY + (dLandY - hoverY) * brakeEase;
                    state.angle = dRadialOut;
                    state.zDepth = 1;
                    state.burnStrength =
                        (1 - smoothstep(0.86, 1.0, dT)) *
                        (0.45 + 0.55 * Math.sin(dT * Math.PI));
                    state.landingGear = smoothstep(0.36, 0.85, dT);
                    // Engine exhaust kicks up fine silver lunar dust in final 45% of descent
                    state.surfaceDust =
                        smoothstep(0.5, 0.92, dT) *
                        (1 - smoothstep(0.92, 1.0, dT) * 0.7);
                    state.dustSiteAngle = directSiteAngle;
                    state.phaseName = "DIRECT_DESCENT";
                    return state;
                }

                if (u < 0.6) {
                    // Calm touchdown pause on the Moon with warm surface beacon glint
                    const sT = (u - 0.48) / 0.12;
                    state.x = dLandX;
                    state.y = dLandY;
                    state.angle = dRadialOut;
                    state.zDepth = 1;
                    state.burnStrength = 0;
                    state.landingGear = 1;
                    state.surfaceBeacon = Math.sin(sT * Math.PI);
                    state.dustSiteAngle = directSiteAngle;
                    state.phaseName = "LUNAR_SURFACE";
                    return state;
                }

                // Direct vertical ascent off the Moon -> pitch onto a DIFFERENT return path!
                const localU = (u - 0.6) / 0.36;
                const eased = 1 - Math.pow(1 - clamp01(localU), 1.32);
                const liftCp1X =
                    dLandX + Math.cos(dRadialOut) * moon.discR * 2.15;
                const liftCp1Y =
                    dLandY + Math.sin(dRadialOut) * moon.discR * 2.15;
                const liftCp2X =
                    returnX -
                    (returnX - dLandX) * (0.3 - profile.returnLoft * 0.25);
                const liftCp2Y =
                    returnY -
                    (returnY - dLandY) * (0.45 + profile.returnLoft * 0.45);

                const pt = evalCubicBezier(
                    dLandX,
                    dLandY,
                    liftCp1X,
                    liftCp1Y,
                    liftCp2X,
                    liftCp2Y,
                    returnX,
                    returnY,
                    eased,
                );
                state.x = pt.x;
                state.y = pt.y;
                state.zDepth = 1;
                state.angle = lerpAngle(
                    dRadialOut,
                    Math.atan2(pt.vy, pt.vx),
                    smoothstep(0.06, 0.36, localU),
                );
                state.landingGear = 1 - smoothstep(0.02, 0.14, localU);
                state.alpha = 1 - smoothstep(0.82, 1.0, localU);
                state.reentryGlow =
                    localU > 0.72
                        ? Math.sin(((localU - 0.72) / 0.28) * Math.PI)
                        : 0;
                if (localU < 0.28) {
                    state.burnStrength =
                        0.48 + 0.52 * Math.sin((localU / 0.28) * Math.PI);
                    // Initial liftoff dust cloud sweeping off lunar crust
                    state.surfaceDust =
                        localU < 0.1 ? (1 - localU / 0.1) * 0.95 : 0;
                    state.dustSiteAngle = directSiteAngle;
                    state.phaseName = "DIRECT_LIFTOFF";
                } else {
                    state.phaseName = "EARTH_RETURN";
                }
                return state;
            };

            // =================================================================
            // ERA I (Missions 1..5): APOLLO LUNAR PROGRAM
            // - Missions 1 & 4: Direct Express Moon Landings (zero orbit!)
            // - Mission 2: Gravity Orbit -> Zero-Clip Powered Touchdown -> Return
            // - Missions 3 & 5: Full Apollo CSM Orbit + Gold-Foil LEM Touchdown
            // =================================================================
            if (eraIdx === 0) {
                if (missionInEra === 1 || missionInEra === 4) {
                    return runDirectExpressLanding();
                }

                const isDirectLanding = missionInEra === 2;

                if (u < 0.26) {
                    const localU = u / 0.26;
                    const eased = gravityTransferEase(localU);
                    const pt = evalCubicBezier(
                        launchX,
                        launchY,
                        tliCp1X,
                        tliCp1Y,
                        tliCp2X,
                        tliCp2Y,
                        pEntry.x,
                        pEntry.y,
                        eased,
                    );
                    const prograde = Math.atan2(pt.vy, pt.vx);
                    state.x = pt.x;
                    state.y = pt.y;
                    state.zDepth = 1;
                    state.alpha = smoothstep(0.0, 0.08, localU);

                    if (localU < 0.3) {
                        state.angle = prograde;
                        state.burnStrength =
                            Math.sin((localU / 0.3) * Math.PI) * 0.95;
                        state.phaseName = "TLI_BURN";
                    } else if (localU < 0.76) {
                        state.angle = prograde;
                        state.phaseName = "COAST";
                    } else if (localU < 0.88) {
                        const flipT = smoothstep(0.76, 0.88, localU);
                        state.angle = prograde + Math.PI * flipT;
                        state.rcsPulse = Math.sin(flipT * Math.PI);
                        state.phaseName = "COAST";
                    } else {
                        const loiT = (localU - 0.88) / 0.12;
                        state.angle = prograde + Math.PI;
                        state.burnStrength = Math.sin(loiT * Math.PI) * 0.72;
                        state.phaseName = "LOI_BURN";
                    }
                    return state;
                }

                if (isDirectLanding && u < 0.74) {
                    // Mission 2: Smooth far-side lunar orbit -> zero-clip descent directly below orbital point!
                    const approachPhi = entryPhi + orbitDir * Math.PI * 1.15;
                    const pApproach = evalLunarOrbit(
                        moon,
                        approachPhi,
                        rxMult,
                        ryMult,
                        orbitTilt,
                        orbitDir,
                    );
                    // Derive exact surface touchdown point directly below the downstream orbital arc (never crosses Moon!)
                    const m2SiteAngle = Math.atan2(
                        pApproach.y - moon.y,
                        pApproach.x - moon.x,
                    ) + orbitDir * 0.24;
                    const m2LandX =
                        moon.x + Math.cos(m2SiteAngle) * craftTouchdownR;
                    const m2LandY =
                        moon.y + Math.sin(m2SiteAngle) * craftTouchdownR;
                    const m2RadialOut = m2SiteAngle;

                    if (u < 0.42) {
                        const localU = (u - 0.26) / 0.16;
                        const phi =
                            entryPhi +
                            (approachPhi - entryPhi) *
                                (localU + 0.04 * Math.sin(localU * Math.PI));
                        const orb = evalLunarOrbit(
                            moon,
                            phi,
                            rxMult,
                            ryMult,
                            orbitTilt,
                            orbitDir,
                        );
                        const prograde = Math.atan2(orb.ty, orb.tx);
                        const flipBack = smoothstep(0.0, 0.22, localU);
                        state.x = orb.x;
                        state.y = orb.y;
                        state.zDepth = orb.zDepth;
                        state.angle = prograde + Math.PI * (1 - flipBack);
                        state.rcsPulse =
                            flipBack > 0.05 && flipBack < 0.95
                                ? Math.sin(flipBack * Math.PI) * 0.65
                                : 0;
                        state.phaseName = "LUNAR_ORBIT";
                        return state;
                    }

                    if (u < 0.53) {
                        // Zero-clip curved braking descent directly down to m2LandX/m2LandY
                        const dT = smoothstep(0.42, 0.53, u);
                        const brakeEase = 1 - Math.pow(1 - dT, 1.85);
                        const descCp1X =
                            pApproach.x + pApproach.tx * moon.discR * 0.32;
                        const descCp1Y =
                            pApproach.y + pApproach.ty * moon.discR * 0.32;
                        const hoverX =
                            m2LandX + Math.cos(m2RadialOut) * moon.discR * 0.35;
                        const hoverY =
                            m2LandY + Math.sin(m2RadialOut) * moon.discR * 0.35;
                        const pt = evalCubicBezier(
                            pApproach.x,
                            pApproach.y,
                            descCp1X,
                            descCp1Y,
                            hoverX,
                            hoverY,
                            m2LandX,
                            m2LandY,
                            brakeEase,
                        );
                        state.x = pt.x;
                        state.y = pt.y;
                        state.zDepth = 1;
                        const startAng = Math.atan2(pApproach.ty, pApproach.tx);
                        state.angle = lerpAngle(
                            startAng,
                            m2RadialOut,
                            smoothstep(0.0, 0.62, dT),
                        );
                        state.burnStrength =
                            (1 - smoothstep(0.86, 1.0, dT)) *
                            (0.4 + 0.6 * Math.sin(dT * Math.PI));
                        state.landingGear = smoothstep(0.4, 0.88, dT);
                        state.surfaceDust =
                            smoothstep(0.55, 0.94, dT) *
                            (1 - smoothstep(0.94, 1.0, dT) * 0.7);
                        state.dustSiteAngle = m2SiteAngle;
                        state.rcsPulse =
                            dT < 0.25 ? Math.sin((dT / 0.25) * Math.PI) * 0.6 : 0;
                        state.phaseName = "LEM_DESCENT";
                        return state;
                    }

                    if (u < 0.63) {
                        const sT = (u - 0.53) / 0.1;
                        state.x = m2LandX;
                        state.y = m2LandY;
                        state.angle = m2RadialOut;
                        state.zDepth = 1;
                        state.burnStrength = 0;
                        state.landingGear = 1;
                        state.surfaceBeacon = Math.sin(sT * Math.PI);
                        state.dustSiteAngle = m2SiteAngle;
                        state.phaseName = "LUNAR_SURFACE";
                        return state;
                    }

                    // Liftoff smoothly upward from m2LandX/m2LandY into lunar gravity slingshot!
                    const aT = smoothstep(0.63, 0.74, u);
                    const liftCp1X =
                        m2LandX + Math.cos(m2RadialOut) * moon.discR * 0.75;
                    const liftCp1Y =
                        m2LandY + Math.sin(m2RadialOut) * moon.discR * 0.75;
                    const liftCp2X =
                        pReturnExit.x - pReturnExit.tx * moon.discR * 0.65;
                    const liftCp2Y =
                        pReturnExit.y - pReturnExit.ty * moon.discR * 0.65;
                    const pt = evalCubicBezier(
                        m2LandX,
                        m2LandY,
                        liftCp1X,
                        liftCp1Y,
                        liftCp2X,
                        liftCp2Y,
                        pReturnExit.x,
                        pReturnExit.y,
                        aT,
                    );
                    state.x = pt.x;
                    state.y = pt.y;
                    state.zDepth = 1;
                    state.angle = lerpAngle(
                        m2RadialOut,
                        Math.atan2(pt.vy, pt.vx),
                        smoothstep(0.14, 0.82, aT),
                    );
                    state.burnStrength = 0.55 + 0.45 * Math.sin(aT * Math.PI);
                    state.landingGear = 1 - smoothstep(0.04, 0.3, aT);
                    state.surfaceDust =
                        aT < 0.22 ? (1 - aT / 0.22) * 0.9 : 0;
                    state.dustSiteAngle = m2SiteAngle;
                    state.phaseName =
                        aT > 0.75 ? "SLINGSHOT_BURN" : "LEM_ASCENT";
                    return state;
                }

                if (!isDirectLanding && u < 0.74) {
                    // Missions 3 & 5: Orbiting CSM + curved zero-clip gold-foil LEM descent/ascent!
                    const localU = (u - 0.26) / 0.48;
                    const totalSweep =
                        returnExitPhi - entryPhi + orbitDir * Math.PI * 2;
                    const keplerU =
                        localU + 0.035 * Math.sin(localU * Math.PI * 2);
                    const phi = entryPhi + totalSweep * keplerU;
                    const orb = evalLunarOrbit(
                        moon,
                        phi,
                        rxMult,
                        ryMult,
                        orbitTilt,
                        orbitDir,
                    );

                    const prograde = Math.atan2(orb.ty, orb.tx);
                    const flipBack = smoothstep(0.0, 0.1, localU);
                    state.x = orb.x;
                    state.y = orb.y;
                    state.zDepth = orb.zDepth;
                    state.angle = prograde + Math.PI * (1 - flipBack);
                    state.rcsPulse =
                        flipBack > 0.05 && flipBack < 0.95
                            ? Math.sin(flipBack * Math.PI) * 0.7
                            : 0;
                    state.phaseName = "LUNAR_ORBIT";

                    if (localU >= 0.18 && localU <= 0.84) {
                        const sepPhi = entryPhi + totalSweep * 0.18;
                        const dockPhi = entryPhi + totalSweep * 0.84;
                        const pSep = evalLunarOrbit(
                            moon,
                            sepPhi,
                            rxMult,
                            ryMult,
                            orbitTilt,
                            orbitDir,
                        );
                        const pDock = evalLunarOrbit(
                            moon,
                            dockPhi,
                            rxMult,
                            ryMult,
                            orbitTilt,
                            orbitDir,
                        );
                        // Choose sunlit landing site cleanly aligned with the separation/dock arc
                        const lemSiteAngle = landingSiteAngle;
                        const lemLandX =
                            moon.x + Math.cos(lemSiteAngle) * lemTouchdownR;
                        const lemLandY =
                            moon.y + Math.sin(lemSiteAngle) * lemTouchdownR;
                        const lemHoverX =
                            lemLandX +
                            Math.cos(lemSiteAngle) * moon.discR * 0.48;
                        const lemHoverY =
                            lemLandY +
                            Math.sin(lemSiteAngle) * moon.discR * 0.48;

                        state.lemVisible = true;
                        if (localU < 0.4) {
                            const dT = smoothstep(0.18, 0.4, localU);
                            const brakeEase = 1 - Math.pow(1 - dT, 1.75);
                            const pt = evalCubicBezier(
                                pSep.x,
                                pSep.y,
                                pSep.x + pSep.tx * moon.discR * 0.45,
                                pSep.y + pSep.ty * moon.discR * 0.45,
                                lemHoverX,
                                lemHoverY,
                                lemLandX,
                                lemLandY,
                                brakeEase,
                            );
                            state.lemX = pt.x;
                            state.lemY = pt.y;
                            state.lemAngle = lemSiteAngle;
                            state.lemBurn =
                                (1 - smoothstep(0.86, 1.0, dT)) *
                                (0.5 + 0.5 * Math.sin(dT * Math.PI));
                            state.surfaceDust =
                                smoothstep(0.55, 0.94, dT) *
                                (1 - smoothstep(0.94, 1.0, dT) * 0.65);
                            state.dustSiteAngle = lemSiteAngle;
                            state.phaseName = "LEM_DESCENT";
                        } else if (localU < 0.62) {
                            const sT = (localU - 0.4) / 0.22;
                            state.lemX = lemLandX;
                            state.lemY = lemLandY;
                            state.lemAngle = lemSiteAngle;
                            state.lemBurn = 0;
                            state.lemSurfaceGlow = Math.sin(sT * Math.PI);
                            state.dustSiteAngle = lemSiteAngle;
                            state.phaseName = "LUNAR_SURFACE";
                        } else {
                            const aT = smoothstep(0.62, 0.84, localU);
                            const pt = evalCubicBezier(
                                lemLandX,
                                lemLandY,
                                lemHoverX,
                                lemHoverY,
                                pDock.x - pDock.tx * moon.discR * 0.45,
                                pDock.y - pDock.ty * moon.discR * 0.45,
                                pDock.x,
                                pDock.y,
                                aT,
                            );
                            state.lemX = pt.x;
                            state.lemY = pt.y;
                            state.lemAngle = lerpAngle(
                                lemSiteAngle,
                                Math.atan2(pt.vy, pt.vx),
                                smoothstep(0.15, 0.85, aT),
                            );
                            state.lemBurn = Math.sin(aT * Math.PI) * 0.88;
                            state.surfaceDust =
                                aT < 0.22 ? (1 - aT / 0.22) * 0.85 : 0;
                            state.dustSiteAngle = lemSiteAngle;
                            state.phaseName = "LEM_ASCENT";
                        }
                    }

                    if (localU > 0.92) {
                        state.burnStrength = ((localU - 0.92) / 0.08) * 0.92;
                        state.phaseName = "SLINGSHOT_BURN";
                    }
                    return state;
                }

                // Trans-Earth Injection (TEI) Gravity-Slingshot Return on a DIFFERENT path!
                const localU = (u - 0.74) / 0.22;
                const eased = gravitySlingshotEase(localU);
                const pt = evalCubicBezier(
                    pReturnExit.x,
                    pReturnExit.y,
                    retCp1X,
                    retCp1Y,
                    retCp2X,
                    retCp2Y,
                    returnX,
                    returnY,
                    eased,
                );
                state.x = pt.x;
                state.y = pt.y;
                state.angle = Math.atan2(pt.vy, pt.vx);
                state.zDepth = 1;
                state.alpha = 1 - smoothstep(0.8, 1.0, localU);
                state.reentryGlow =
                    localU > 0.74
                        ? Math.sin(((localU - 0.74) / 0.26) * Math.PI)
                        : 0;
                if (localU < 0.22) {
                    state.burnStrength = (1 - localU / 0.22) * 0.95;
                    state.phaseName = "SLINGSHOT_BURN";
                } else {
                    state.phaseName = "EARTH_RETURN";
                }
                return state;
            }

            // =================================================================
            // ERA II (Missions 6..10): LUNAR GATEWAY STATION & SURFACE RESUPPLY
            // - Mission 8 (3/5): Direct Express Surface Outpost Delivery!
            // - Missions 6, 7, 9, 10: True Orbital Phasing -> Gateway Docking -> Return
            // =================================================================
            if (eraIdx === 1) {
                if (missionInEra === 3) {
                    return runDirectExpressLanding();
                }

                // Target the Gateway's live outer lunar orbit directly so rendezvous NEVER clips Moon!
                const gwRendezvousStartPhi = gatewayPhi + 0.95;
                const pGwApproach = evalLunarOrbit(
                    moon,
                    gwRendezvousStartPhi,
                    1.9,
                    1.32,
                );

                if (u < 0.28) {
                    const localU = u / 0.28;
                    const eased = gravityTransferEase(localU);
                    const gCp2X = pGwApproach.x - pGwApproach.tx * outHandle;
                    const gCp2Y = pGwApproach.y - pGwApproach.ty * outHandle;
                    const pt = evalCubicBezier(
                        launchX,
                        launchY,
                        tliCp1X,
                        tliCp1Y,
                        gCp2X,
                        gCp2Y,
                        pGwApproach.x,
                        pGwApproach.y,
                        eased,
                    );
                    state.x = pt.x;
                    state.y = pt.y;
                    state.angle = Math.atan2(pt.vy, pt.vx);
                    state.zDepth = 1;
                    state.alpha = smoothstep(0.0, 0.08, localU);
                    if (localU < 0.28) {
                        state.burnStrength =
                            Math.sin((localU / 0.28) * Math.PI) * 0.9;
                        state.phaseName = "TLI_BURN";
                    } else {
                        state.phaseName = "COAST";
                    }
                    return state;
                }

                if (u < 0.44) {
                    // Smooth orbital phasing directly along Gateway's own outer orbit ring!
                    const localU = smoothstep(0.28, 0.44, u);
                    const phasePhi =
                        gwRendezvousStartPhi +
                        (gatewayPhi - gwRendezvousStartPhi) * localU;
                    const orb = evalLunarOrbit(moon, phasePhi, 1.9, 1.32);
                    const dockOffset = 7.5 * craftScale * localU;
                    state.x = orb.x - orb.tx * dockOffset;
                    state.y = orb.y - orb.ty * dockOffset;
                    state.zDepth = orb.zDepth;
                    state.angle = Math.atan2(orb.ty, orb.tx);
                    state.rcsPulse =
                        localU > 0.72
                            ? Math.sin(((localU - 0.72) / 0.28) * Math.PI)
                            : 0;
                    state.phaseName = "LUNAR_ORBIT";
                    return state;
                }

                if (u < 0.58) {
                    const dockT = (u - 0.44) / 0.14;
                    const dockOffset = 7.5 * craftScale;
                    state.x = gwPos.x - gwPos.tx * dockOffset;
                    state.y = gwPos.y - gwPos.ty * dockOffset;
                    state.angle = Math.atan2(gwPos.ty, gwPos.tx);
                    state.zDepth = gwPos.zDepth;
                    state.dockPulse =
                        dockT < 0.25 ? Math.sin((dockT / 0.25) * Math.PI) : 0;
                    state.phaseName = "GATEWAY_DOCK";
                    return state;
                }

                if (u < 0.72) {
                    // Undock smoothly along the outer lunar orbit down to return exit!
                    const localU = smoothstep(0.58, 0.72, u);
                    const departPhi = gatewayPhi - localU * 0.95;
                    const orb = evalLunarOrbit(moon, departPhi, 1.9, 1.32);
                    const sepOffset = 7.5 * craftScale * (1 - localU);
                    state.x = orb.x - orb.tx * sepOffset;
                    state.y = orb.y - orb.ty * sepOffset;
                    state.zDepth = orb.zDepth;
                    state.angle = Math.atan2(orb.ty, orb.tx);
                    state.rcsPulse =
                        localU < 0.26
                            ? Math.sin((localU / 0.26) * Math.PI)
                            : 0;
                    if (localU > 0.8) {
                        state.burnStrength = ((localU - 0.8) / 0.2) * 0.88;
                        state.phaseName = "SLINGSHOT_BURN";
                    } else {
                        state.phaseName = "LUNAR_ORBIT";
                    }
                    return state;
                }

                // Exit smoothly from Gateway's live departure tangent toward distinct return corridor!
                const pGwDepart = evalLunarOrbit(
                    moon,
                    gatewayPhi - 0.95,
                    1.9,
                    1.32,
                );
                const localU = (u - 0.72) / 0.24;
                const eased = gravitySlingshotEase(localU);
                const pt = evalCubicBezier(
                    pGwDepart.x,
                    pGwDepart.y,
                    pGwDepart.x + pGwDepart.tx * retHandle,
                    pGwDepart.y + pGwDepart.ty * retHandle,
                    retCp2X,
                    retCp2Y,
                    returnX,
                    returnY,
                    eased,
                );
                state.x = pt.x;
                state.y = pt.y;
                state.angle = Math.atan2(pt.vy, pt.vx);
                state.zDepth = 1;
                state.alpha = 1 - smoothstep(0.8, 1.0, localU);
                state.reentryGlow =
                    localU > 0.74
                        ? Math.sin(((localU - 0.74) / 0.26) * Math.PI)
                        : 0;
                state.burnStrength =
                    localU < 0.2 ? (1 - localU / 0.2) * 0.9 : 0;
                state.phaseName =
                    localU < 0.2 ? "SLINGSHOT_BURN" : "EARTH_RETURN";
                return state;
            }

            // =================================================================
            // ERA III (Missions 11..15): ARTEMIS DEEP LUNAR PROGRAM
            // - Missions 11, 12, 13, 14: Pure Earth <-> Moon missions (varied
            //   direct landings & gravity-assisted lunar expeditions)
            // - Mission 15 ONLY (1 rare mission per 15-mission cycle!):
            //   Grand Finale — Moon Gravity Slingshot -> Single Dhumketu Flyby!
            // =================================================================
            if (eraIdx === 2 && missionInEra < 5) {
                if (missionInEra === 1 || missionInEra === 3) {
                    return runDirectExpressLanding();
                }

                // Missions 12 & 14: High-inclination Lunar Gravity Orbit + Surface Touchdown
                if (u < 0.26) {
                    const localU = u / 0.26;
                    const eased = gravityTransferEase(localU);
                    const pt = evalCubicBezier(
                        launchX,
                        launchY,
                        tliCp1X,
                        tliCp1Y,
                        tliCp2X,
                        tliCp2Y,
                        pEntry.x,
                        pEntry.y,
                        eased,
                    );
                    const prograde = Math.atan2(pt.vy, pt.vx);
                    state.x = pt.x;
                    state.y = pt.y;
                    state.zDepth = 1;
                    state.alpha = smoothstep(0.0, 0.08, localU);
                    if (localU < 0.28) {
                        state.angle = prograde;
                        state.burnStrength =
                            Math.sin((localU / 0.28) * Math.PI) * 0.94;
                        state.phaseName = "TLI_BURN";
                    } else if (localU < 0.78) {
                        state.angle = prograde;
                        state.phaseName = "COAST";
                    } else if (localU < 0.9) {
                        const flipT = smoothstep(0.78, 0.9, localU);
                        state.angle = prograde + Math.PI * flipT;
                        state.rcsPulse = Math.sin(flipT * Math.PI);
                        state.phaseName = "COAST";
                    } else {
                        const loiT = (localU - 0.9) / 0.1;
                        state.angle = prograde + Math.PI;
                        state.burnStrength = Math.sin(loiT * Math.PI) * 0.7;
                        state.phaseName = "LOI_BURN";
                    }
                    return state;
                }

                if (u < 0.74) {
                    const localU = (u - 0.26) / 0.48;
                    const totalSweep =
                        returnExitPhi - entryPhi + orbitDir * Math.PI * 2;
                    const keplerU =
                        localU + 0.035 * Math.sin(localU * Math.PI * 2);
                    const phi = entryPhi + totalSweep * keplerU;
                    const orb = evalLunarOrbit(
                        moon,
                        phi,
                        rxMult,
                        ryMult,
                        orbitTilt,
                        orbitDir,
                    );
                    const prograde = Math.atan2(orb.ty, orb.tx);
                    const flipBack = smoothstep(0.0, 0.1, localU);
                    state.x = orb.x;
                    state.y = orb.y;
                    state.zDepth = orb.zDepth;
                    state.angle = prograde + Math.PI * (1 - flipBack);
                    state.phaseName = "LUNAR_ORBIT";

                    if (localU >= 0.2 && localU <= 0.82) {
                        const sepPhi = entryPhi + totalSweep * 0.2;
                        const dockPhi = entryPhi + totalSweep * 0.82;
                        const pSep = evalLunarOrbit(
                            moon,
                            sepPhi,
                            rxMult,
                            ryMult,
                            orbitTilt,
                            orbitDir,
                        );
                        const pDock = evalLunarOrbit(
                            moon,
                            dockPhi,
                            rxMult,
                            ryMult,
                            orbitTilt,
                            orbitDir,
                        );
                        const lemSiteAngle = landingSiteAngle;
                        const lemLandX =
                            moon.x + Math.cos(lemSiteAngle) * lemTouchdownR;
                        const lemLandY =
                            moon.y + Math.sin(lemSiteAngle) * lemTouchdownR;
                        const lemHoverX =
                            lemLandX +
                            Math.cos(lemSiteAngle) * moon.discR * 0.48;
                        const lemHoverY =
                            lemLandY +
                            Math.sin(lemSiteAngle) * moon.discR * 0.48;

                        state.lemVisible = true;
                        if (localU < 0.42) {
                            const dT = smoothstep(0.2, 0.42, localU);
                            const brakeEase = 1 - Math.pow(1 - dT, 1.75);
                            const pt = evalCubicBezier(
                                pSep.x,
                                pSep.y,
                                pSep.x + pSep.tx * moon.discR * 0.45,
                                pSep.y + pSep.ty * moon.discR * 0.45,
                                lemHoverX,
                                lemHoverY,
                                lemLandX,
                                lemLandY,
                                brakeEase,
                            );
                            state.lemX = pt.x;
                            state.lemY = pt.y;
                            state.lemAngle = lemSiteAngle;
                            state.lemBurn =
                                (1 - smoothstep(0.86, 1.0, dT)) *
                                (0.5 + 0.5 * Math.sin(dT * Math.PI));
                            state.surfaceDust =
                                smoothstep(0.55, 0.94, dT) *
                                (1 - smoothstep(0.94, 1.0, dT) * 0.65);
                            state.dustSiteAngle = lemSiteAngle;
                            state.phaseName = "LEM_DESCENT";
                        } else if (localU < 0.62) {
                            const sT = (localU - 0.42) / 0.2;
                            state.lemX = lemLandX;
                            state.lemY = lemLandY;
                            state.lemAngle = lemSiteAngle;
                            state.lemBurn = 0;
                            state.lemSurfaceGlow = Math.sin(sT * Math.PI);
                            state.dustSiteAngle = lemSiteAngle;
                            state.phaseName = "LUNAR_SURFACE";
                        } else {
                            const aT = smoothstep(0.62, 0.82, localU);
                            const pt = evalCubicBezier(
                                lemLandX,
                                lemLandY,
                                lemHoverX,
                                lemHoverY,
                                pDock.x - pDock.tx * moon.discR * 0.45,
                                pDock.y - pDock.ty * moon.discR * 0.45,
                                pDock.x,
                                pDock.y,
                                aT,
                            );
                            state.lemX = pt.x;
                            state.lemY = pt.y;
                            state.lemAngle = lerpAngle(
                                lemSiteAngle,
                                Math.atan2(pt.vy, pt.vx),
                                smoothstep(0.15, 0.85, aT),
                            );
                            state.lemBurn = Math.sin(aT * Math.PI) * 0.88;
                            state.surfaceDust =
                                aT < 0.22 ? (1 - aT / 0.22) * 0.85 : 0;
                            state.dustSiteAngle = lemSiteAngle;
                            state.phaseName = "LEM_ASCENT";
                        }
                    }

                    if (localU > 0.92) {
                        state.burnStrength = ((localU - 0.92) / 0.08) * 0.92;
                        state.phaseName = "SLINGSHOT_BURN";
                    }
                    return state;
                }

                const localU = (u - 0.74) / 0.22;
                const eased = gravitySlingshotEase(localU);
                const pt = evalCubicBezier(
                    pReturnExit.x,
                    pReturnExit.y,
                    retCp1X,
                    retCp1Y,
                    retCp2X,
                    retCp2Y,
                    returnX,
                    returnY,
                    eased,
                );
                state.x = pt.x;
                state.y = pt.y;
                state.angle = Math.atan2(pt.vy, pt.vx);
                state.zDepth = 1;
                state.alpha = 1 - smoothstep(0.8, 1.0, localU);
                state.reentryGlow =
                    localU > 0.74
                        ? Math.sin(((localU - 0.74) / 0.26) * Math.PI)
                        : 0;
                state.burnStrength =
                    localU < 0.22 ? (1 - localU / 0.22) * 0.94 : 0;
                state.phaseName =
                    localU < 0.22 ? "SLINGSHOT_BURN" : "EARTH_RETURN";
                return state;
            }

            // MISSION 15 ONLY (1 rare mission per 15-mission cycle):
            // Moon Gravity Slingshot -> Single Dhumketu Comet Flyby -> Earth Return
            const pSlingshot = evalLunarOrbit(
                moon,
                slingshotExitPhi,
                rxMult,
                ryMult,
                orbitTilt,
                orbitDir,
            );
            const passSign = profile.cometPassAbove ? -1 : 1;
            const cometPassX = comet.x - 16 * comet.scale;
            const cometPassY = comet.y - passSign * 14 * comet.scale;
            const cometExitX = comet.x + 14 * comet.scale;
            const cometExitY = comet.y + passSign * 26 * comet.scale;

            if (u < 0.24) {
                const localU = u / 0.24;
                const eased = gravityTransferEase(localU);
                const pt = evalCubicBezier(
                    launchX,
                    launchY,
                    tliCp1X,
                    tliCp1Y,
                    tliCp2X,
                    tliCp2Y,
                    pEntry.x,
                    pEntry.y,
                    eased,
                );
                state.x = pt.x;
                state.y = pt.y;
                state.angle = Math.atan2(pt.vy, pt.vx);
                state.zDepth = 1;
                state.alpha = smoothstep(0.0, 0.08, localU);
                state.burnStrength =
                    localU < 0.3 ? Math.sin((localU / 0.3) * Math.PI) * 0.92 : 0;
                state.phaseName = localU < 0.3 ? "TLI_BURN" : "COAST";
                return state;
            }

            if (u < 0.44) {
                const localU = (u - 0.24) / 0.2;
                const keplerU = localU + 0.06 * Math.sin(localU * Math.PI);
                const phi =
                    entryPhi + (slingshotExitPhi - entryPhi) * clamp01(keplerU);
                const orb = evalLunarOrbit(
                    moon,
                    phi,
                    rxMult,
                    ryMult,
                    orbitTilt,
                    orbitDir,
                );
                state.x = orb.x;
                state.y = orb.y;
                state.angle = Math.atan2(orb.ty, orb.tx);
                state.zDepth = orb.zDepth;
                if (localU > 0.72) {
                    state.burnStrength = smoothstep(0.72, 1.0, localU) * 1.0;
                    state.phaseName = "SLINGSHOT_BURN";
                } else {
                    state.phaseName = "LUNAR_ORBIT";
                }
                return state;
            }

            if (u < 0.68) {
                const localU = (u - 0.44) / 0.24;
                const eased = gravitySlingshotEase(localU);
                const slingHandle = Math.min(width * 0.24, moon.discR * 4.5);
                const sCp1X = pSlingshot.x + pSlingshot.tx * slingHandle;
                const sCp1Y =
                    pSlingshot.y +
                    pSlingshot.ty * slingHandle +
                    passSign * height * 0.09;
                const sCp2X = cometPassX - width * 0.14;
                const sCp2Y = cometPassY + passSign * height * 0.08;

                const pt = evalCubicBezier(
                    pSlingshot.x,
                    pSlingshot.y,
                    sCp1X,
                    sCp1Y,
                    sCp2X,
                    sCp2Y,
                    cometPassX,
                    cometPassY,
                    eased,
                );
                state.x = pt.x;
                state.y = pt.y;
                state.angle = Math.atan2(pt.vy, pt.vx);
                state.zDepth = 1;
                state.burnStrength =
                    localU < 0.24 ? (1 - localU / 0.24) * 1.0 : 0;
                state.phaseName =
                    localU < 0.24 ? "SLINGSHOT_BURN" : "COMET_INTERCEPT";
                return state;
            }

            if (u < 0.78) {
                const localU = (u - 0.68) / 0.1;
                const pt = evalCubicBezier(
                    cometPassX,
                    cometPassY,
                    comet.x - 10 * comet.scale,
                    comet.y + passSign * 18 * comet.scale,
                    comet.x + 28 * comet.scale,
                    comet.y + passSign * 6 * comet.scale,
                    cometExitX,
                    cometExitY,
                    localU,
                );
                state.x = pt.x;
                state.y = pt.y;
                state.angle = Math.atan2(pt.vy, pt.vx);
                state.zDepth = 1;
                state.samplePulse = Math.max(0, Math.sin(localU * Math.PI * 2));
                state.rcsPulse =
                    localU > 0.72
                        ? Math.sin(((localU - 0.72) / 0.28) * Math.PI) * 0.65
                        : 0;
                state.phaseName = "COMET_INTERCEPT";
                return state;
            }

            const localU = (u - 0.78) / 0.18;
            const eased = smoothstep(0.0, 1.0, localU);
            const pt = evalCubicBezier(
                cometExitX,
                cometExitY,
                cometExitX + width * 0.06,
                cometExitY + height * 0.18,
                returnX + width * 0.04,
                returnY - height * 0.18,
                returnX,
                returnY,
                eased,
            );
            state.x = pt.x;
            state.y = pt.y;
            state.angle = Math.atan2(pt.vy, pt.vx);
            state.zDepth = 1;
            state.alpha = 1 - smoothstep(0.8, 1.0, localU);
            state.reentryGlow =
                localU > 0.72
                    ? Math.sin(((localU - 0.72) / 0.28) * Math.PI)
                    : 0;
            state.burnStrength =
                localU < 0.18 ? Math.sin((localU / 0.18) * Math.PI) * 0.65 : 0;
            state.phaseName = "EARTH_RETURN";
            return state;
        };

        const drawOrbitalTrail = (
            targetLayer: "behind" | "front",
            isCompact: boolean,
        ) => {
            // Keep orbital path an ultra-fine navigational hairline (never a comet tail)
            const baseOpacity = isCompact ? 0.065 : 0.095;
            ctx.save();
            ctx.lineCap = "round";
            ctx.lineWidth = isCompact ? 0.65 : 0.85;

            for (let step = 1; step < TRAIL_CAPACITY; step++) {
                const idxA =
                    (trailHead - step + TRAIL_CAPACITY) % TRAIL_CAPACITY;
                const idxB =
                    (trailHead - step - 1 + TRAIL_CAPACITY) % TRAIL_CAPACITY;
                const pA = trailBuf[idxA];
                const pB = trailBuf[idxB];
                if (!pA.valid || !pB.valid) continue;

                // Skip accidental long jump (e.g. after resize)
                if (Math.hypot(pA.x - pB.x, pA.y - pB.y) > 95) continue;

                const segBehind = pA.z < 0 && pB.z < 0;
                if (
                    (targetLayer === "behind" && !segBehind) ||
                    (targetLayer === "front" && segBehind)
                ) {
                    continue;
                }

                const ageFade = 1 - step / TRAIL_CAPACITY;
                ctx.strokeStyle = `rgba(210, 226, 255, ${baseOpacity * ageFade * ageFade})`;
                ctx.beginPath();
                ctx.moveTo(pA.x, pA.y);
                ctx.lineTo(pB.x, pB.y);
                ctx.stroke();
            }
            ctx.restore();
        };

        const drawLunarGateway = (
            mission: CraftRenderState,
            moon: MoonAnchor,
            elapsedSec: number,
        ) => {
            const s = moon.isCompact ? 0.64 : 0.95;
            const alpha = moon.isCompact ? 0.65 : 0.88;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(mission.gatewayX, mission.gatewayY);
            ctx.rotate(mission.gatewayAngle);

            // Twin ultra-delicate solar array wings
            ctx.fillStyle = "rgba(136, 174, 224, 0.72)";
            ctx.fillRect(-1.2 * s, -7.2 * s, 2.4 * s, 5.2 * s);
            ctx.fillRect(-1.2 * s, 2.0 * s, 2.4 * s, 5.2 * s);

            // Central metallic pressurized module truss
            ctx.fillStyle = "#dbe3f2";
            ctx.fillRect(-5.2 * s, -1.1 * s, 10.4 * s, 2.2 * s);

            // Subtle pulsing orbital navigation strobe beacon
            const strobe =
                reducedMotion
                    ? 0.65
                    : 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 4.2), 3);
            ctx.fillStyle = `rgba(255, 255, 255, ${strobe})`;
            ctx.beginPath();
            ctx.arc(4.8 * s, 0, 1.05 * s, 0, Math.PI * 2);
            ctx.fill();

            // Soft docking contact shimmer when capsule docks
            if (mission.dockPulse > 0.02) {
                const r = 9 * s * mission.dockPulse;
                const dGrad = ctx.createRadialGradient(
                    -4.5 * s,
                    0,
                    0,
                    -4.5 * s,
                    0,
                    r,
                );
                dGrad.addColorStop(
                    0,
                    `rgba(232, 244, 255, ${0.7 * mission.dockPulse})`,
                );
                dGrad.addColorStop(1, "rgba(180, 212, 255, 0)");
                ctx.fillStyle = dGrad;
                ctx.beginPath();
                ctx.arc(-4.5 * s, 0, r, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        };

        /**
         * Renders realistic lunar surface interaction effects right on the Moon's rim:
         * - Soft dark lunar contact shadow directly beneath landed spacecraft/LEM
         * - Tangential expanding silver-gray lunar regolith dust mist kicked up
         *   by descent & liftoff exhaust plumes
         */
        const drawSurfaceDustAndShadow = (
            mission: CraftRenderState,
            moon: MoonAnchor,
        ) => {
            const hasShadow =
                mission.landingGear > 0.45 ||
                mission.lemSurfaceGlow > 0.02 ||
                mission.surfaceBeacon > 0.02;
            const hasDust = mission.surfaceDust > 0.02;
            if (!hasShadow && !hasDust) return;

            const s = moon.isCompact ? 0.66 : 1.0;
            const siteAngle = mission.dustSiteAngle;
            const surfX = moon.x + Math.cos(siteAngle) * moon.discR;
            const surfY = moon.y + Math.sin(siteAngle) * moon.discR;

            ctx.save();
            ctx.translate(surfX, surfY);
            // Align local X-axis tangentially along the Moon's curved horizon
            ctx.rotate(siteAngle + Math.PI * 0.5);

            // 1. Subtle dark contact shadow on lunar crust beneath landing struts
            if (hasShadow) {
                const shadowStrength = Math.max(
                    mission.landingGear * 0.42,
                    mission.lemSurfaceGlow * 0.36,
                    mission.surfaceBeacon * 0.42,
                );
                const shGrad = ctx.createRadialGradient(
                    0,
                    0,
                    0,
                    0,
                    0,
                    6.8 * s,
                );
                shGrad.addColorStop(0, `rgba(4, 5, 8, ${shadowStrength})`);
                shGrad.addColorStop(1, "rgba(4, 5, 8, 0)");
                ctx.fillStyle = shGrad;
                ctx.beginPath();
                ctx.ellipse(0, 0.5 * s, 6.8 * s, 2.2 * s, 0, 0, Math.PI * 2);
                ctx.fill();
            }

            // 2. Horizontal spreading lunar regolith dust mist kicked up by retro-burn
            if (hasDust) {
                const d = mission.surfaceDust;
                const spreadX = (10 + d * 15) * s;
                const heightY = (2.8 + d * 2.6) * s;

                const dustL = ctx.createRadialGradient(
                    -spreadX * 0.35,
                    -0.8 * s,
                    0,
                    -spreadX * 0.35,
                    -0.8 * s,
                    spreadX,
                );
                dustL.addColorStop(
                    0,
                    `rgba(222, 226, 236, ${0.32 * d})`,
                );
                dustL.addColorStop(
                    0.5,
                    `rgba(186, 194, 210, ${0.14 * d})`,
                );
                dustL.addColorStop(1, "rgba(160, 170, 190, 0)");
                ctx.fillStyle = dustL;
                ctx.beginPath();
                ctx.ellipse(
                    -spreadX * 0.35,
                    -0.8 * s,
                    spreadX,
                    heightY,
                    0,
                    0,
                    Math.PI * 2,
                );
                ctx.fill();

                const dustR = ctx.createRadialGradient(
                    spreadX * 0.35,
                    -0.8 * s,
                    0,
                    spreadX * 0.35,
                    -0.8 * s,
                    spreadX,
                );
                dustR.addColorStop(
                    0,
                    `rgba(222, 226, 236, ${0.32 * d})`,
                );
                dustR.addColorStop(
                    0.5,
                    `rgba(186, 194, 210, ${0.14 * d})`,
                );
                dustR.addColorStop(1, "rgba(160, 170, 190, 0)");
                ctx.fillStyle = dustR;
                ctx.beginPath();
                ctx.ellipse(
                    spreadX * 0.35,
                    -0.8 * s,
                    spreadX,
                    heightY,
                    0,
                    0,
                    Math.PI * 2,
                );
                ctx.fill();
            }

            ctx.restore();
        };

        const drawLunarModule = (
            mission: CraftRenderState,
            moon: MoonAnchor,
        ) => {
            const s = moon.isCompact ? 0.65 : 0.95;

            ctx.save();
            ctx.translate(mission.lemX, mission.lemY);
            ctx.rotate(mission.lemAngle - Math.PI * 0.5);

            // Soft golden descent/ascent engine glow
            if (mission.lemBurn > 0.03) {
                const flameLen = (6 + mission.lemBurn * 7) * s;
                const fGrad = ctx.createLinearGradient(0, 2 * s, 0, flameLen);
                fGrad.addColorStop(
                    0,
                    `rgba(255, 246, 224, ${0.88 * mission.lemBurn})`,
                );
                fGrad.addColorStop(
                    0.45,
                    `rgba(255, 198, 122, ${0.46 * mission.lemBurn})`,
                );
                fGrad.addColorStop(1, "rgba(255, 150, 90, 0)");
                ctx.fillStyle = fGrad;
                ctx.beginPath();
                ctx.moveTo(-1.3 * s, 1.8 * s);
                ctx.lineTo(0, flameLen);
                ctx.lineTo(1.3 * s, 1.8 * s);
                ctx.closePath();
                ctx.fill();
            }

            // Tiny sunlit surface reflection when landed on the Moon
            if (mission.lemSurfaceGlow > 0.02) {
                const gR = 7.5 * s;
                const sGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, gR);
                sGrad.addColorStop(
                    0,
                    `rgba(255, 246, 224, ${0.58 * mission.lemSurfaceGlow})`,
                );
                sGrad.addColorStop(1, "rgba(255, 220, 160, 0)");
                ctx.fillStyle = sGrad;
                ctx.beginPath();
                ctx.arc(0, 0, gR, 0, Math.PI * 2);
                ctx.fill();
            }

            // Hairline landing struts
            ctx.strokeStyle = "rgba(218, 196, 146, 0.85)";
            ctx.lineWidth = 0.65 * s;
            ctx.beginPath();
            ctx.moveTo(-2.2 * s, 0.6 * s);
            ctx.lineTo(-3.6 * s, 2.8 * s);
            ctx.moveTo(2.2 * s, 0.6 * s);
            ctx.lineTo(3.6 * s, 2.8 * s);
            ctx.stroke();

            // Gold-foil octagonal descent stage
            ctx.fillStyle = "#d9ae5f";
            ctx.fillRect(-2.4 * s, -0.4 * s, 4.8 * s, 2.0 * s);

            // Silver faceted ascent cabin
            ctx.fillStyle = "#e6ecf7";
            ctx.beginPath();
            ctx.moveTo(-1.7 * s, -0.4 * s);
            ctx.lineTo(-1.1 * s, -2.6 * s);
            ctx.lineTo(1.1 * s, -2.6 * s);
            ctx.lineTo(1.7 * s, -0.4 * s);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        };

        const drawSpacecraft = (
            mission: CraftRenderState,
            moon: MoonAnchor,
            elapsedSec: number,
        ) => {
            const s = moon.isCompact ? 0.66 : 1.0;
            const baseAlpha =
                (moon.isCompact ? 0.72 : 0.94) * mission.alpha;
            if (baseAlpha <= 0.01) return;

            // Subtle phase-aware lunar reflection & shadow dimming when near Moon's night side
            const relX = mission.x - moon.x;
            const relY = mission.y - moon.y;
            const distToMoon = Math.hypot(relX, relY);
            const lunarProx = clamp01(1 - distToMoon / (moon.discR * 5.2));
            const sunDirX = Math.sin(currentLunar.phase * Math.PI * 2);
            const isNearMoon = distToMoon < moon.discR * 1.95;
            const onDarkSide =
                isNearMoon &&
                moon.illumination < 0.85 &&
                relX * sunDirX < -moon.discR * 0.2;
            const shadowDim = onDarkSide
                ? 0.56 + 0.44 * moon.illumination
                : 1.0;

            ctx.save();
            ctx.globalAlpha = baseAlpha * shadowDim;
            ctx.translate(mission.x, mission.y);
            ctx.rotate(mission.angle);

            // 1. Vacuum main engine plume (only during real orbital burns)
            if (mission.burnStrength > 0.02) {
                const flicker =
                    0.9 + Math.sin(elapsedSec * 42) * 0.1;
                const burn = mission.burnStrength * flicker;
                const plumeLen = (11 + burn * 17) * s;
                const plumeHalfW = (2.2 + burn * 2.8) * s;

                // Soft expanding blue-amber vacuum exhaust cone
                const outerGrad = ctx.createLinearGradient(
                    -7.5 * s,
                    0,
                    -7.5 * s - plumeLen,
                    0,
                );
                outerGrad.addColorStop(
                    0,
                    `rgba(255, 246, 226, ${0.88 * burn})`,
                );
                outerGrad.addColorStop(
                    0.26,
                    `rgba(255, 196, 134, ${0.46 * burn})`,
                );
                outerGrad.addColorStop(
                    0.62,
                    `rgba(162, 194, 255, ${0.18 * burn})`,
                );
                outerGrad.addColorStop(1, "rgba(130, 166, 240, 0)");

                ctx.fillStyle = outerGrad;
                ctx.beginPath();
                ctx.moveTo(-7.2 * s, -1.4 * s);
                ctx.quadraticCurveTo(
                    -7.2 * s - plumeLen * 0.55,
                    -plumeHalfW,
                    -7.2 * s - plumeLen,
                    0,
                );
                ctx.quadraticCurveTo(
                    -7.2 * s - plumeLen * 0.55,
                    plumeHalfW,
                    -7.2 * s,
                    1.4 * s,
                );
                ctx.closePath();
                ctx.fill();

                // Bright hot nozzle core
                const coreGrad = ctx.createRadialGradient(
                    -8.2 * s,
                    0,
                    0,
                    -8.2 * s,
                    0,
                    5.5 * s * burn,
                );
                coreGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * burn})`);
                coreGrad.addColorStop(1, "rgba(255, 210, 150, 0)");
                ctx.fillStyle = coreGrad;
                ctx.beginPath();
                ctx.arc(-8.2 * s, 0, 5.5 * s * burn, 0, Math.PI * 2);
                ctx.fill();
            }

            // 2. Tiny cold-gas RCS attitude thruster puffs (retrograde slew / undock)
            if (mission.rcsPulse > 0.04) {
                const pLen = 5.5 * s * mission.rcsPulse;
                ctx.strokeStyle = `rgba(232, 242, 255, ${0.58 * mission.rcsPulse})`;
                ctx.lineWidth = 0.9 * s;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(-1.2 * s, -2.2 * s);
                ctx.lineTo(-1.2 * s - pLen * 0.35, -2.2 * s - pLen);
                ctx.moveTo(-1.2 * s, 2.2 * s);
                ctx.lineTo(-1.2 * s + pLen * 0.35, 2.2 * s + pLen);
                ctx.stroke();
            }

            // 3. Subtle lunar / eclipse rim aura around spacecraft hull
            if (lunarProx > 0.08) {
                const hullGlowR = 11 * s;
                const hullGrad = ctx.createRadialGradient(
                    1 * s,
                    0,
                    0,
                    1 * s,
                    0,
                    hullGlowR,
                );
                if (moon.bloodDepth > 0.25) {
                    hullGrad.addColorStop(
                        0,
                        `rgba(245, 118, 98, ${0.26 * lunarProx * moon.bloodDepth})`,
                    );
                } else {
                    hullGrad.addColorStop(
                        0,
                        `rgba(224, 236, 255, ${0.22 * lunarProx * (0.35 + moon.illumination * 0.65)})`,
                    );
                }
                hullGrad.addColorStop(1, "rgba(180, 200, 240, 0)");
                ctx.fillStyle = hullGrad;
                ctx.beginPath();
                ctx.arc(1 * s, 0, hullGlowR, 0, Math.PI * 2);
                ctx.fill();
            }

            // 4. Shared landing gear & lunar surface beacon for ANY craft performing a direct touchdown
            if (mission.surfaceBeacon > 0.02) {
                const bR = 11.5 * s;
                const bGrad = ctx.createRadialGradient(
                    -4 * s,
                    0,
                    0,
                    -4 * s,
                    0,
                    bR,
                );
                bGrad.addColorStop(
                    0,
                    `rgba(255, 246, 224, ${0.54 * mission.surfaceBeacon})`,
                );
                bGrad.addColorStop(1, "rgba(255, 215, 155, 0)");
                ctx.fillStyle = bGrad;
                ctx.beginPath();
                ctx.arc(-4 * s, 0, bR, 0, Math.PI * 2);
                ctx.fill();
            }

            if (mission.landingGear > 0.05) {
                const ext = mission.landingGear;
                ctx.strokeStyle = `rgba(222, 196, 142, ${0.88 * ext})`;
                ctx.lineWidth = 0.8 * s;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(-4.8 * s, -1.8 * s);
                ctx.lineTo(
                    (-4.8 - 3.4 * ext) * s,
                    (-1.8 - 3.6 * ext) * s,
                );
                ctx.moveTo(-4.8 * s, 1.8 * s);
                ctx.lineTo(
                    (-4.8 - 3.4 * ext) * s,
                    (1.8 + 3.6 * ext) * s,
                );
                ctx.stroke();
            }

            // 5. Spacecraft hull silhouette by mission era
            if (mission.variant === "probe") {
                // Deep-Space Comet Explorer Probe: slender twin solar wings + golden dish
                ctx.fillStyle = "rgba(138, 178, 232, 0.78)";
                ctx.fillRect(-2.5 * s, -8.2 * s, 2.2 * s, 6.2 * s);
                ctx.fillRect(-2.5 * s, 2.0 * s, 2.2 * s, 6.2 * s);

                // Probe bus
                ctx.fillStyle = "#d9e2f2";
                ctx.fillRect(-5.2 * s, -1.7 * s, 8.8 * s, 3.4 * s);

                // Golden high-gain dish & nose sensor
                ctx.fillStyle = "#e0b768";
                ctx.beginPath();
                ctx.moveTo(3.6 * s, -2.2 * s);
                ctx.lineTo(7.4 * s, 0);
                ctx.lineTo(3.6 * s, 2.2 * s);
                ctx.closePath();
                ctx.fill();

                // Aft ion/thruster bell
                ctx.fillStyle = "#6c768a";
                ctx.beginPath();
                ctx.moveTo(-5.2 * s, -1.1 * s);
                ctx.lineTo(-7.2 * s, -1.7 * s);
                ctx.lineTo(-7.2 * s, 1.7 * s);
                ctx.lineTo(-5.2 * s, 1.1 * s);
                ctx.closePath();
                ctx.fill();
            } else if (mission.variant === "capsule") {
                // Lunar Gateway Resupply Capsule: trunk + compact solar wings + gumdrop capsule
                ctx.fillStyle = "rgba(142, 180, 230, 0.75)";
                ctx.fillRect(-4.6 * s, -5.8 * s, 2.4 * s, 3.8 * s);
                ctx.fillRect(-4.6 * s, 2.0 * s, 2.4 * s, 3.8 * s);

                // Service trunk
                ctx.fillStyle = "#b8c3d6";
                ctx.fillRect(-5.6 * s, -1.8 * s, 6.2 * s, 3.6 * s);

                // Pressurized gumdrop crew capsule
                ctx.fillStyle = "#eef3fc";
                ctx.beginPath();
                ctx.moveTo(0.6 * s, -2.0 * s);
                ctx.quadraticCurveTo(5.6 * s, -1.5 * s, 7.6 * s, 0);
                ctx.quadraticCurveTo(5.6 * s, 1.5 * s, 0.6 * s, 2.0 * s);
                ctx.closePath();
                ctx.fill();

                // Dark docking collar nose
                ctx.fillStyle = "#485163";
                ctx.fillRect(6.8 * s, -0.75 * s, 1.1 * s, 1.5 * s);
            } else {
                // Classic Apollo-11 Command & Service Module (CSM)
                // Flared dark gunmetal SPS engine bell
                ctx.fillStyle = "#646e82";
                ctx.beginPath();
                ctx.moveTo(-5.0 * s, -1.0 * s);
                ctx.lineTo(-7.6 * s, -1.85 * s);
                ctx.lineTo(-7.6 * s, 1.85 * s);
                ctx.lineTo(-5.0 * s, 1.0 * s);
                ctx.closePath();
                ctx.fill();

                // Metallic Service Module cylinder
                const smGrad = ctx.createLinearGradient(0, -2.1 * s, 0, 2.1 * s);
                smGrad.addColorStop(0, "#dce4f2");
                smGrad.addColorStop(0.55, "#b3bfd4");
                smGrad.addColorStop(1, "#7c879c");
                ctx.fillStyle = smGrad;
                ctx.fillRect(-5.0 * s, -2.05 * s, 6.4 * s, 4.1 * s);

                // Warm gold/titanium thermal foil detail band
                ctx.fillStyle = "rgba(218, 178, 108, 0.82)";
                ctx.fillRect(-2.4 * s, -2.05 * s, 1.5 * s, 4.1 * s);

                // Dark Command Module heatshield seam
                ctx.fillStyle = "#343b49";
                ctx.fillRect(1.2 * s, -2.15 * s, 0.8 * s, 4.3 * s);

                // Brushed silver-white conical Apollo Command Module
                const cmGrad = ctx.createLinearGradient(0, -2.1 * s, 0, 2.1 * s);
                cmGrad.addColorStop(0, "#ffffff");
                cmGrad.addColorStop(0.5, "#dbe4f4");
                cmGrad.addColorStop(1, "#9aa7be");
                ctx.fillStyle = cmGrad;
                ctx.beginPath();
                ctx.moveTo(2.0 * s, -2.1 * s);
                ctx.lineTo(8.2 * s, -0.5 * s);
                ctx.lineTo(8.8 * s, 0);
                ctx.lineTo(8.2 * s, 0.5 * s);
                ctx.lineTo(2.0 * s, 2.1 * s);
                ctx.closePath();
                ctx.fill();
            }

            // 6. Subtle atmospheric reentry bow shimmer near Earth return horizon
            if (mission.reentryGlow > 0.03) {
                const rR = 11 * s * (0.65 + 0.35 * mission.reentryGlow);
                const rGrad = ctx.createRadialGradient(
                    7.2 * s,
                    0,
                    0,
                    7.2 * s,
                    0,
                    rR,
                );
                rGrad.addColorStop(
                    0,
                    `rgba(255, 224, 186, ${0.65 * mission.reentryGlow})`,
                );
                rGrad.addColorStop(
                    0.45,
                    `rgba(245, 108, 76, ${0.32 * mission.reentryGlow})`,
                );
                rGrad.addColorStop(1, "rgba(220, 62, 58, 0)");
                ctx.fillStyle = rGrad;
                ctx.beginPath();
                ctx.arc(7.2 * s, 0, rR, 0, Math.PI * 2);
                ctx.fill();
            }

            // 7. Dhumketu dust-sampling scanner glint (Era III flyby)
            if (mission.samplePulse > 0.05) {
                const scanR = 11 * s * mission.samplePulse;
                const scGrad = ctx.createRadialGradient(
                    6 * s,
                    0,
                    0,
                    6 * s,
                    0,
                    scanR,
                );
                scGrad.addColorStop(
                    0,
                    `rgba(182, 232, 255, ${0.72 * mission.samplePulse})`,
                );
                scGrad.addColorStop(1, "rgba(110, 188, 255, 0)");
                ctx.fillStyle = scGrad;
                ctx.beginPath();
                ctx.arc(6 * s, 0, scanR, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        };

        const updateAndDrawSparks = (
            dt: number,
            mission: CraftRenderState,
            moon: MoonAnchor,
        ) => {
            const s = moon.isCompact ? 0.66 : 1.0;

            if (!reducedMotion && mission.visible) {
                sparkEmitAccum += dt;
                if (mission.burnStrength > 0.12 && sparkEmitAccum >= 0.045) {
                    sparkEmitAccum = 0;
                    const backX = mission.x - Math.cos(mission.angle) * 8.5 * s;
                    const backY = mission.y - Math.sin(mission.angle) * 8.5 * s;
                    const spread = (Math.random() - 0.5) * 0.42;
                    const ejectAngle = mission.angle + Math.PI + spread;
                    const speed = (28 + Math.random() * 44) * s;
                    emitSpark(
                        backX,
                        backY,
                        Math.cos(ejectAngle) * speed,
                        Math.sin(ejectAngle) * speed,
                        0.28 + Math.random() * 0.24,
                        0.65 + Math.random() * 0.85,
                        "plume",
                    );
                } else if (mission.rcsPulse > 0.25 && sparkEmitAccum >= 0.09) {
                    sparkEmitAccum = 0;
                    const perp = mission.angle + Math.PI * 0.5;
                    const speed = 18 * s;
                    emitSpark(
                        mission.x,
                        mission.y,
                        Math.cos(perp) * speed,
                        Math.sin(perp) * speed,
                        0.22,
                        0.75,
                        "rcs",
                    );
                } else if (
                    mission.samplePulse > 0.4 &&
                    sparkEmitAccum >= 0.1
                ) {
                    sparkEmitAccum = 0;
                    const ang = Math.random() * Math.PI * 2;
                    emitSpark(
                        mission.x + Math.cos(mission.angle) * 6 * s,
                        mission.y + Math.sin(mission.angle) * 6 * s,
                        Math.cos(ang) * 16 * s,
                        Math.sin(ang) * 16 * s,
                        0.36,
                        0.85,
                        "sample",
                    );
                }
            }

            ctx.save();
            for (let i = 0; i < SPARK_POOL_SIZE; i++) {
                const sp = sparkPool[i];
                if (!sp.active) continue;
                sp.age += dt;
                if (sp.age >= sp.life) {
                    sp.active = false;
                    continue;
                }
                sp.x += sp.vx * dt;
                sp.y += sp.vy * dt;
                const fade = 1 - sp.age / sp.life;
                ctx.fillStyle =
                    sp.kind === "plume"
                        ? `rgba(255, 224, 178, ${0.58 * fade})`
                        : sp.kind === "sample"
                          ? `rgba(176, 228, 255, ${0.65 * fade})`
                          : `rgba(232, 240, 255, ${0.42 * fade})`;
                ctx.beginPath();
                ctx.arc(sp.x, sp.y, sp.size * s * (0.4 + fade * 0.6), 0, Math.PI * 2);
                ctx.fill();
            }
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

            // Compute live celestial anchors & spacecraft mission state
            const moon = computeMoonAnchor(elapsedSec);
            const comet = computeCometAnchor(elapsedSec);
            const mission = computeMissionState(elapsedSec, moon, comet);

            // Reset orbital trail cleanly on new mission start
            if (mission.missionNumber !== lastMissionKey || !mission.visible) {
                if (mission.missionNumber !== lastMissionKey) {
                    lastMissionKey = mission.missionNumber;
                    clearMissionTrail();
                } else if (!mission.visible) {
                    clearMissionTrail();
                }
            }

            // Sample spacecraft flight path into zero-alloc ring buffer
            // (pause sampling while calmly landed on the Moon so descent trail fades cleanly)
            if (
                !reducedMotion &&
                mission.visible &&
                mission.phaseName !== "LUNAR_SURFACE"
            ) {
                trailSampleAccum += dt;
                if (trailSampleAccum >= 0.085) {
                    trailSampleAccum = 0;
                    const slot = trailBuf[trailHead];
                    slot.x = mission.x;
                    slot.y = mission.y;
                    slot.z = mission.zDepth;
                    slot.valid = true;
                    trailHead = (trailHead + 1) % TRAIL_CAPACITY;
                }
            } else if (mission.phaseName === "LUNAR_SURFACE") {
                trailSampleAccum += dt;
                if (trailSampleAccum >= 0.14) {
                    trailSampleAccum = 0;
                    // Gently retire oldest trail slots so arrival trail dissolves calmly on touchdown
                    trailBuf[trailHead].valid = false;
                    trailHead = (trailHead + 1) % TRAIL_CAPACITY;
                }
            }

            // Update non-intrusive DOM telemetry attributes only on state change
            const telemetrySig = `${mission.missionNumber}:${mission.phaseName}`;
            if (containerRef.current && telemetrySig !== lastTelemetrySig) {
                lastTelemetrySig = telemetrySig;
                containerRef.current.dataset.missionEra = mission.eraName;
                containerRef.current.dataset.missionIndex = `${mission.missionInEra}/${MISSIONS_PER_ERA}`;
                containerRef.current.dataset.missionTotal = String(
                    mission.missionNumber,
                );
                containerRef.current.dataset.missionPhase = mission.phaseName;
            }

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

            // Pass A (2.5D Occlusion): Far-side orbital trail, Gateway station & spacecraft behind Moon
            ctx.globalAlpha = 1;
            drawOrbitalTrail("behind", moon.isCompact);
            if (mission.gatewayVisible && mission.gatewayZ < 0) {
                drawLunarGateway(mission, moon, elapsedSec);
            }
            if (mission.visible && mission.zDepth < 0) {
                drawSpacecraft(mission, moon, elapsedSec);
            }

            // Pass B: Live 10-minute lunar cycle Moon (left) & Dhumketu comet (right)
            ctx.globalAlpha = 1;
            drawMoon(elapsedSec, moon);
            drawDhumketu(dt, elapsedSec, comet);

            // Pass C: Lunar surface dust/shadow, near-side trail, Gateway, Apollo LEM, spacecraft & sparks
            ctx.globalAlpha = 1;
            drawSurfaceDustAndShadow(mission, moon);
            drawOrbitalTrail("front", moon.isCompact);
            if (mission.gatewayVisible && mission.gatewayZ >= 0) {
                drawLunarGateway(mission, moon, elapsedSec);
            }
            if (mission.lemVisible) {
                drawLunarModule(mission, moon);
            }
            if (mission.visible && mission.zDepth >= 0) {
                drawSpacecraft(mission, moon, elapsedSec);
            }
            updateAndDrawSparks(dt, mission, moon);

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
                clearMissionTrail();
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
