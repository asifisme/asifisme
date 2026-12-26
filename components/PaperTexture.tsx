"use client";

import React, { useEffect, useRef } from "react";
import {
    earthLive,
    getSkyGlide,
    publishEarthFrame,
    sky,
    subscribeSky,
} from "@/lib/earth-atlas/bridge";
import { CANVAS_CENTER_LON_OFFSET, wrapLon } from "@/lib/earth-atlas/view";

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
    kind: "plume" | "rcs" | "sample" | "reentry";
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

interface EarthAnchor {
    x: number;
    y: number;
    discR: number;
    scale: number;
    isCompact: boolean;
    rotAngle: number;
    cloudShift: number;
    sunX: number;
    sunY: number;
    sunZ: number;
    bloodDepth: number;
}

interface EarthRenderer {
    canvas: HTMLCanvasElement;
    renderEarth: (
        rotAngle: number,
        cloudShift: number,
        sx: number,
        sy: number,
        sz: number,
        bloodDepth: number,
    ) => void;
    sampleAtlas: (
        latRad: number,
        lonRad: number,
        rotAngle: number,
        cloudShift: number,
    ) => { isWater: boolean; cloud: number };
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

type MissionPhaseName =
    | "EARTH_LIFTOFF"
    | "EARTH_LEO"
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
    | "EARTH_REENTRY"
    | "EARTH_SPLASHDOWN"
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
    reentryGlow: number; // 0..1 ionized bow-shock atmospheric reentry plasma on Earth return
    parachuteDeploy: number; // 0..1 drogue/main parachute glint before Earth splashdown
    earthSplashPulse: number; // 0..1 expanding ocean splashdown ripple on Earth
    earthSplashX: number;
    earthSplashY: number;
    earthLaunchFlash: number; // 0..1 coastal launchpad liftoff glow on Earth
    earthLaunchX: number;
    earthLaunchY: number;
    launchSiteName: string; // Verified land spaceport name for non-intrusive telemetry
    stageSepPulse: number; // 0..1 realistic Stage-1 spent booster separation tumble
    stageSepX: number;
    stageSepY: number;
    stageSepAngle: number;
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
const MISSION_DURATION_SEC = 76;
const MISSIONS_PER_ERA = 5;
const TOTAL_STORY_ERAS = 3;
const ERA_NAMES: readonly string[] = [
    "Apollo Lunar Program",
    "Lunar Gateway Resupply",
    "Artemis Lunar & Dhumketu Finale",
];
const TRAIL_CAPACITY = 86;
const SPARK_POOL_SIZE = 32;
const MOON_ORBIT_TILT = -0.24;

// Living Planet Earth physics constants
const EARTH_ROTATION_PERIOD_SEC = 160; // Calm prograde West -> East full 360° planetary spin
const EARTH_REFRESH_STEP_MS = 75; // ~13.3 surface re-shades/sec onto 60 FPS canvas
const EARTH_OBLIQUITY_RAD = (23.44 * Math.PI) / 180; // Real 23.44° Earth axial obliquity
const EARTH_VIEW_TILT_RAD = (11.5 * Math.PI) / 180; // Subtle northern-hemisphere orbital vantage
const EARTH_INITIAL_LON_RAD = (-78 * Math.PI) / 180; // Centers South Asia/Indian Ocean/Africa at landing
const LEO_ORBIT_PERIOD_SEC = 32; // Fast Keplerian Low Earth Orbit (~51.6° ISS inclination)
const LEO_ORBIT_TILT = -0.62;
const ALIEN_CYCLE_SEC = 62; // Rare mysterious deep-space UAP encounter every ~62s
const ALIEN_WINDOW_SEC = 13.5;
const EARTH_COS_O = Math.cos(EARTH_OBLIQUITY_RAD);
const EARTH_SIN_O = Math.sin(EARTH_OBLIQUITY_RAD);
const EARTH_COS_V = Math.cos(EARTH_VIEW_TILT_RAD);
const EARTH_SIN_V = Math.sin(EARTH_VIEW_TILT_RAD);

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
 * Evaluates a point and unit tangent on an inclined elliptical orbit around
 * either Earth or the Moon (supports both CCW `orbitDir = -1` and CW `orbitDir = +1`
 * with 2.5D far-side depth occlusion).
 */
function evalLunarOrbit(
    body: { x: number; y: number; discR: number },
    phi: number,
    rxMult: number,
    ryMult: number,
    tilt = MOON_ORBIT_TILT,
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

/**
 * Two-body Vis-Viva outbound easing (Earth -> Moon):
 * Fastest right after Earth TLI departure deep in Earth's gravity well,
 * decelerating smoothly to minimum velocity near the Earth-Moon L1 transition,
 * then accelerating again as Lunar gravity captures the spacecraft.
 */
function visVivaOutboundEase(u: number): number {
    const t = clamp01(u);
    return (
        t +
        0.1 * Math.sin(Math.PI * t) +
        0.065 * Math.sin(2 * Math.PI * t) -
        0.015 * Math.sin(3 * Math.PI * t)
    );
}

/**
 * Exact time-reversed Vis-Viva return easing (Moon -> Earth):
 * Departs Moon, slows briefly near L1, then accelerates continuously as
 * Earth's deeper gravitational well pulls the capsule into atmospheric reentry.
 */
function visVivaReturnEase(u: number): number {
    return 1 - visVivaOutboundEase(1 - clamp01(u));
}

/**
 * Solves Kepler's Equation (M = E + e * sin(E)) via 4-step Newton-Raphson
 * where E = PI is Perigee/Perilune (fastest angular velocity 1/(1-e)) and
 * E = 0 is Apogee/Apolune (slowest angular velocity 1/(1+e)).
 */
function solveKeplerApogeeZero(M: number, e: number): number {
    const ecc = Math.max(0, Math.min(0.68, e));
    let E = M;
    for (let i = 0; i < 4; i++) {
        const denom = 1 + ecc * Math.cos(E);
        E -= (E + ecc * Math.sin(E) - M) / (Math.abs(denom) < 0.05 ? 0.05 : denom);
    }
    return E;
}

/**
 * Evaluates a true Keplerian off-center focal-point spiral orbit (Kepler's 1st & 2nd Laws):
 * - The parent planet/Moon sits at ONE FOCUS of the ellipse (not the center!).
 * - Perigee/Perilune stays close to the body while Apogee/Apolune stretches dramatically
 *   outward along `axisAngle` (Chandrayaan-3 / Apollo gravity-raising & lunar capture spirals).
 * - Computes exact finite-difference spiral velocity tangent so expanding/contracting loops
 *   remain 100% C1 smooth with authentic gravitational whip at every perigee/perilune!
 */
function evalFocalSpiral(
    body: { x: number; y: number; discR: number },
    u: number,
    startM: number,
    totalSweepM: number,
    rPeriStart: number,
    rPeriEnd: number,
    rApoStart: number,
    rApoEnd: number,
    axisAngle: number,
    minorFlatten = 0.88,
): {
    x: number;
    y: number;
    tx: number;
    ty: number;
    zDepth: number;
    perigeePulse: number;
    distR: number;
} {
    const samplePos = (tRaw: number) => {
        const t = Math.max(-0.02, Math.min(1.02, tRaw));
        const tc = clamp01(t);
        const rP = (rPeriStart + (rPeriEnd - rPeriStart) * tc) * body.discR;
        const rA = (rApoStart + (rApoEnd - rApoStart) * tc) * body.discR;
        const a = (rP + rA) * 0.5;
        const c = (rA - rP) * 0.5; // Focal shift toward apogee along axisAngle
        const b = Math.sqrt(Math.max(1, rP * rA)) * minorFlatten;
        const ecc = Math.max(0.04, Math.min(0.62, c / Math.max(1, a)));

        const M = startM + totalSweepM * t;
        const E = solveKeplerApogeeZero(M, ecc);

        const cosA = Math.cos(axisAngle);
        const sinA = Math.sin(axisAngle);
        const lx = c + a * Math.cos(E);
        const ly = b * Math.sin(E);

        const x = body.x + lx * cosA - ly * sinA;
        const y = body.y + lx * sinA + ly * cosA;
        return { x, y, E, distR: Math.hypot(x - body.x, y - body.y) / body.discR };
    };

    const t = clamp01(u);
    const eps = 0.0018;
    const pCur = samplePos(t);
    const pPrev = samplePos(t - eps);
    const pNext = samplePos(t + eps);
    const vx = pNext.x - pPrev.x;
    const vy = pNext.y - pPrev.y;
    const vMag = Math.hypot(vx, vy) || 1;

    // Peaks sharply at E = PI (perigee/perilune: cos(E) = -1)
    const perigeePulse = Math.pow(0.5 - 0.5 * Math.cos(pCur.E), 4);
    // Subtle 2.5D far-side occlusion when closely grazing behind the body's upper-back side
    const zDepth =
        Math.sin(pCur.E) < -0.15 && pCur.distR < 1.24
            ? Math.sin(pCur.E)
            : 1;

    return {
        x: pCur.x,
        y: pCur.y,
        tx: vx / vMag,
        ty: vy / vMag,
        zDepth,
        perigeePulse,
        distR: pCur.distR,
    };
}

/**
 * Kepler's 2nd Law (Equal Areas in Equal Times) orbital anomaly sweep:
 * Visibly accelerates the spacecraft on every close perigee/perilune pass and
 * slows gracefully out at high apogee/apolune, while staying strictly monotonic
 * and matching exact endpoints at u = 0 and u = 1.
 */
function evalKeplerSweep(
    u: number,
    startPhi: number,
    totalSweep: number,
    ecc: number,
): { phi: number; perigeePulse: number } {
    const t = clamp01(u);
    const absSweep = Math.abs(totalSweep);
    const dir = totalSweep < 0 ? -1 : 1;
    const meanAnom = absSweep * t;
    const endSin = Math.sin(absSweep);
    const phi =
        startPhi +
        totalSweep * t +
        dir * ecc * (Math.sin(meanAnom) - t * endSin);
    // Peaks sharply once per revolution right at closest gravitational approach (perigee/perilune)
    const perigeePulse = Math.pow(0.5 + 0.5 * Math.cos(meanAnom), 4);
    return { phi, perigeePulse };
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

// =============================================================================
// REALISTIC 3D ROTATING PLANET EARTH ENGINE (Geography, Oceans, Clouds & Ships)
// =============================================================================

const EARTH_CONTINENTS: readonly (readonly (readonly [number, number])[])[] = [
    // Africa
    [
        [-17, 15], [-10, 35], [10, 37], [32, 31], [43, 12], [51, 12],
        [40, -10], [35, -24], [20, -35], [12, -18], [9, 4], [-8, 5],
    ],
    // Madagascar
    [
        [44, -14], [50, -12], [49, -24], [44, -25],
    ],
    // Eurasia (Europe, Middle East, India, Bengal Delta, SE Asia, China, Siberia)
    [
        [-9, 37], [-9, 43], [2, 51], [10, 56], [5, 61], [20, 70], [45, 68],
        [72, 72], [110, 73], [145, 70], [174, 65], [162, 56], [140, 52],
        [132, 42], [122, 38], [121, 23], [108, 20], [104, 2], [98, 16],
        [91, 22], [86, 21], [78, 8], [72, 21], [66, 25], [56, 26], [49, 29],
        [58, 22], [44, 13], [35, 28], [34, 36], [26, 38], [22, 40], [14, 41],
        [7, 44], [0, 38], [-6, 36],
    ],
    // UK & Ireland
    [
        [-6, 50], [2, 51], [-1, 58], [-6, 57],
    ],
    // Japan
    [
        [130, 31], [141, 36], [145, 44], [140, 42], [135, 35],
    ],
    // Sumatra & Java
    [
        [96, 5], [106, -6], [115, -8], [104, -5], [98, 2],
    ],
    // Borneo
    [
        [109, 1], [118, 6], [117, -3], [111, -3],
    ],
    // Philippines
    [
        [120, 18], [126, 12], [124, 6], [120, 13],
    ],
    // Australia
    [
        [114, -22], [130, -12], [143, -12], [153, -26], [149, -38],
        [136, -35], [115, -34],
    ],
    // New Zealand
    [
        [172, -35], [178, -38], [170, -46], [167, -45],
    ],
    // North & Central America
    [
        [-166, 64], [-140, 70], [-95, 70], [-78, 62], [-60, 52], [-67, 44],
        [-80, 26], [-83, 29], [-96, 26], [-97, 18], [-88, 16], [-80, 9],
        [-78, 8], [-85, 10], [-94, 15], [-105, 20], [-115, 30], [-125, 42],
        [-134, 56], [-152, 60], [-164, 55],
    ],
    // Greenland
    [
        [-52, 60], [-22, 70], [-18, 81], [-55, 82], [-62, 74],
    ],
    // South America
    [
        [-78, 9], [-62, 10], [-50, 2], [-35, -6], [-40, -22], [-54, -34],
        [-66, -45], [-68, -55], [-74, -52], [-72, -30], [-81, -5],
    ],
];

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

function hash2DWrap(ix: number, iy: number, periodX: number, seed: number): number {
    const wx = ((ix % periodX) + periodX) % periodX;
    let h = Math.imul(wx ^ seed, 374761393) + Math.imul(iy ^ (seed >>> 1), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2DWrap(
    x: number,
    y: number,
    periodX: number,
    seed: number,
): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);

    const a = hash2DWrap(ix, iy, periodX, seed);
    const b = hash2DWrap(ix + 1, iy, periodX, seed);
    const c = hash2DWrap(ix, iy + 1, periodX, seed);
    const d = hash2DWrap(ix + 1, iy + 1, periodX, seed);

    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbmWrap(
    u: number,
    v: number,
    baseFreqX: number,
    baseFreqY: number,
    octaves: number,
    seed: number,
): number {
    let sum = 0;
    let amp = 0.5;
    let norm = 0;
    let fx = baseFreqX;
    let fy = baseFreqY;
    for (let o = 0; o < octaves; o++) {
        sum +=
            amp *
            valueNoise2DWrap(u * fx, v * fy, Math.max(2, Math.round(fx)), seed + o * 131);
        norm += amp;
        amp *= 0.5;
        fx *= 2;
        fy *= 2;
    }
    return sum / norm;
}

function pointInPolygon(
    x: number,
    y: number,
    poly: readonly (readonly [number, number])[],
): boolean {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0];
        const yi = poly[i][1];
        const xj = poly[j][0];
        const yj = poly[j][1];
        const intersect =
            yi > y !== yj > y &&
            x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-7) + xi;
        if (intersect) inside = !inside;
    }
    return inside;
}

function gaussianSpot(
    lonDeg: number,
    latDeg: number,
    cLon: number,
    cLat: number,
    rx: number,
    ry: number,
): number {
    let dl = lonDeg - cLon;
    if (dl > 180) dl -= 360;
    if (dl < -180) dl += 360;
    const dx = dl / rx;
    const dy = (latDeg - cLat) / ry;
    const d2 = dx * dx + dy * dy;
    return d2 > 6 ? 0 : Math.exp(-d2);
}

/**
 * Exact forward 3D orthographic projection from planetary (lat, lon) onto Earth's
 * tilted, rotating screen sphere. Matches `createEarthRenderer`'s inverse transform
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

/**
 * Pre-bakes offline procedural equirectangular Earth atlases (continents, oceans,
 * turquoise continental shelves, lush forests, muted deserts, highland snow,
 * night-side urban constellations, and Coriolis-swirled atmospheric clouds) and
 * renders a tilted, prograde-rotating 3D globe with zero per-frame allocations.
 */
function createEarthRenderer(): EarthRenderer {
    const ATLAS_W = 512;
    const ATLAS_H = 256;
    const atlasCount = ATLAS_W * ATLAS_H;

    const albedoR = new Uint8Array(atlasCount);
    const albedoG = new Uint8Array(atlasCount);
    const albedoB = new Uint8Array(atlasCount);
    const waterMask = new Uint8Array(atlasCount);
    const nightLights = new Uint8Array(atlasCount);
    const cloudAtlas = new Uint8Array(atlasCount);

    // Step 1: Build organic land mask from real continent silhouettes + FBM coastline detail
    const landRaw = new Float32Array(atlasCount);
    for (let y = 0; y < ATLAS_H; y++) {
        const v = (y + 0.5) / ATLAS_H;
        const latDeg = 90 - v * 180;
        for (let x = 0; x < ATLAS_W; x++) {
            const u = (x + 0.5) / ATLAS_W;
            const lonDeg = u * 360 - 180;
            const idx = y * ATLAS_W + x;

            const warpLon = (fbmWrap(u, v, 8, 4, 3, 0x31a7) - 0.5) * 9.5;
            const warpLat = (fbmWrap(u, v, 8, 4, 3, 0x7b2d) - 0.5) * 6.8;
            let wLon = lonDeg + warpLon;
            if (wLon > 180) wLon -= 360;
            if (wLon < -180) wLon += 360;
            const wLat = Math.max(-89.5, Math.min(89.5, latDeg + warpLat));

            let isLand = wLat < -69.5 + (fbmWrap(u, v, 6, 3, 2, 0x11c9) - 0.5) * 6;
            if (!isLand) {
                for (let c = 0; c < EARTH_CONTINENTS.length; c++) {
                    if (pointInPolygon(wLon, wLat, EARTH_CONTINENTS[c])) {
                        isLand = true;
                        break;
                    }
                }
            }
            landRaw[idx] = isLand ? 1 : 0;
        }
    }

    // Step 2: Separable blur on landRaw to derive realistic coastal shelf bathymetry
    const blurA = new Float32Array(atlasCount);
    const blurB = new Float32Array(atlasCount);
    blurA.set(landRaw);
    for (let pass = 0; pass < 3; pass++) {
        for (let y = 0; y < ATLAS_H; y++) {
            const row = y * ATLAS_W;
            for (let x = 0; x < ATLAS_W; x++) {
                let acc = 0;
                for (let k = -3; k <= 3; k++) {
                    const sx = (x + k + ATLAS_W) % ATLAS_W;
                    acc += blurA[row + sx];
                }
                blurB[row + x] = acc / 7;
            }
        }
        for (let y = 0; y < ATLAS_H; y++) {
            for (let x = 0; x < ATLAS_W; x++) {
                let acc = 0;
                for (let k = -2; k <= 2; k++) {
                    const sy = Math.max(0, Math.min(ATLAS_H - 1, y + k));
                    acc += blurB[sy * ATLAS_W + x];
                }
                blurA[y * ATLAS_W + x] = acc / 5;
            }
        }
    }

    // Major real metropolitan night-light hubs (lonDeg, latDeg, rx, ry, intensity)
    const cityHubs: readonly [number, number, number, number, number][] = [
        [90.4, 23.8, 5.5, 4.2, 1.0], // Dhaka & Bengal Delta / Ganges Plain
        [77.2, 27.5, 8.5, 5.2, 0.95], // Northern India / Delhi
        [73.5, 18.8, 5.5, 5.0, 0.85], // Mumbai / Western India
        [10.5, 48.5, 14.0, 7.5, 1.0], // Western & Central Europe
        [37.5, 55.5, 7.0, 4.5, 0.72], // Moscow / Eastern Europe
        [31.2, 30.0, 4.2, 3.6, 0.92], // Nile Delta & Levant
        [52.5, 25.5, 6.2, 4.2, 0.8], // Arabian Gulf / Dubai
        [118.0, 32.5, 10.5, 7.2, 1.0], // Eastern China
        [136.5, 36.0, 5.5, 4.2, 1.0], // Japan & Korea
        [103.5, 10.5, 6.2, 6.5, 0.75], // SE Asia / Bangkok / Singapore
        [-77.0, 41.0, 11.5, 6.5, 1.0], // Toronto / Montreal / US East Coast
        [-118.5, 35.5, 6.5, 5.8, 0.9], // California / West Coast
        [-99.0, 20.5, 5.0, 4.5, 0.72], // Central Mexico
        [-46.5, -23.5, 6.2, 5.2, 0.82], // São Paulo / Rio
        [-58.5, -34.5, 4.5, 3.8, 0.7], // Buenos Aires
        [28.0, -26.0, 4.5, 3.8, 0.68], // Johannesburg
        [150.0, -34.0, 5.0, 4.0, 0.72], // Sydney / Melbourne
    ];

    // Coriolis spiral storm centers (lonDeg, latDeg, radiusDeg, hemisphereSign)
    const cyclones: readonly [number, number, number, number][] = [
        [-42, 44, 18, 1],
        [152, 34, 17, 1],
        [82, -34, 19, -1],
        [-138, -28, 17, -1],
    ];

    // Step 3: Populate biome albedo, ocean bathymetry, city lights & swirling cloud atlas
    for (let y = 0; y < ATLAS_H; y++) {
        const v = (y + 0.5) / ATLAS_H;
        const latDeg = 90 - v * 180;
        const absLat = Math.abs(latDeg);
        for (let x = 0; x < ATLAS_W; x++) {
            const u = (x + 0.5) / ATLAS_W;
            const lonDeg = u * 360 - 180;
            const idx = y * ATLAS_W + x;

            const isLand = landRaw[idx] > 0.5;
            const detail = fbmWrap(u, v, 14, 7, 4, 0x91e3);
            const moisture = fbmWrap(u, v, 7, 4, 3, 0x55a1);

            if (!isLand) {
                waterMask[idx] = 1;
                const shallow = clamp01(blurA[idx] * 2.15);
                const deepMix = 0.55 + detail * 0.45;
                // Abyssal sapphire-navy -> shallow coastal turquoise
                const rO = 9 + deepMix * 9 + shallow * 19;
                const gO = 28 + deepMix * 24 + shallow * 52;
                const bO = 56 + deepMix * 38 + shallow * 38;
                albedoR[idx] = Math.round(rO);
                albedoG[idx] = Math.round(gO);
                albedoB[idx] = Math.round(bO);
            } else {
                waterMask[idx] = 0;
                // Desert zones (Sahara, Arabia, Central Asia, Outback, SW Americas)
                const desert =
                    Math.max(
                        gaussianSpot(lonDeg, latDeg, 12, 23, 24, 10),
                        gaussianSpot(lonDeg, latDeg, 47, 23, 13, 8),
                        gaussianSpot(lonDeg, latDeg, 78, 42, 22, 8),
                        gaussianSpot(lonDeg, latDeg, 132, -25, 16, 8),
                        gaussianSpot(lonDeg, latDeg, -110, 32, 10, 7),
                    ) *
                    (0.7 + detail * 0.55);

                // Highland / mountain belts (Himalayas, Andes, Rockies)
                const mountain = Math.max(
                    gaussianSpot(lonDeg, latDeg, 86, 31, 14, 4.5),
                    gaussianSpot(lonDeg, latDeg, -70, -20, 4.5, 22),
                    gaussianSpot(lonDeg, latDeg, -114, 45, 7, 13),
                );

                const polarIce = smoothstep(
                    65 + (detail - 0.5) * 9,
                    75 + (detail - 0.5) * 7,
                    absLat,
                );

                // Base lush forest (emerald-pine) -> temperate grassland -> arid sandstone
                const forestLush = clamp01(
                    (1 - desert * 1.15) * (0.48 + moisture * 0.72),
                );
                let lr = 34 + (1 - forestLush) * 44 + detail * 16;
                let lg = 66 + forestLush * 24 + detail * 18;
                let lb = 39 + (1 - forestLush) * 14 + detail * 10;

                // Blend warm desert ochre (harmonizes with Moonlit Sand)
                const dW = clamp01(desert * 1.1);
                lr = lr * (1 - dW) + (136 + detail * 20) * dW;
                lg = lg * (1 - dW) + (118 + detail * 16) * dW;
                lb = lb * (1 - dW) + (86 + detail * 12) * dW;

                // Blend mountain ridges & soft highland snow
                const mW = clamp01(mountain * (0.65 + detail * 0.55));
                lr = lr * (1 - mW) + 148 * mW;
                lg = lg * (1 - mW) + 146 * mW;
                lb = lb * (1 - mW) + 142 * mW;

                // Blend polar ice cap (muted eye-safe ice, never stark white)
                const iW = clamp01(polarIce);
                albedoR[idx] = Math.round(lr * (1 - iW) + 188 * iW);
                albedoG[idx] = Math.round(lg * (1 - iW) + 196 * iW);
                albedoB[idx] = Math.round(lb * (1 - iW) + 206 * iW);

                // Urban night-light constellations (strictly on land)
                let city = 0;
                for (let h = 0; h < cityHubs.length; h++) {
                    const [cLon, cLat, rx, ry, mag] = cityHubs[h];
                    const g = gaussianSpot(lonDeg, latDeg, cLon, cLat, rx, ry) * mag;
                    if (g > city) city = g;
                }
                if (city > 0.08 && polarIce < 0.45) {
                    const sparkle = hash2DWrap(x, y, ATLAS_W, 0xc171);
                    const coastalBoost = blurA[idx] < 0.85 ? 1.25 : 0.88;
                    const cluster = fbmWrap(u, v, 32, 16, 2, 0x2c4b);
                    const lit =
                        sparkle > 0.44
                            ? clamp01(city * cluster * coastalBoost * 1.75)
                            : 0;
                    nightLights[idx] = Math.round(lit * 255);
                }
            }

            // Dynamic Coriolis-warped atmospheric cloud layer
            let cu = u + Math.sin(latDeg * 0.095) * 0.032;
            let cv = v;
            for (let s = 0; s < cyclones.length; s++) {
                const [sLon, sLat, sRad, hemi] = cyclones[s];
                let dl = lonDeg - sLon;
                if (dl > 180) dl -= 360;
                if (dl < -180) dl += 360;
                const dLat = latDeg - sLat;
                const dist = Math.hypot(dl, dLat);
                if (dist < sRad) {
                    const k = (1 - dist / sRad) * (1 - dist / sRad);
                    const swirl = k * 1.65 * hemi;
                    const cs = Math.cos(swirl);
                    const sn = Math.sin(swirl);
                    const rLon = dl * cs - dLat * sn;
                    const rLat = dl * sn + dLat * cs;
                    cu += (rLon - dl) / 360;
                    cv += (rLat - dLat) / 180;
                }
            }
            const wrappedU = ((cu % 1) + 1) % 1;
            const clampedV = Math.max(0.01, Math.min(0.99, cv));
            const cloudBase = fbmWrap(wrappedU, clampedV, 10, 6, 4, 0x4c10);
            const cloudBand =
                0.78 +
                0.22 * Math.cos((absLat - 5) * 0.09) +
                0.15 * Math.exp(-Math.pow((absLat - 48) / 14, 2));
            const density = smoothstep(0.49, 0.77, cloudBase * cloudBand);
            cloudAtlas[idx] = Math.round(density * 255);
        }
    }

    // Step 4: Precompute 3D tilted sphere pixel LUT (zero per-frame allocations)
    const size = 256;
    const cx = size * 0.5;
    const cy = size * 0.5;
    const r = 84;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const discCanvas = document.createElement("canvas");
    discCanvas.width = size;
    discCanvas.height = size;
    const dctx = discCanvas.getContext("2d");

    const minX = Math.max(0, Math.floor(cx - r - 2));
    const maxX = Math.min(size - 1, Math.ceil(cx + r + 2));
    const minY = Math.max(0, Math.floor(cy - r - 2));
    const maxY = Math.min(size - 1, Math.ceil(cy + r + 2));
    const boxW = maxX - minX + 1;
    const boxH = maxY - minY + 1;

    const outImg = dctx ? dctx.createImageData(boxW, boxH) : null;
    const outData = outImg ? outImg.data : new Uint8ClampedArray(boxW * boxH * 4);

    // Compact active pixel buffers (iterates ONLY over sphere pixels)
    const maxPixels = boxW * boxH;
    const actPixelIdx = new Int32Array(maxPixels);
    const actEdge = new Uint8Array(maxPixels);
    const actNx = new Float32Array(maxPixels);
    const actNy = new Float32Array(maxPixels);
    const actNz = new Float32Array(maxPixels);
    const actLatRow = new Int32Array(maxPixels);
    const actLonFrac = new Float32Array(maxPixels);
    let activeCount = 0;

    for (let py = 0; py < boxH; py++) {
        const dy = minY + py - cy;
        for (let px = 0; px < boxW; px++) {
            const dx = minX + px - cx;
            const dist = Math.hypot(dx, dy);
            if (dist > r + 1.1) continue;

            const edgeAlpha =
                dist <= r - 0.85
                    ? 1
                    : Math.max(0, Math.min(1, (r + 1.0 - dist) / 1.85));
            const edgeByte = Math.round(edgeAlpha * 255);
            if (edgeByte === 0) continue;

            const nx = Math.max(-1, Math.min(1, dx / r));
            const ny = Math.max(-1, Math.min(1, dy / r));
            const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));

            // Inverse transform: screen (+Y up = -ny) -> undo view tilt -> undo 23.44° obliquity
            const syUp = -ny;
            const y1 = syUp * EARTH_COS_V - nz * EARTH_SIN_V;
            const z1 = syUp * EARTH_SIN_V + nz * EARTH_COS_V;
            const x1 = nx;

            const pxLoc = x1 * EARTH_COS_O - y1 * EARTH_SIN_O;
            const pyLoc = x1 * EARTH_SIN_O + y1 * EARTH_COS_O;
            const pzLoc = z1;

            const lat = Math.asin(Math.max(-1, Math.min(1, pyLoc)));
            const lonScreen = Math.atan2(pxLoc, pzLoc); // -PI..PI

            const vLat = 0.5 - lat / Math.PI;
            const latRow = Math.max(
                0,
                Math.min(ATLAS_H - 1, Math.floor(vLat * ATLAS_H)),
            );

            actPixelIdx[activeCount] = (py * boxW + px) * 4;
            actEdge[activeCount] = edgeByte;
            actNx[activeCount] = nx;
            actNy[activeCount] = ny;
            actNz[activeCount] = nz;
            actLatRow[activeCount] = latRow * ATLAS_W;
            actLonFrac[activeCount] = lonScreen / (Math.PI * 2) + 0.5;
            activeCount++;
        }
    }

    const renderEarth = (
        rotAngle: number,
        cloudShift: number,
        sx: number,
        sy: number,
        sz: number,
        bloodDepth: number,
    ) => {
        if (!ctx || !dctx || !outImg) return;

        ctx.clearRect(0, 0, size, size);

        // Delicate outer Rayleigh atmospheric limb halo (soft, never washes out UI copy)
        const haloShiftX = sx * r * 0.14;
        const haloShiftY = sy * r * 0.14;
        const haloGrad = ctx.createRadialGradient(
            cx + haloShiftX,
            cy + haloShiftY,
            r * 0.88,
            cx + haloShiftX,
            cy + haloShiftY,
            r * 1.44,
        );
        if (bloodDepth > 0.05) {
            const mix = bloodDepth * 0.45;
            haloGrad.addColorStop(
                0,
                `rgba(${Math.round(92 + mix * 95)}, ${Math.round(156 - mix * 40)}, ${Math.round(218 - mix * 90)}, 0.30)`,
            );
            haloGrad.addColorStop(
                0.48,
                `rgba(${Math.round(54 + mix * 60)}, ${Math.round(108 - mix * 34)}, ${Math.round(176 - mix * 72)}, 0.10)`,
            );
        } else {
            haloGrad.addColorStop(0, "rgba(92, 158, 220, 0.28)");
            haloGrad.addColorStop(0.48, "rgba(52, 108, 174, 0.095)");
        }
        haloGrad.addColorStop(1, "rgba(28, 62, 118, 0)");
        ctx.fillStyle = haloGrad;
        ctx.fillRect(0, 0, size, size);

        // Blinn-Phong half-vector for solar ocean specular reflection (viewer = (0, 0, 1))
        const hx = sx;
        const hy = sy;
        const hz = sz + 1;
        const hMag = Math.hypot(hx, hy, hz) || 1;
        const nhx = hx / hMag;
        const nhy = hy / hMag;
        const nhz = hz / hMag;

        const rotFrac = rotAngle / (Math.PI * 2);
        const cloudFrac = cloudShift / (Math.PI * 2);
        const shadowShiftCols = Math.round(sx * 3.5);

        for (let i = 0; i < activeCount; i++) {
            const outIdx = actPixelIdx[i];
            const nx = actNx[i];
            const ny = actNy[i];
            const nz = actNz[i];
            const rowOffset = actLatRow[i];
            const baseLon = actLonFrac[i];

            // Prograde West -> East rotation: sample at (lonScreen - rotAngle)
            let uSurf = baseLon - rotFrac;
            uSurf -= Math.floor(uSurf);
            const colSurf = Math.floor(uSurf * ATLAS_W) & (ATLAS_W - 1);
            const surfIdx = rowOffset + colSurf;

            // Independent drifting atmospheric cloud layer
            let uCloud = baseLon - cloudFrac;
            uCloud -= Math.floor(uCloud);
            const colCloud = Math.floor(uCloud * ATLAS_W) & (ATLAS_W - 1);
            const cloudRaw = cloudAtlas[rowOffset + colCloud] / 255;

            // Cloud shadow offset slightly opposite Sun vector
            const colShadow = (colCloud - shadowShiftCols + ATLAS_W) & (ATLAS_W - 1);
            const cloudShadowRaw = cloudAtlas[rowOffset + colShadow] / 255;

            const dot = nx * sx + ny * sy + nz * sz;
            const dayMask = smoothstep(-0.1, 0.18, dot);
            const diffuse =
                dayMask * (0.28 + 0.72 * Math.pow(Math.max(0, dot), 0.72));
            const nightAmbient = 0.055 * (1 - dayMask);

            // Golden-amber twilight scattering band right along the day/night terminator
            const twilight =
                dot > -0.14 && dot < 0.2
                    ? Math.exp(-Math.pow((dot - 0.02) / 0.095, 2))
                    : 0;

            const shadowDim = 1 - cloudShadowRaw * 0.28 * dayMask;
            const lightFactor = (diffuse + nightAmbient) * shadowDim;

            let rOut = albedoR[surfIdx] * lightFactor;
            let gOut = albedoG[surfIdx] * lightFactor;
            let bOut = albedoB[surfIdx] * lightFactor;

            // Realistic Blinn-Phong solar specular glint strictly on sunlit open ocean
            if (waterMask[surfIdx] === 1 && dot > 0.02) {
                const ndh = Math.max(0, nx * nhx + ny * nhy + nz * nhz);
                const spec =
                    Math.pow(ndh, 24) *
                    0.46 *
                    dayMask *
                    (1 - cloudRaw * 0.85);
                rOut += spec * 212;
                gOut += spec * 204;
                bOut += spec * 188;
            }

            // Warm twilight atmospheric scatter onto surface
            if (twilight > 0.01) {
                const tw = twilight * (0.22 + bloodDepth * 0.14);
                rOut += tw * 165;
                gOut += tw * 94;
                bOut += tw * 46;
            }

            // Night-side urban constellations (muted amber-gold, hidden beneath thick clouds)
            if (dot < -0.02) {
                const nl = nightLights[surfIdx];
                if (nl > 0) {
                    const darkFactor = smoothstep(-0.02, -0.22, dot);
                    const cloudBlock = 1 - cloudRaw * 0.78;
                    const glow = (nl / 255) * darkFactor * cloudBlock * 0.92;
                    rOut += glow * 218;
                    gOut += glow * 172;
                    bOut += glow * 102;
                }
            }

            // Blend swirling atmospheric clouds over surface (softly capped — zero harsh white!)
            if (cloudRaw > 0.02) {
                const cAlpha = cloudRaw * 0.76;
                const cLight =
                    dayMask * (0.34 + 0.66 * Math.pow(Math.max(0, dot), 0.62)) +
                    0.045 * (1 - dayMask);
                const cR = 212 * cLight + twilight * 56;
                const cG = 214 * cLight + twilight * 28;
                const cB = 216 * cLight + twilight * 10;
                rOut = rOut * (1 - cAlpha) + cR * cAlpha;
                gOut = gOut * (1 - cAlpha) + cG * cAlpha;
                bOut = bOut * (1 - cAlpha) + cB * cAlpha;
            }

            // Thin Rayleigh cerulean atmospheric horizon limb glow (authentic orbital rim)
            if (nz < 0.42) {
                const fresnel = Math.pow((0.42 - nz) / 0.42, 2.2);
                const limbSun = 0.2 + 0.8 * dayMask;
                const rim = fresnel * limbSun * 0.78;
                const redRefract = bloodDepth * 0.45 * twilight;
                rOut += rim * (82 + redRefract * 130);
                gOut += rim * (146 + redRefract * 30);
                bOut += rim * (216 - redRefract * 80);
            }

            // Soft eye-safe ceiling (never hits stark 255 white glare)
            outData[outIdx] = Math.max(4, Math.min(228, Math.round(rOut)));
            outData[outIdx + 1] = Math.max(5, Math.min(228, Math.round(gOut)));
            outData[outIdx + 2] = Math.max(8, Math.min(230, Math.round(bOut)));
            outData[outIdx + 3] = actEdge[i];
        }

        dctx.putImageData(outImg, minX, minY);
        ctx.drawImage(discCanvas, 0, 0);
    };

    const sampleAtlas = (
        latRad: number,
        lonRad: number,
        rotAngle: number,
        cloudShift: number,
    ): { isWater: boolean; cloud: number } => {
        const vLat = 0.5 - latRad / Math.PI;
        const row = Math.max(
            0,
            Math.min(ATLAS_H - 1, Math.floor(vLat * ATLAS_H)),
        );
        let uSurf = lonRad / (Math.PI * 2) + 0.5;
        uSurf -= Math.floor(uSurf);
        const colSurf = Math.floor(uSurf * ATLAS_W) & (ATLAS_W - 1);

        let uCloud = uSurf + (rotAngle - cloudShift) / (Math.PI * 2);
        uCloud -= Math.floor(uCloud);
        const colCloud = Math.floor(uCloud * ATLAS_W) & (ATLAS_W - 1);

        const rowOff = row * ATLAS_W;
        return {
            isWater: waterMask[rowOff + colSurf] === 1,
            cloud: cloudAtlas[rowOff + colCloud] / 255,
        };
    };

    return { canvas, renderEarth, sampleAtlas };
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
        const earthRenderer = createEarthRenderer();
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
        // while browser reloads/refreshes NEVER reset the Moon, Earth, orbits, missions, or starfield.
        const cycleStartMs = getOrInitCycleStartMs();
        const getSessionElapsedSec = () =>
            Math.max(0, (Date.now() - cycleStartMs) * 0.001);
        const moonDayOverride = parseMoonDayOverride();
        const moonPreviewMode = parseMoonPreviewMode();
        const missionOverride = parseMissionOverride();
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

        const computeEarthAnchor = (elapsedSec: number): EarthAnchor => {
            const isCompact = width < 768;
            const scale = isCompact
                ? Math.max(0.38, Math.min(0.52, width / 920))
                : Math.max(0.78, Math.min(1.08, width / 1440));
            const discR = (isCompact ? 80 : 84) * scale;

            const baseX = isCompact ? width * 0.86 : width * 0.855;
            const baseY = isCompact ? height * 0.865 : height * 0.84;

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
            earthRenderer.renderEarth(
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
            const drawSize = 256 * spriteScale;

            ctx.save();
            ctx.globalAlpha = earth.isCompact ? 0.84 : 0.96;
            ctx.drawImage(
                earthRenderer.canvas,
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
                const atlasSample = earthRenderer.sampleAtlas(
                    latRad,
                    lonRad,
                    earth.rotAngle,
                    earth.cloudShift,
                );
                const aheadSample = earthRenderer.sampleAtlas(
                    (latNextDeg * Math.PI) / 180,
                    (lonNextDeg * Math.PI) / 180,
                    earth.rotAngle,
                    earth.cloudShift,
                );
                const behindSample = earthRenderer.sampleAtlas(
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
                const s = spriteScale * foreshorten;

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
            kind: "plume" | "rcs" | "sample" | "reentry",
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
         * Evaluates the live 3-Era x 5-Mission Space Exploration Story coupled to
         * real two-body Earth <-> Moon physics:
         * - Every mission lifts off from Planet Earth -> Gravity Turn -> LEO -> TLI Burn -> Vis-Viva Coast
         * - Era I (Missions 1-5): Apollo Lunar Program (Direct Express Landings, Orbit Touchdown, CSM+LEM)
         * - Era II (Missions 6-10): Lunar Gateway Micro-Station Docking & Direct Surface Outpost
         * - Era III (Missions 11-15): Artemis Deep Lunar + ONLY Mission 15 Dhumketu Comet Flyby
         * - Every mission returns via Vis-Viva Gravity Return -> Heat-Shield Reentry Plasma -> Earth Splashdown
         */
        const computeMissionState = (
            elapsedSec: number,
            moon: MoonAnchor,
            comet: CometAnchor,
            earth: EarthAnchor,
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
                parachuteDeploy: 0,
                earthSplashPulse: 0,
                earthSplashX: earth.x,
                earthSplashY: earth.y,
                earthLaunchFlash: 0,
                earthLaunchX: earth.x,
                earthLaunchY: earth.y,
                launchSiteName: "Earth Spaceport",
                stageSepPulse: 0,
                stageSepX: earth.x,
                stageSepY: earth.y,
                stageSepAngle: 0,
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

            const {
                entryPhi,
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
                rxMult * 1.22,
                ryMult * 1.22,
                orbitTilt,
                orbitDir,
            );

            // Real Earth-anchored OFF-CENTER FOCAL GRAVITY SPIRAL (Chandrayaan-3 / Apollo style!)
            // Earth sits at the close perigee focus while each loop stretches dramatically outward
            // toward the Moon before peeling off tangentially along a sweeping cislunar arc!
            const earthLaunchDir: -1 | 1 = profile.orbitDir;
            const earthToMoonAxis = Math.atan2(
                moon.y - earth.y,
                moon.x - earth.x,
            );
            const earthAxisAngle =
                earthToMoonAxis + profile.outboundLoft * 0.35;
            const earthPeriStart = 1.15;
            const earthPeriEnd = 1.18;
            const earthApoStart = 1.48;
            const earthApoEnd = earth.isCompact ? 2.28 : 2.95;

            // Exit at the upper-crest tangent of Earth's outermost spiral aimed cleanly toward Moon
            const earthExitM = earthLaunchDir === -1 ? 0.56 : -0.56;
            const earthSpiralTurns = 2 + (missionNumber % 2); // 2 or 3 dramatic expanding loops!
            const previewEarthSweep =
                earthLaunchDir * Math.PI * 2 * (earthSpiralTurns + 0.35);
            const previewEarthStartM = earthExitM - previewEarthSweep;
            const pLeoStart = evalFocalSpiral(
                earth,
                0,
                previewEarthStartM,
                previewEarthSweep,
                earthPeriStart,
                earthPeriEnd,
                earthApoStart,
                earthApoEnd,
                earthAxisAngle,
            );

            // Pick a VERIFIED LAND-BASED SPACEPORT visible on Earth's front hemisphere at mission start!
            // Rockets NEVER launch out of the open ocean — guaranteed !isWater + live planetary co-rotation.
            const missionElapsedInCycle = u * MISSION_DURATION_SEC;
            const rotRate =
                reducedMotion || earthLonOverride !== null
                    ? 0
                    : (Math.PI * 2) / EARTH_ROTATION_PERIOD_SEC;
            const earthAtLaunch: EarthAnchor = {
                ...earth,
                rotAngle: earth.rotAngle - missionElapsedInCycle * rotRate,
            };
            const earthAtSplash: EarthAnchor = {
                ...earth,
                rotAngle:
                    earth.rotAngle +
                    (MISSION_DURATION_SEC * 0.94 - missionElapsedInCycle) *
                        rotRate,
            };

            let padLatRad = (24 * Math.PI) / 180;
            let padLonRad = (90.2 * Math.PI) / 180;
            let padSiteName = "Continental Spaceport";
            let bestPadScore = -1e9;

            for (let i = 0; i < EARTH_SPACEPORTS.length; i++) {
                const sp = EARTH_SPACEPORTS[i];
                const latR = (sp.latDeg * Math.PI) / 180;
                const lonR = (sp.lonDeg * Math.PI) / 180;
                const surf = earthRenderer.sampleAtlas(
                    latR,
                    lonR,
                    earthAtLaunch.rotAngle,
                    earthAtLaunch.cloudShift,
                );
                if (surf.isWater) continue; // Strict land-only spaceport rule!

                const proj = projectLatLonToEarth(latR, lonR, earthAtLaunch);
                if (proj.nz < 0.28) continue;

                // Favor visible front-hemisphere spaceports smoothly rotated across missions
                const distToLeo =
                    Math.hypot(proj.x - pLeoStart.x, proj.y - pLeoStart.y) /
                    earth.discR;
                const variety =
                    ((i + missionNumber * 3) % EARTH_SPACEPORTS.length) * 0.04;
                const score =
                    proj.nz * 1.45 -
                    distToLeo * 0.42 +
                    (proj.sunDot > -0.1 ? 0.25 : 0) +
                    variety;
                if (score > bestPadScore) {
                    bestPadScore = score;
                    padLatRad = latR;
                    padLonRad = lonR;
                    padSiteName = sp.name;
                }
            }

            // Ironclad visible-continent fallback scan if Pacific center faces viewer
            if (bestPadScore < -1e8) {
                for (let latD = -54; latD <= 64; latD += 12) {
                    const latR = (latD * Math.PI) / 180;
                    for (let lonD = -180; lonD < 180; lonD += 12) {
                        const lonR = (lonD * Math.PI) / 180;
                        const surf = earthRenderer.sampleAtlas(
                            latR,
                            lonR,
                            earthAtLaunch.rotAngle,
                            earthAtLaunch.cloudShift,
                        );
                        if (surf.isWater) continue;
                        const proj = projectLatLonToEarth(
                            latR,
                            lonR,
                            earthAtLaunch,
                        );
                        if (proj.nz > 0.22 && proj.nz > bestPadScore) {
                            bestPadScore = proj.nz;
                            padLatRad = latR;
                            padLonRad = lonR;
                            padSiteName = "Continental Spaceport";
                        }
                    }
                }
            }

            // Project verified land spaceport LIVE so launchpad co-rotates with its continent!
            const padProj = projectLatLonToEarth(padLatRad, padLonRad, earth);
            const padX = padProj.x;
            const padY = padProj.y;
            const padNormX = padX - earth.x;
            const padNormY = padY - earth.y;
            const padNormLen = Math.hypot(padNormX, padNormY);
            // If spaceport sits near disc center, climb gently eastward/prograde; else radially outward
            const padAngle =
                padNormLen > earth.discR * 0.24
                    ? Math.atan2(padNormY, padNormX)
                    : -0.55;
            state.launchSiteName = padSiteName;

            // Place spiral insertion directly downstream of the verified continental spaceport
            // and expand outward across 2-3 dramatic off-center Keplerian loops around Earth!
            const rawStartM =
                padAngle - earthAxisAngle + earthLaunchDir * 0.45;
            let baseEarthDelta = earthExitM - rawStartM;
            if (earthLaunchDir === -1) {
                while (baseEarthDelta > -0.8) baseEarthDelta -= Math.PI * 2;
                while (baseEarthDelta < -Math.PI * 2.15)
                    baseEarthDelta += Math.PI * 2;
            } else {
                while (baseEarthDelta < 0.8) baseEarthDelta += Math.PI * 2;
                while (baseEarthDelta > Math.PI * 2.15)
                    baseEarthDelta -= Math.PI * 2;
            }
            const earthSpiralStartM = rawStartM;
            const earthSpiralSweepM =
                baseEarthDelta +
                earthLaunchDir * Math.PI * 2 * earthSpiralTurns;

            const pLeoInsert = evalFocalSpiral(
                earth,
                0,
                earthSpiralStartM,
                earthSpiralSweepM,
                earthPeriStart,
                earthPeriEnd,
                earthApoStart,
                earthApoEnd,
                earthAxisAngle,
            );
            const pEarthTli = evalFocalSpiral(
                earth,
                1,
                earthSpiralStartM,
                earthSpiralSweepM,
                earthPeriStart,
                earthPeriEnd,
                earthApoStart,
                earthApoEnd,
                earthAxisAngle,
            );

            // Earth return contracting focal gravity-capture spiral (2.55R -> 1.65R -> 1.16R -> Reentry!)
            const reentryDir: -1 | 1 = earthLaunchDir === -1 ? 1 : -1;
            const reentryAxisAngle =
                earthToMoonAxis - profile.returnLoft * 0.35;
            const earthCapEndM = reentryDir === -1 ? 2.25 : -2.25;
            const earthCapSweepM = reentryDir * Math.PI * 3.1; // 1.55 dramatic contracting capture spirals!
            const earthCapStartM = earthCapEndM - earthCapSweepM;
            const earthCapApoStart = earth.isCompact ? 2.05 : 2.55;
            const pCaptureEntry = evalFocalSpiral(
                earth,
                0,
                earthCapStartM,
                earthCapSweepM,
                1.24,
                1.14,
                earthCapApoStart,
                1.22,
                reentryAxisAngle,
            );
            const pAtmEntry = evalFocalSpiral(
                earth,
                1,
                earthCapStartM,
                earthCapSweepM,
                1.24,
                1.14,
                earthCapApoStart,
                1.22,
                reentryAxisAngle,
            );

            // Moon WIDE-TO-TIGHT 3-ring focal gravity capture spiral (3.1R -> 2.2R -> 1.38R!)
            const moonAxisAngle =
                earthToMoonAxis + Math.PI + profile.outboundLoft * 0.35;
            const moonCapPeriStart = moon.isCompact ? 1.78 : 2.05;
            const moonCapPeriEnd = 1.34;
            const moonCapApoStart = moon.isCompact ? 2.48 : 3.12;
            const moonCapApoEnd = 1.52;
            // Enter Moon's wide outermost capture ring on the Earth-facing tangent crest!
            const moonCapStartM = orbitDir === -1 ? -0.68 : 0.68;
            const moonCapTurns = 3 + (missionNumber % 2); // 3 or 4 wide-to-tight spiral loops!
            const moonCapSweepM = orbitDir * Math.PI * 2 * (moonCapTurns - 0.15);
            const pMoonCapIn = evalFocalSpiral(
                moon,
                0,
                moonCapStartM,
                moonCapSweepM,
                moonCapPeriStart,
                moonCapPeriEnd,
                moonCapApoStart,
                moonCapApoEnd,
                moonAxisAngle,
            );
            // Moon outward gravity-slingshot spiral back to Earth (1.34R -> 2.1R -> 2.9R!)
            const moonExitStartM = moonCapStartM + moonCapSweepM;
            const moonExitSweepM = orbitDir * Math.PI * 3.1; // 1.55 outward slingshot spirals!
            const pMoonSlingOut = evalFocalSpiral(
                moon,
                1,
                moonExitStartM,
                moonExitSweepM,
                moonCapPeriEnd,
                1.72,
                moonCapApoEnd,
                moon.isCompact ? 2.35 : 2.92,
                moonAxisAngle,
            );

            // Pick a VERIFIED OPEN-OCEAN SPLASHDOWN ZONE visible on Earth's front face at recovery time!
            // Ocean splashdown ripples NEVER appear over deserts or continents.
            let splashLatRad = (12 * Math.PI) / 180;
            let splashLonRad = (89 * Math.PI) / 180;
            let bestSplashScore = -1e9;

            for (let i = 0; i < EARTH_OCEAN_SPLASH_ZONES.length; i++) {
                const sz = EARTH_OCEAN_SPLASH_ZONES[i];
                const latR = (sz.latDeg * Math.PI) / 180;
                const lonR = (sz.lonDeg * Math.PI) / 180;
                const surf = earthRenderer.sampleAtlas(
                    latR,
                    lonR,
                    earthAtSplash.rotAngle,
                    earthAtSplash.cloudShift,
                );
                if (!surf.isWater) continue; // Strict ocean-only splashdown rule!

                const proj = projectLatLonToEarth(latR, lonR, earthAtSplash);
                if (proj.nz < 0.28) continue;

                const distToAtm =
                    Math.hypot(proj.x - pAtmEntry.x, proj.y - pAtmEntry.y) /
                    earth.discR;
                const score = proj.nz * 1.25 - distToAtm * 0.55;
                if (score > bestSplashScore) {
                    bestSplashScore = score;
                    splashLatRad = latR;
                    splashLonRad = lonR;
                }
            }

            if (bestSplashScore < -1e8) {
                for (let latD = -48; latD <= 48; latD += 12) {
                    const latR = (latD * Math.PI) / 180;
                    for (let lonD = -180; lonD < 180; lonD += 12) {
                        const lonR = (lonD * Math.PI) / 180;
                        const surf = earthRenderer.sampleAtlas(
                            latR,
                            lonR,
                            earthAtSplash.rotAngle,
                            earthAtSplash.cloudShift,
                        );
                        if (!surf.isWater) continue;
                        const proj = projectLatLonToEarth(
                            latR,
                            lonR,
                            earthAtSplash,
                        );
                        if (proj.nz > 0.26 && proj.nz > bestSplashScore) {
                            bestSplashScore = proj.nz;
                            splashLatRad = latR;
                            splashLonRad = lonR;
                        }
                    }
                }
            }

            // Project verified ocean recovery site LIVE so splashdown tracks real ocean water!
            const splashProj = projectLatLonToEarth(
                splashLatRad,
                splashLonRad,
                earth,
            );
            const splashX = splashProj.x;
            const splashY = splashProj.y;

            // Compute smooth parachute handoff point above the verified ocean splashdown zone
            const chuteMidX =
                splashX + (pAtmEntry.x - splashX) * 0.28 + pAtmEntry.tx * earth.discR * 0.12;
            const chuteMidY =
                splashY + (pAtmEntry.y - splashY) * 0.28 + pAtmEntry.ty * earth.discR * 0.12;
            const pChute = {
                x: chuteMidX,
                y: chuteMidY,
                tx:
                    (splashX - chuteMidX) /
                    (Math.hypot(splashX - chuteMidX, splashY - chuteMidY) || 1),
                ty:
                    (splashY - chuteMidY) /
                    (Math.hypot(splashX - chuteMidX, splashY - chuteMidY) || 1),
            };

            const cislunarSpan = Math.hypot(
                pEarthTli.x - moon.x,
                pEarthTli.y - moon.y,
            );
            const outHandle = Math.min(cislunarSpan * 0.28, moon.discR * 3.8);
            const retHandle = Math.min(cislunarSpan * 0.26, moon.discR * 3.6);

            /**
             * Unified Earth-anchored departure with multi-orbit Oberth gravity raising:
             * 0.00..0.11: Radial Liftoff, Gravity Turn & Stage-1 Booster Separation
             * 0.11..0.56: 2 to 3 FULL Keplerian Earth Orbit-Raising Spirals + Perigee Oberth Burns -> TLI
             * 0.56..1.00: Two-Body Vis-Viva Cislunar Transfer -> Lunar Capture / Direct Approach
             */
            const runEarthDeparture = (
                localU: number,
                targetX: number,
                targetY: number,
                cp2X: number,
                cp2Y: number,
                arrivalMode: "loi" | "prograde" | "direct",
                directRadialOut = 0,
            ): CraftRenderState => {
                if (localU < 0.11) {
                    const t = clamp01(localU / 0.11);
                    const climbEase = t * t * (2.2 - 1.2 * t);
                    const pt = evalCubicBezier(
                        padX,
                        padY,
                        padX + Math.cos(padAngle) * earth.discR * 0.34,
                        padY + Math.sin(padAngle) * earth.discR * 0.34,
                        pLeoInsert.x - pLeoInsert.tx * earth.discR * 0.32,
                        pLeoInsert.y - pLeoInsert.ty * earth.discR * 0.32,
                        pLeoInsert.x,
                        pLeoInsert.y,
                        clamp01(climbEase),
                    );
                    state.x = pt.x;
                    state.y = pt.y;
                    state.zDepth = 1;
                    state.alpha = smoothstep(0.0, 0.14, t);
                    state.angle = lerpAngle(
                        padAngle,
                        Math.atan2(pt.vy, pt.vx),
                        smoothstep(0.08, 0.78, t),
                    );
                    state.burnStrength = 0.62 + 0.38 * Math.sin(t * Math.PI);
                    state.earthLaunchFlash =
                        t < 0.5 ? Math.sin((t / 0.5) * Math.PI) : 0;
                    state.earthLaunchX = padX;
                    state.earthLaunchY = padY;
                    // Realistic Stage-1 Booster Separation at upper atmosphere before LEO insertion
                    if (t > 0.72) {
                        const sepT = (t - 0.72) / 0.28;
                        state.stageSepPulse = 1 - sepT;
                        const backAng = state.angle + Math.PI;
                        state.stageSepX =
                            pt.x +
                            Math.cos(backAng) * (6 + sepT * 14) * craftScale;
                        state.stageSepY =
                            pt.y +
                            Math.sin(backAng) * (6 + sepT * 14) * craftScale;
                        state.stageSepAngle = state.angle + sepT * 1.4;
                    }
                    state.phaseName = "EARTH_LIFTOFF";
                    return state;
                }

                if (localU < 0.56) {
                    const t = clamp01((localU - 0.11) / 0.45);
                    // True Keplerian off-center focal spiral around Earth:
                    // Perigee stays pinned close to Earth while Apogee stretches dramatically outward!
                    const sp = evalFocalSpiral(
                        earth,
                        t,
                        earthSpiralStartM,
                        earthSpiralSweepM,
                        earthPeriStart,
                        earthPeriEnd,
                        earthApoStart,
                        earthApoEnd,
                        earthAxisAngle,
                    );
                    state.x = sp.x;
                    state.y = sp.y;
                    state.zDepth = sp.zDepth;
                    state.angle = Math.atan2(sp.ty, sp.tx);
                    if (t > 0.88) {
                        // Full Trans-Lunar Injection (TLI) burn peeling off outermost spiral!
                        state.burnStrength = smoothstep(0.88, 1.0, t) * 0.98;
                        state.phaseName = "TLI_BURN";
                    } else {
                        // Crisp Oberth perigee boost burns as rocket whips closely past Earth!
                        state.burnStrength =
                            sp.perigeePulse > 0.55
                                ? ((sp.perigeePulse - 0.55) / 0.45) * 0.72
                                : 0;
                        state.phaseName = "EARTH_LEO";
                    }
                    return state;
                }

                const cT = clamp01((localU - 0.56) / 0.44);
                const eased = visVivaOutboundEase(cT);
                const tliHandle = Math.min(cislunarSpan * 0.32, earth.discR * 3.4);
                const cp1X =
                    pEarthTli.x +
                    pEarthTli.tx * tliHandle +
                    profile.outboundLoft * width * 0.04;
                const cp1Y =
                    pEarthTli.y +
                    pEarthTli.ty * tliHandle +
                    profile.outboundLoft * height * 0.12;

                const pt = evalCubicBezier(
                    pEarthTli.x,
                    pEarthTli.y,
                    cp1X,
                    cp1Y,
                    cp2X,
                    cp2Y,
                    targetX,
                    targetY,
                    eased,
                );
                const prograde = Math.atan2(pt.vy, pt.vx);
                state.x = pt.x;
                state.y = pt.y;
                state.zDepth = 1;

                if (arrivalMode === "direct") {
                    if (cT < 0.2) {
                        state.angle = prograde;
                        state.burnStrength = (1 - cT / 0.2) * 0.94;
                        state.phaseName = "TLI_BURN";
                    } else if (cT < 0.72) {
                        state.angle = prograde;
                        state.phaseName = "DIRECT_APPROACH";
                    } else {
                        const flipT = smoothstep(0.72, 1.0, cT);
                        state.angle = lerpAngle(
                            prograde,
                            directRadialOut,
                            flipT,
                        );
                        state.rcsPulse = Math.sin(flipT * Math.PI);
                        state.phaseName = "DIRECT_APPROACH";
                    }
                    return state;
                }

                if (arrivalMode === "loi") {
                    if (cT < 0.22) {
                        state.angle = prograde;
                        state.burnStrength = (1 - cT / 0.22) * 0.94;
                        state.phaseName = "TLI_BURN";
                    } else if (cT < 0.74) {
                        state.angle = prograde;
                        state.phaseName = "COAST";
                    } else if (cT < 0.87) {
                        const flipT = smoothstep(0.74, 0.87, cT);
                        state.angle = prograde + Math.PI * flipT;
                        state.rcsPulse = Math.sin(flipT * Math.PI);
                        state.phaseName = "COAST";
                    } else {
                        const loiT = (cT - 0.87) / 0.13;
                        state.angle = prograde + Math.PI;
                        state.burnStrength = Math.sin(loiT * Math.PI) * 0.76;
                        state.phaseName = "LOI_BURN";
                    }
                    return state;
                }

                // Prograde transfer (Gateway rendezvous & Mission 15 slingshot)
                state.angle = prograde;
                if (cT < 0.22) {
                    state.burnStrength = (1 - cT / 0.22) * 0.92;
                    state.phaseName = "TLI_BURN";
                } else {
                    state.phaseName = "COAST";
                }
                return state;
            };

            /**
             * Unified Earth-anchored return with gravitational capture & aerobraking orbit:
             * 0.00..0.46: Vis-Viva Gravity Return plunging into Earth's deep gravity well
             * 0.46..0.72: 1 FULL Keplerian Earth Gravity-Capture / Aerobraking Spiral + Retrograde Flip
             * 0.72..0.89: Atmospheric Entry Interface, Aerodynamic Drag & Bow-Shock Plasma
             * 0.89..1.00: Drogue/Main Parachute Descent & Expanding Open-Ocean Splashdown Ripple
             */
            const runEarthReturn = (
                localU: number,
                startX: number,
                startY: number,
                cp1X: number,
                cp1Y: number,
                isDirectLift = false,
                directLiftAngle = 0,
                directSiteAngle = 0,
            ): CraftRenderState => {
                const capHandle = Math.min(cislunarSpan * 0.26, earth.discR * 2.9);
                const retCp2X =
                    pCaptureEntry.x -
                    pCaptureEntry.tx * capHandle -
                    profile.returnLoft * width * 0.04;
                const retCp2Y =
                    pCaptureEntry.y -
                    pCaptureEntry.ty * capHandle -
                    profile.returnLoft * height * 0.11;

                if (localU < 0.44) {
                    const cT = clamp01(localU / 0.44);
                    const eased = visVivaReturnEase(cT);
                    const pt = evalCubicBezier(
                        startX,
                        startY,
                        cp1X,
                        cp1Y,
                        retCp2X,
                        retCp2Y,
                        pCaptureEntry.x,
                        pCaptureEntry.y,
                        eased,
                    );
                    const prograde = Math.atan2(pt.vy, pt.vx);
                    state.x = pt.x;
                    state.y = pt.y;
                    state.zDepth = 1;

                    if (isDirectLift && cT < 0.34) {
                        state.angle = lerpAngle(
                            directLiftAngle,
                            prograde,
                            smoothstep(0.06, 0.34, cT),
                        );
                        state.landingGear = 1 - smoothstep(0.02, 0.16, cT);
                        state.burnStrength =
                            0.5 + 0.5 * Math.sin((cT / 0.34) * Math.PI);
                        state.surfaceDust =
                            cT < 0.14 ? (1 - cT / 0.14) * 0.92 : 0;
                        state.dustSiteAngle = directSiteAngle;
                        state.phaseName = "DIRECT_LIFTOFF";
                    } else if (cT < 0.24 && !isDirectLift) {
                        state.angle = prograde;
                        state.burnStrength = (1 - cT / 0.24) * 0.94;
                        state.phaseName = "SLINGSHOT_BURN";
                    } else {
                        state.angle = prograde;
                        state.phaseName = "EARTH_RETURN";
                    }
                    return state;
                }

                if (localU < 0.74) {
                    // 1.55 dramatic contracting Keplerian gravity-capture spirals around Earth!
                    const aT = clamp01((localU - 0.44) / 0.3);
                    const sp = evalFocalSpiral(
                        earth,
                        aT,
                        earthCapStartM,
                        earthCapSweepM,
                        1.24,
                        1.14,
                        earthCapApoStart,
                        1.22,
                        reentryAxisAngle,
                    );
                    const prograde = Math.atan2(sp.ty, sp.tx);
                    state.x = sp.x;
                    state.y = sp.y;
                    state.zDepth = sp.zDepth;
                    // Retrograde heat-shield slew near end of capture spiral
                    if (aT > 0.78) {
                        const flipT = smoothstep(0.78, 1.0, aT);
                        state.angle = prograde + Math.PI * flipT;
                        state.rcsPulse = Math.sin(flipT * Math.PI) * 0.85;
                    } else {
                        state.angle = prograde;
                    }
                    // Faint upper-atmosphere grazing ionization shimmer near end of aerobraking loop
                    state.reentryGlow =
                        aT > 0.84 ? smoothstep(0.84, 1.0, aT) * 0.28 : 0;
                    state.phaseName = "EARTH_RETURN";
                    return state;
                }

                if (localU < 0.89) {
                    const rT = clamp01((localU - 0.74) / 0.15);
                    // Aerodynamic drag visibly decelerates capsule through dense atmosphere
                    const dragEase = 1 - Math.pow(1 - rT, 2.05);
                    const pt = evalCubicBezier(
                        pAtmEntry.x,
                        pAtmEntry.y,
                        pAtmEntry.x + pAtmEntry.tx * earth.discR * 0.34,
                        pAtmEntry.y + pAtmEntry.ty * earth.discR * 0.34,
                        pChute.x - pChute.tx * earth.discR * 0.24,
                        pChute.y - pChute.ty * earth.discR * 0.24,
                        pChute.x,
                        pChute.y,
                        dragEase,
                    );
                    state.x = pt.x;
                    state.y = pt.y;
                    state.zDepth = 1;
                    // Heat-shield forward (retrograde) facing incoming hypersonic airflow
                    state.angle = Math.atan2(pt.vy, pt.vx) + Math.PI;
                    state.reentryGlow = 0.28 + 0.72 * Math.sin(rT * Math.PI);
                    state.phaseName = "EARTH_REENTRY";
                    return state;
                }

                // Drogue/main parachute descent & verified open-ocean splashdown ripple on Earth
                const sT = clamp01((localU - 0.89) / 0.11);
                const chuteEase = 1 - Math.pow(1 - sT, 1.7);
                state.x = pChute.x + (splashX - pChute.x) * chuteEase;
                state.y = pChute.y + (splashY - pChute.y) * chuteEase;
                state.zDepth = 1;
                state.angle =
                    Math.atan2(splashY - pChute.y, splashX - pChute.x) +
                    Math.PI;
                state.parachuteDeploy =
                    sT < 0.68 ? Math.sin((sT / 0.68) * Math.PI) : 0;
                state.earthSplashPulse =
                    sT > 0.48 ? (sT - 0.48) / 0.52 : 0;
                state.earthSplashX = splashX;
                state.earthSplashY = splashY;
                state.alpha = 1 - smoothstep(0.54, 0.96, sT);
                state.phaseName = "EARTH_SPLASHDOWN";
                return state;
            };

            const moonCapCp2X = pMoonCapIn.x - pMoonCapIn.tx * outHandle;
            const moonCapCp2Y = pMoonCapIn.y - pMoonCapIn.ty * outHandle;
            const moonOutCp1X = pMoonSlingOut.x + pMoonSlingOut.tx * retHandle;
            const moonOutCp1Y = pMoonSlingOut.y + pMoonSlingOut.ty * retHandle;

            const tliCp2X = pEntry.x - pEntry.tx * outHandle;
            const tliCp2Y = pEntry.y - pEntry.ty * outHandle;

            /**
             * Reusable Wide-to-Tight 3-Ring Moon Gravity Capture Spiral + LEM + Outward Slingshot:
             * - 0.00..0.72: Spirals inward from 3.12R -> 2.2R -> 1.34R across 3-4 Keplerian loops
             *   while deploying, landing, and redocking the gold-foil Apollo LEM
             * - 0.72..1.00: Spirals outward from 1.34R -> 2.1R -> 2.92R via perilune Oberth slingshots
             */
            const runMoonSpiralWithLem = (localU: number): CraftRenderState => {
                if (localU < 0.72) {
                    const capU = clamp01(localU / 0.72);
                    const sp = evalFocalSpiral(
                        moon,
                        capU,
                        moonCapStartM,
                        moonCapSweepM,
                        moonCapPeriStart,
                        moonCapPeriEnd,
                        moonCapApoStart,
                        moonCapApoEnd,
                        moonAxisAngle,
                    );
                    const prograde = Math.atan2(sp.ty, sp.tx);
                    const flipBack = smoothstep(0.0, 0.08, capU);
                    state.x = sp.x;
                    state.y = sp.y;
                    state.zDepth = sp.zDepth;
                    state.angle = prograde + Math.PI * (1 - flipBack);
                    state.rcsPulse =
                        flipBack > 0.04 && flipBack < 0.95
                            ? Math.sin(flipBack * Math.PI) * 0.65
                            : 0;
                    state.burnStrength =
                        capU > 0.12 && sp.perigeePulse > 0.68
                            ? ((sp.perigeePulse - 0.68) / 0.32) * 0.52
                            : 0;
                    state.phaseName = "LUNAR_ORBIT";

                    // Deploy gold-foil Apollo LEM once spiral has tightened close to the Moon
                    if (capU >= 0.42 && capU <= 0.96) {
                        const pSep = evalFocalSpiral(
                            moon,
                            0.42,
                            moonCapStartM,
                            moonCapSweepM,
                            moonCapPeriStart,
                            moonCapPeriEnd,
                            moonCapApoStart,
                            moonCapApoEnd,
                            moonAxisAngle,
                        );
                        const pDock = evalFocalSpiral(
                            moon,
                            0.96,
                            moonCapStartM,
                            moonCapSweepM,
                            moonCapPeriStart,
                            moonCapPeriEnd,
                            moonCapApoStart,
                            moonCapApoEnd,
                            moonAxisAngle,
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
                        if (capU < 0.6) {
                            const dT = smoothstep(0.42, 0.6, capU);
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
                        } else if (capU < 0.78) {
                            const sT = (capU - 0.6) / 0.18;
                            state.lemX = lemLandX;
                            state.lemY = lemLandY;
                            state.lemAngle = lemSiteAngle;
                            state.lemBurn = 0;
                            state.lemSurfaceGlow = Math.sin(sT * Math.PI);
                            state.dustSiteAngle = lemSiteAngle;
                            state.phaseName = "LUNAR_SURFACE";
                        } else {
                            const aT = smoothstep(0.78, 0.96, capU);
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
                    return state;
                }

                // Outward perilune gravity-slingshot spiral (1.34R -> 2.1R -> 2.92R!)
                const outU = clamp01((localU - 0.72) / 0.28);
                const sp = evalFocalSpiral(
                    moon,
                    outU,
                    moonExitStartM,
                    moonExitSweepM,
                    moonCapPeriEnd,
                    1.72,
                    moonCapApoEnd,
                    moon.isCompact ? 2.35 : 2.92,
                    moonAxisAngle,
                );
                state.x = sp.x;
                state.y = sp.y;
                state.zDepth = sp.zDepth;
                state.angle = Math.atan2(sp.ty, sp.tx);
                if (outU > 0.78) {
                    state.burnStrength = smoothstep(0.78, 1.0, outU) * 0.98;
                    state.phaseName = "SLINGSHOT_BURN";
                } else {
                    state.burnStrength =
                        sp.perigeePulse > 0.58
                            ? ((sp.perigeePulse - 0.58) / 0.42) * 0.72
                            : 0;
                    state.phaseName = "LUNAR_ORBIT";
                }
                return state;
            };

            // Reusable Direct-to-Moon Express Landing sequence (zero lunar orbit:
            // Earth liftoff -> LEO -> Vis-Viva transfer -> direct retro-burn touchdown ->
            // lunar regolith dust -> surface beacon -> vertical liftoff -> Earth reentry & splashdown!)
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

                if (u < 0.4) {
                    const localU = u / 0.4;
                    const dCp2X =
                        hoverX + Math.cos(dRadialOut) * moon.discR * 1.65;
                    const dCp2Y =
                        hoverY +
                        Math.sin(dRadialOut) * moon.discR * 1.65 +
                        profile.outboundLoft * height * 0.14;
                    return runEarthDeparture(
                        localU,
                        hoverX,
                        hoverY,
                        dCp2X,
                        dCp2Y,
                        "direct",
                        dRadialOut,
                    );
                }

                if (u < 0.52) {
                    // Powered direct retro-descent ("suicide burn") with lunar regolith dust kick-up
                    const dT = smoothstep(0.4, 0.52, u);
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

                if (u < 0.62) {
                    // Calm touchdown pause on the Moon with warm surface beacon glint
                    const sT = (u - 0.52) / 0.1;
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

                // Direct vertical ascent off Moon -> Vis-Viva return -> Earth Aerobraking & Splashdown!
                const localU = (u - 0.62) / 0.34;
                const liftCp1X =
                    dLandX + Math.cos(dRadialOut) * moon.discR * 2.15;
                const liftCp1Y =
                    dLandY + Math.sin(dRadialOut) * moon.discR * 2.15;
                return runEarthReturn(
                    localU,
                    dLandX,
                    dLandY,
                    liftCp1X,
                    liftCp1Y,
                    true,
                    dRadialOut,
                    directSiteAngle,
                );
            };

            // =================================================================
            // ERA I (Missions 1..5): APOLLO LUNAR PROGRAM
            // - Mission 1: Multi-Orbit Earth Raising -> Direct Express Moon Landing
            // - Mission 2: 2-3 Earth Orbits -> 2 Moon Gravity Orbits -> Touchdown -> Moon Slingshot
            // - Missions 3, 4, 5: 2-3 Earth Orbits -> 3-4 Keplerian Moon Orbits + Apollo LEM
            // =================================================================
            if (eraIdx === 0) {
                if (missionInEra === 1) {
                    return runDirectExpressLanding();
                }

                const isDirectLanding = missionInEra === 2;

                if (u < 0.32) {
                    return runEarthDeparture(
                        u / 0.32,
                        pMoonCapIn.x,
                        pMoonCapIn.y,
                        moonCapCp2X,
                        moonCapCp2Y,
                        "loi",
                    );
                }

                if (isDirectLanding && u < 0.74) {
                    // Mission 2: Wide-to-tight 2.5-ring Moon capture spiral -> touchdown -> outward slingshot spiral!
                    const m2SweepM = orbitDir * Math.PI * 5.2;
                    const pApproach = evalFocalSpiral(
                        moon,
                        1,
                        moonCapStartM,
                        m2SweepM,
                        moonCapPeriStart,
                        1.36,
                        moonCapApoStart,
                        1.48,
                        moonAxisAngle,
                    );
                    const m2SiteAngle =
                        Math.atan2(pApproach.y - moon.y, pApproach.x - moon.x) +
                        orbitDir * 0.24;
                    const m2LandX =
                        moon.x + Math.cos(m2SiteAngle) * craftTouchdownR;
                    const m2LandY =
                        moon.y + Math.sin(m2SiteAngle) * craftTouchdownR;
                    const m2RadialOut = m2SiteAngle;
                    const m2ExitStartM = moonCapStartM + m2SweepM;
                    const m2ExitSweepM = orbitDir * Math.PI * 3.1;
                    const pM2LiftTarget = evalFocalSpiral(
                        moon,
                        0,
                        m2ExitStartM,
                        m2ExitSweepM,
                        1.36,
                        1.72,
                        1.48,
                        moon.isCompact ? 2.35 : 2.92,
                        moonAxisAngle,
                    );

                    if (u < 0.5) {
                        const localU = (u - 0.32) / 0.18;
                        const sp = evalFocalSpiral(
                            moon,
                            localU,
                            moonCapStartM,
                            m2SweepM,
                            moonCapPeriStart,
                            1.36,
                            moonCapApoStart,
                            1.48,
                            moonAxisAngle,
                        );
                        const prograde = Math.atan2(sp.ty, sp.tx);
                        const flipBack = smoothstep(0.0, 0.12, localU);
                        state.x = sp.x;
                        state.y = sp.y;
                        state.zDepth = sp.zDepth;
                        state.angle = prograde + Math.PI * (1 - flipBack);
                        state.burnStrength =
                            localU > 0.14 && sp.perigeePulse > 0.65
                                ? ((sp.perigeePulse - 0.65) / 0.35) * 0.55
                                : 0;
                        state.rcsPulse =
                            flipBack > 0.05 && flipBack < 0.95
                                ? Math.sin(flipBack * Math.PI) * 0.65
                                : 0;
                        state.phaseName = "LUNAR_ORBIT";
                        return state;
                    }

                    if (u < 0.57) {
                        const dT = smoothstep(0.5, 0.57, u);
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
                        const sT = (u - 0.57) / 0.06;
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

                    if (u < 0.67) {
                        const aT = smoothstep(0.63, 0.67, u);
                        const liftCp1X =
                            m2LandX + Math.cos(m2RadialOut) * moon.discR * 0.75;
                        const liftCp1Y =
                            m2LandY + Math.sin(m2RadialOut) * moon.discR * 0.75;
                        const liftCp2X =
                            pM2LiftTarget.x - pM2LiftTarget.tx * moon.discR * 0.6;
                        const liftCp2Y =
                            pM2LiftTarget.y - pM2LiftTarget.ty * moon.discR * 0.6;
                        const pt = evalCubicBezier(
                            m2LandX,
                            m2LandY,
                            liftCp1X,
                            liftCp1Y,
                            liftCp2X,
                            liftCp2Y,
                            pM2LiftTarget.x,
                            pM2LiftTarget.y,
                            aT,
                        );
                        state.x = pt.x;
                        state.y = pt.y;
                        state.zDepth = 1;
                        state.angle = lerpAngle(
                            m2RadialOut,
                            Math.atan2(pt.vy, pt.vx),
                            smoothstep(0.14, 0.85, aT),
                        );
                        state.burnStrength = 0.55 + 0.45 * Math.sin(aT * Math.PI);
                        state.landingGear = 1 - smoothstep(0.04, 0.32, aT);
                        state.surfaceDust =
                            aT < 0.25 ? (1 - aT / 0.25) * 0.9 : 0;
                        state.dustSiteAngle = m2SiteAngle;
                        state.phaseName = "LEM_ASCENT";
                        return state;
                    }

                    // Expanding outward gravity-slingshot spiral around Moon (1.36R -> 2.92R!)
                    const slT = clamp01((u - 0.67) / 0.07);
                    const sp = evalFocalSpiral(
                        moon,
                        slT,
                        m2ExitStartM,
                        m2ExitSweepM,
                        1.36,
                        1.72,
                        1.48,
                        moon.isCompact ? 2.35 : 2.92,
                        moonAxisAngle,
                    );
                    state.x = sp.x;
                    state.y = sp.y;
                    state.zDepth = sp.zDepth;
                    state.angle = Math.atan2(sp.ty, sp.tx);
                    state.burnStrength =
                        slT > 0.72
                            ? smoothstep(0.72, 1.0, slT) * 0.98
                            : sp.perigeePulse > 0.6
                              ? ((sp.perigeePulse - 0.6) / 0.4) * 0.68
                              : 0;
                    state.phaseName =
                        slT > 0.72 ? "SLINGSHOT_BURN" : "LUNAR_ORBIT";
                    return state;
                }

                if (!isDirectLanding && u < 0.74) {
                    return runMoonSpiralWithLem((u - 0.32) / 0.42);
                }

                // Exit smoothly from Moon's outward slingshot spiral -> Earth Capture Spiral & Splashdown!
                if (isDirectLanding) {
                    const m2Out = evalFocalSpiral(
                        moon,
                        1,
                        moonCapStartM + orbitDir * Math.PI * 5.2,
                        orbitDir * Math.PI * 3.1,
                        1.36,
                        1.72,
                        1.48,
                        moon.isCompact ? 2.35 : 2.92,
                        moonAxisAngle,
                    );
                    return runEarthReturn(
                        (u - 0.74) / 0.22,
                        m2Out.x,
                        m2Out.y,
                        m2Out.x + m2Out.tx * retHandle,
                        m2Out.y + m2Out.ty * retHandle,
                    );
                }
                return runEarthReturn(
                    (u - 0.74) / 0.22,
                    pMoonSlingOut.x,
                    pMoonSlingOut.y,
                    moonOutCp1X,
                    moonOutCp1Y,
                );
            }

            // =================================================================
            // ERA II (Missions 6..10): LUNAR GATEWAY STATION & SURFACE RESUPPLY
            // - Mission 8 (3/5): Multi-Orbit Earth Raising -> Direct Surface Outpost Landing
            // - Missions 6, 7, 9, 10: 2-3 Earth Orbits -> 2 Phasing Moon Orbits -> Gateway Dock -> 1.5 Slingshot Orbits
            // =================================================================
            if (eraIdx === 1) {
                if (missionInEra === 3) {
                    return runDirectExpressLanding();
                }

                // 2.5 FULL wide-to-tight phasing gravity spirals catching up to Lunar Gateway!
                const gwOuterScale = moon.isCompact ? 1.32 : 1.56;
                const gwRendezvousStartPhi = gatewayPhi + Math.PI * 5.2;
                const pGwApproach = evalLunarOrbit(
                    moon,
                    gwRendezvousStartPhi,
                    1.9 * gwOuterScale,
                    1.32 * gwOuterScale,
                );

                if (u < 0.32) {
                    const gCp2X = pGwApproach.x - pGwApproach.tx * outHandle;
                    const gCp2Y = pGwApproach.y - pGwApproach.ty * outHandle;
                    return runEarthDeparture(
                        u / 0.32,
                        pGwApproach.x,
                        pGwApproach.y,
                        gCp2X,
                        gCp2Y,
                        "prograde",
                    );
                }

                if (u < 0.5) {
                    // 2.5 FULL wide-to-tight Keplerian phasing spirals onto Gateway's ring!
                    const localU = (u - 0.32) / 0.18;
                    const { phi: phasePhi, perigeePulse } = evalKeplerSweep(
                        localU,
                        gwRendezvousStartPhi,
                        gatewayPhi - gwRendezvousStartPhi,
                        0.26,
                    );
                    const spiralScale =
                        gwOuterScale -
                        (gwOuterScale - 1) * smoothstep(0.0, 0.88, localU);
                    const orb = evalLunarOrbit(
                        moon,
                        phasePhi,
                        1.9 * spiralScale,
                        1.32 * spiralScale,
                    );
                    const dockOffset =
                        7.5 * craftScale * smoothstep(0.7, 1.0, localU);
                    state.x = orb.x - orb.tx * dockOffset;
                    state.y = orb.y - orb.ty * dockOffset;
                    state.zDepth = orb.zDepth;
                    state.angle = Math.atan2(orb.ty, orb.tx);
                    state.burnStrength =
                        localU < 0.8 && perigeePulse > 0.72
                            ? ((perigeePulse - 0.72) / 0.28) * 0.45
                            : 0;
                    state.rcsPulse =
                        localU > 0.78
                            ? Math.sin(((localU - 0.78) / 0.22) * Math.PI)
                            : 0;
                    state.phaseName = "LUNAR_ORBIT";
                    return state;
                }

                if (u < 0.6) {
                    const dockT = (u - 0.5) / 0.1;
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

                if (u < 0.74) {
                    // Undock + expanding 1.5-ring gravity slingshot spiral outward around Moon!
                    const localU = (u - 0.6) / 0.14;
                    const departSweep = -Math.PI * 3.1;
                    const { phi: departPhi } = evalKeplerSweep(
                        localU,
                        gatewayPhi,
                        departSweep,
                        0.26,
                    );
                    const outScale = 1 + (gwOuterScale - 1) * localU;
                    const orb = evalLunarOrbit(
                        moon,
                        departPhi,
                        1.9 * outScale,
                        1.32 * outScale,
                    );
                    const sepOffset =
                        7.5 * craftScale * (1 - smoothstep(0.0, 0.2, localU));
                    state.x = orb.x - orb.tx * sepOffset;
                    state.y = orb.y - orb.ty * sepOffset;
                    state.zDepth = orb.zDepth;
                    state.angle = Math.atan2(orb.ty, orb.tx);
                    state.rcsPulse =
                        localU < 0.22
                            ? Math.sin((localU / 0.22) * Math.PI)
                            : 0;
                    if (localU > 0.8) {
                        state.burnStrength = ((localU - 0.8) / 0.2) * 0.92;
                        state.phaseName = "SLINGSHOT_BURN";
                    } else {
                        state.phaseName = "LUNAR_ORBIT";
                    }
                    return state;
                }

                // Exit smoothly from Gateway's outward slingshot spiral -> Earth Capture Spiral & Splashdown!
                const pGwDepart = evalLunarOrbit(
                    moon,
                    gatewayPhi - Math.PI * 3.1,
                    1.9 * gwOuterScale,
                    1.32 * gwOuterScale,
                );
                return runEarthReturn(
                    (u - 0.74) / 0.22,
                    pGwDepart.x,
                    pGwDepart.y,
                    pGwDepart.x + pGwDepart.tx * retHandle,
                    pGwDepart.y + pGwDepart.ty * retHandle,
                );
            }

            // =================================================================
            // ERA III (Missions 11..15): ARTEMIS DEEP LUNAR PROGRAM
            // - Mission 11: Multi-Orbit Earth Raising -> Direct Express Lunar Landing
            // - Missions 12, 13, 14: Expanding Earth Spiral -> 3-Ring Contracting Moon Spiral + LEM -> Outward Slingshot
            // - Mission 15 ONLY (1 rare mission per 15-mission cycle!):
            //   Grand Finale — Expanding Earth Spiral -> 2.5 Moon Slingshot Spirals -> Dhumketu Flyby!
            // =================================================================
            if (eraIdx === 2 && missionInEra < 5) {
                if (missionInEra === 1) {
                    return runDirectExpressLanding();
                }

                if (u < 0.32) {
                    return runEarthDeparture(
                        u / 0.32,
                        pMoonCapIn.x,
                        pMoonCapIn.y,
                        moonCapCp2X,
                        moonCapCp2Y,
                        "loi",
                    );
                }

                if (u < 0.74) {
                    return runMoonSpiralWithLem((u - 0.32) / 0.42);
                }

                return runEarthReturn(
                    (u - 0.74) / 0.22,
                    pMoonSlingOut.x,
                    pMoonSlingOut.y,
                    moonOutCp1X,
                    moonOutCp1Y,
                );
            }

            // MISSION 15 ONLY (1 rare mission per 15-mission cycle):
            // 2-3 Earth Orbits -> 2.5 Moon Gravity Slingshot Orbits -> Single Dhumketu Flyby -> Earth Splashdown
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

            if (u < 0.3) {
                return runEarthDeparture(
                    u / 0.3,
                    pEntry.x,
                    pEntry.y,
                    tliCp2X,
                    tliCp2Y,
                    "prograde",
                );
            }

            if (u < 0.52) {
                // 2.5 accelerating Keplerian gravity-slingshot orbits around Moon building escape velocity!
                const localU = (u - 0.3) / 0.22;
                const slingSweep =
                    slingshotExitPhi - entryPhi + orbitDir * Math.PI * 4;
                const { phi, perigeePulse } = evalKeplerSweep(
                    localU,
                    entryPhi,
                    slingSweep,
                    0.28,
                );
                const spiralScale = 1.22 - 0.22 * smoothstep(0.0, 0.5, localU);
                const orb = evalLunarOrbit(
                    moon,
                    phi,
                    rxMult * spiralScale,
                    ryMult * spiralScale,
                    orbitTilt,
                    orbitDir,
                );
                state.x = orb.x;
                state.y = orb.y;
                state.angle = Math.atan2(orb.ty, orb.tx);
                state.zDepth = orb.zDepth;
                if (localU > 0.76) {
                    state.burnStrength = smoothstep(0.76, 1.0, localU) * 1.0;
                    state.phaseName = "SLINGSHOT_BURN";
                } else {
                    state.burnStrength =
                        perigeePulse > 0.65
                            ? ((perigeePulse - 0.65) / 0.35) * 0.65
                            : 0;
                    state.phaseName = "LUNAR_ORBIT";
                }
                return state;
            }

            if (u < 0.69) {
                const localU = (u - 0.52) / 0.17;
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

            if (u < 0.77) {
                const localU = (u - 0.69) / 0.08;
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

            return runEarthReturn(
                (u - 0.77) / 0.19,
                cometExitX,
                cometExitY,
                cometExitX + width * 0.05,
                cometExitY + height * 0.16,
            );
        };

        const drawOrbitalTrail = (
            targetLayer: "behind" | "front",
            isCompact: boolean,
        ) => {
            // Ultra-delicate moonlit-silver navigational hairline revealing the sweeping gravity spirals
            const baseOpacity = isCompact ? 0.11 : 0.16;
            ctx.save();
            ctx.lineCap = "round";
            ctx.lineWidth = isCompact ? 0.72 : 0.92;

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
                ctx.strokeStyle = `rgba(214, 206, 188, ${baseOpacity * Math.pow(ageFade, 1.38)})`;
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
            earth: EarthAnchor,
            elapsedSec: number,
        ) => {
            const s = moon.isCompact ? 0.66 : 1.0;
            const baseAlpha =
                (moon.isCompact ? 0.72 : 0.94) * mission.alpha;
            if (baseAlpha <= 0.01) return;

            // Subtle phase-aware lunar & Earth-umbra shadow dimming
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
            const moonShadowDim = onDarkSide
                ? 0.56 + 0.44 * moon.illumination
                : 1.0;

            // Real Earth cylindrical shadow dimming when coasting through Earth's night side in LEO
            const eRelX = (mission.x - earth.x) / earth.discR;
            const eRelY = (mission.y - earth.y) / earth.discR;
            const eDist = Math.hypot(eRelX, eRelY);
            let earthShadowDim = 1.0;
            if (eDist < 2.2 && mission.burnStrength < 0.15 && mission.reentryGlow < 0.1) {
                const eRelZ = mission.zDepth < 0 ? -0.65 : 0.45;
                const alongSun =
                    eRelX * earth.sunX + eRelY * earth.sunY + eRelZ * earth.sunZ;
                if (alongSun < -0.1) {
                    const perp = Math.sqrt(
                        Math.max(
                            0,
                            eRelX * eRelX + eRelY * eRelY + eRelZ * eRelZ -
                                alongSun * alongSun,
                        ),
                    );
                    const inEarthUmbra = 1 - smoothstep(0.84, 1.06, perp);
                    earthShadowDim = 1 - inEarthUmbra * 0.48;
                }
            }
            const shadowDim = Math.min(moonShadowDim, earthShadowDim);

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

            // 6. Physically accurate blunt-body bow-shock atmospheric reentry plasma
            // (Craft flies retrograde heat-shield-first at -7.5*s into Earth's upper atmosphere)
            if (mission.reentryGlow > 0.03) {
                const rg = mission.reentryGlow;
                const shockR = 12.5 * s * (0.68 + 0.32 * rg);
                const rGrad = ctx.createRadialGradient(
                    -7.4 * s,
                    0,
                    0,
                    -7.4 * s,
                    0,
                    shockR,
                );
                rGrad.addColorStop(0, `rgba(242, 212, 166, ${0.78 * rg})`);
                rGrad.addColorStop(0.38, `rgba(228, 128, 72, ${0.46 * rg})`);
                rGrad.addColorStop(0.72, `rgba(196, 76, 48, ${0.18 * rg})`);
                rGrad.addColorStop(1, "rgba(168, 52, 38, 0)");
                ctx.fillStyle = rGrad;
                ctx.beginPath();
                ctx.arc(-7.4 * s, 0, shockR, 0, Math.PI * 2);
                ctx.fill();

                // Curved ionized shockwave bow arc ahead of heat shield
                ctx.strokeStyle = `rgba(240, 186, 122, ${0.74 * rg})`;
                ctx.lineWidth = 1.35 * s;
                ctx.beginPath();
                ctx.arc(
                    -5.2 * s,
                    0,
                    4.4 * s,
                    Math.PI * 0.62,
                    Math.PI * 1.38,
                );
                ctx.stroke();
            }

            // 6b. Miniature drogue/main parachute canopy during final Earth descent
            if (mission.parachuteDeploy > 0.04) {
                const pd = mission.parachuteDeploy;
                const chuteDist = (10.5 + pd * 4.5) * s;
                const chuteR = (3.4 + pd * 2.2) * s;
                // Delicate suspension risers trailing aft (+X since craft points heat-shield toward splashdown)
                ctx.strokeStyle = `rgba(206, 194, 174, ${0.52 * pd})`;
                ctx.lineWidth = 0.55 * s;
                ctx.beginPath();
                ctx.moveTo(6.5 * s, 0);
                ctx.lineTo(chuteDist, -chuteR * 0.72);
                ctx.moveTo(6.5 * s, 0);
                ctx.lineTo(chuteDist, chuteR * 0.72);
                ctx.stroke();

                // Warm muted canopy dome (soft champagne-terracotta)
                ctx.fillStyle = `rgba(214, 176, 134, ${0.76 * pd})`;
                ctx.beginPath();
                ctx.arc(
                    chuteDist,
                    0,
                    chuteR,
                    -Math.PI * 0.48,
                    Math.PI * 0.48,
                );
                ctx.closePath();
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

        /**
         * Renders subtle Earth surface interactions:
         * - Warm coastal launchpad liftoff glow during initial booster ascent
         * - Expanding muted sea-foam ocean splashdown ripple upon capsule recovery
         */
        const drawEarthSurfaceEffects = (
            mission: CraftRenderState,
            earth: EarthAnchor,
        ) => {
            const s = earth.isCompact ? 0.6 : 1.0;

            if (mission.earthLaunchFlash > 0.02) {
                const lf = mission.earthLaunchFlash;
                const r = (6 + lf * 9) * s;
                const lGrad = ctx.createRadialGradient(
                    mission.earthLaunchX,
                    mission.earthLaunchY,
                    0,
                    mission.earthLaunchX,
                    mission.earthLaunchY,
                    r,
                );
                lGrad.addColorStop(0, `rgba(236, 206, 152, ${0.55 * lf})`);
                lGrad.addColorStop(0.5, `rgba(218, 152, 92, ${0.22 * lf})`);
                lGrad.addColorStop(1, "rgba(196, 118, 68, 0)");
                ctx.save();
                ctx.fillStyle = lGrad;
                ctx.beginPath();
                ctx.arc(
                    mission.earthLaunchX,
                    mission.earthLaunchY,
                    r,
                    0,
                    Math.PI * 2,
                );
                ctx.fill();
                ctx.restore();
            }

            // Spent Stage-1 booster separation tumble & residual glow during upper-atmosphere staging
            if (mission.stageSepPulse > 0.03) {
                const sep = mission.stageSepPulse;
                ctx.save();
                ctx.globalAlpha = sep * (earth.isCompact ? 0.58 : 0.84);
                ctx.translate(mission.stageSepX, mission.stageSepY);
                ctx.rotate(mission.stageSepAngle);
                ctx.fillStyle = "#b8b2a6";
                ctx.fillRect(-3.1 * s, -0.95 * s, 6.2 * s, 1.9 * s);
                // Residual warm interstage/nozzle glint
                ctx.fillStyle = `rgba(232, 186, 126, ${0.72 * sep})`;
                ctx.beginPath();
                ctx.arc(-3.2 * s, 0, 1.8 * s * sep, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            if (mission.earthSplashPulse > 0.02) {
                const sp = mission.earthSplashPulse;
                const fade = 1 - sp;
                const ringR = (2.5 + sp * 11) * s;
                ctx.save();
                ctx.strokeStyle = `rgba(176, 212, 228, ${0.62 * fade})`;
                ctx.lineWidth = Math.max(0.6, 1.1 * s * fade);
                ctx.beginPath();
                ctx.arc(
                    mission.earthSplashX,
                    mission.earthSplashY,
                    ringR,
                    0,
                    Math.PI * 2,
                );
                ctx.stroke();

                if (sp < 0.72) {
                    const innerFade = 1 - sp / 0.72;
                    ctx.strokeStyle = `rgba(214, 224, 232, ${0.42 * innerFade})`;
                    ctx.lineWidth = Math.max(0.5, 0.8 * s * innerFade);
                    ctx.beginPath();
                    ctx.arc(
                        mission.earthSplashX,
                        mission.earthSplashY,
                        ringR * 0.54,
                        0,
                        Math.PI * 2,
                    );
                    ctx.stroke();
                }
                ctx.restore();
            }
        };

        const updateAndDrawSparks = (
            dt: number,
            mission: CraftRenderState,
            moon: MoonAnchor,
        ) => {
            const s = moon.isCompact ? 0.66 : 1.0;

            if (!reducedMotion && mission.visible) {
                sparkEmitAccum += dt;
                if (mission.reentryGlow > 0.16 && sparkEmitAccum >= 0.04) {
                    sparkEmitAccum = 0;
                    // Ionized reentry plasma embers stream aft (+angle since craft flies retrograde)
                    const shieldX =
                        mission.x - Math.cos(mission.angle) * 6.5 * s;
                    const shieldY =
                        mission.y - Math.sin(mission.angle) * 6.5 * s;
                    const spread = (Math.random() - 0.5) * 0.55;
                    const ejectAngle = mission.angle + spread;
                    const speed = (22 + Math.random() * 34) * s;
                    emitSpark(
                        shieldX,
                        shieldY,
                        Math.cos(ejectAngle) * speed,
                        Math.sin(ejectAngle) * speed,
                        0.3 + Math.random() * 0.24,
                        0.7 + Math.random() * 0.8,
                        "reentry",
                    );
                } else if (
                    mission.burnStrength > 0.12 &&
                    sparkEmitAccum >= 0.045
                ) {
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
                    sp.kind === "reentry"
                        ? `rgba(232, 146, 86, ${0.64 * fade})`
                        : sp.kind === "plume"
                          ? `rgba(232, 206, 162, ${0.56 * fade})`
                          : sp.kind === "sample"
                            ? `rgba(176, 220, 238, ${0.62 * fade})`
                            : `rgba(216, 224, 236, ${0.42 * fade})`;
                ctx.beginPath();
                ctx.arc(sp.x, sp.y, sp.size * s * (0.4 + fade * 0.6), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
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
                const windowStart = 18;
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

            // Living Atlas bridge: Earth leaves its corner while a visitor descends or
            // returns. Missions keep flying around the corner anchor and fade meanwhile.
            const glide = getSkyGlide(performance.now());
            const inTransit = glide > 0;
            const starsOnly = sky.command === "atlas";
            const drawnEarth = inTransit ? glideEarth(earth, glide) : earth;
            earthLive.x = drawnEarth.x;
            earthLive.y = drawnEarth.y;
            earthLive.discR = drawnEarth.discR;
            earthLive.centerLon = wrapLon(
                CANVAS_CENTER_LON_OFFSET - (earth.rotAngle * 180) / Math.PI,
            );
            earthLive.ready = true;
            publishEarthFrame();

            updateEarthSurface(nowMs, earth, lastEarthShadeMs === 0);
            const leoSat = computeLeoSatellite(elapsedSec, earth);
            const mission = computeMissionState(elapsedSec, moon, comet, earth);
            const alien = computeAlienEncounter(
                elapsedSec,
                moon,
                earth,
                comet,
            );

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
            // (pause sampling while landed on Moon or parachuting into Earth's ocean so trail dissolves cleanly)
            const isRestingOrChute =
                mission.phaseName === "LUNAR_SURFACE" ||
                mission.phaseName === "EARTH_SPLASHDOWN";
            if (!reducedMotion && mission.visible && !isRestingOrChute) {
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
            } else if (isRestingOrChute) {
                trailSampleAccum += dt;
                if (trailSampleAccum >= 0.14) {
                    trailSampleAccum = 0;
                    // Gently retire oldest trail slots so arrival trail dissolves calmly on touchdown
                    trailBuf[trailHead].valid = false;
                    trailHead = (trailHead + 1) % TRAIL_CAPACITY;
                }
            }

            // Update non-intrusive DOM telemetry attributes only on state change
            const telemetrySig = `${mission.missionNumber}:${mission.phaseName}:${mission.launchSiteName}:${alien.phase}`;
            if (containerRef.current && telemetrySig !== lastTelemetrySig) {
                lastTelemetrySig = telemetrySig;
                containerRef.current.dataset.missionEra = mission.eraName;
                containerRef.current.dataset.missionIndex = `${mission.missionInEra}/${MISSIONS_PER_ERA}`;
                containerRef.current.dataset.missionTotal = String(
                    mission.missionNumber,
                );
                containerRef.current.dataset.missionPhase = mission.phaseName;
                containerRef.current.dataset.launchSpaceport =
                    mission.launchSiteName;
                containerRef.current.dataset.alienEvent = alien.active
                    ? `${alien.phase}:${alien.targetKind}`
                    : "idle";
            }

            const spanW = width + BLEED * 2;
            const spanH = height + BLEED * 2;

            const drawFarTraffic = () => {
                // Pass A (2.5D Occlusion): Far-side trail, LEO satellite, Lunar Gateway & spacecraft behind Moon/Earth
                ctx.globalAlpha = 1;
                drawOrbitalTrail("behind", moon.isCompact);
                if (leoSat.zDepth < 0) {
                    drawLeoSatellite(leoSat, earth);
                }
                if (mission.gatewayVisible && mission.gatewayZ < 0) {
                    drawLunarGateway(mission, moon, elapsedSec);
                }
                if (mission.visible && mission.zDepth < 0) {
                    drawSpacecraft(mission, moon, earth, elapsedSec);
                }
            };

            const drawNearTraffic = () => {
                // Pass C: Lunar & Earth surface effects, near-side trail, LEO satellite, Gateway, Apollo LEM, spacecraft, sparks & rare UAP
                ctx.globalAlpha = 1;
                drawSurfaceDustAndShadow(mission, moon);
                drawEarthSurfaceEffects(mission, earth);
                drawOrbitalTrail("front", moon.isCompact);
                if (leoSat.zDepth >= 0) {
                    drawLeoSatellite(leoSat, earth);
                }
                if (mission.gatewayVisible && mission.gatewayZ >= 0) {
                    drawLunarGateway(mission, moon, elapsedSec);
                }
                if (mission.lemVisible) {
                    drawLunarModule(mission, moon);
                }
                if (mission.visible && mission.zDepth >= 0) {
                    drawSpacecraft(mission, moon, earth, elapsedSec);
                }
                updateAndDrawSparks(dt, mission, moon);
                drawAlienEncounter(alien, earth, elapsedSec);
            };

            // Everything but stars, Moon and Earth dissolves as the descent begins
            const trafficAlpha = 1 - smoothstep(0, 0.3, glide);
            if (inTransit && !starsOnly && trafficAlpha > 0) {
                drawFarTraffic();
                drawDhumketu(dt, elapsedSec, comet);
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
                drawMoon(elapsedSec, moon);
                if (!starsOnly) drawEarthAndOceanShips(elapsedSec, drawnEarth);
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
                clearMissionTrail();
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

        const handleSkyCommand = () => {
            if (sky.command === "return") {
                clearMissionTrail();
                updateMoonPhase(Date.now(), true);
            }
            if (sky.command === "atlas" || reducedMotion) stopLoop();
            startLoop();
        };

        configureCanvas(true);
        startLoop();
        const unsubscribeSky = subscribeSky(handleSkyCommand);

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
            unsubscribeSky();
            earthLive.ready = false;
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
