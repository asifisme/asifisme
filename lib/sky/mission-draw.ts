import {
    clamp01,
    DOCK_GAP,
    LANDER_FEET,
    lerpAngle,
    padScale,
    ROCKET_TAIL,
    smoothstep,
    type Body,
    type MissionPlan,
    type PathPoint,
} from "@/lib/sky/mission-path";
import { T } from "@/lib/sky/mission-story";

/**
 * Draws one moment of a mission. All spacecraft are drawn pointing along +x, in
 * units of about a pixel, around the middle of the crew ship. Nothing is kept
 * between frames: smoke, trails and falling stages all follow from the time.
 */

type Ctx = CanvasRenderingContext2D;
type Rgb = readonly [number, number, number];

const WHITE: Rgb = [232, 234, 238];
const STEEL: Rgb = [150, 156, 168];
const CHARCOAL: Rgb = [62, 65, 74];
const FOIL: Rgb = [206, 158, 82];
const TANK: Rgb = [196, 124, 74];

export interface MissionScene {
    plan: MissionPlan;
    t: number;
    earth: Body;
    moon: Body;
    comet: { x: number; y: number };
    /** Pixels for one drawing unit. */
    unit: number;
    /** Screen direction towards the Sun near the Earth and near the Moon. */
    earthSun: number;
    moonSun: number;
    /** Small screens, where lines are thinner. */
    compact: boolean;
    /** Set only for the close-up, where names can be read. */
    font?: string;
    /** Seconds that never jump, for flicker and blinking lights. */
    clock: number;
}

const rgba = (c: Rgb, light: number, alpha = 1) =>
    `rgba(${Math.min(255, c[0] * light) | 0}, ${Math.min(255, c[1] * light) | 0}, ${Math.min(255, c[2] * light) | 0}, ${alpha})`;

/** Light across a round hull. `side` is -1..1: which flank faces the Sun. */
function hull(ctx: Ctx, r: number, side: number, color: Rgb): CanvasGradient {
    const g = ctx.createLinearGradient(0, -r, 0, r);
    const facing = Math.sqrt(1 - side * side) * 0.72;
    for (let i = 0; i <= 6; i++) {
        const n = i / 3 - 1;
        const lambert = Math.max(
            0,
            n * side + Math.sqrt(Math.max(0, 1 - n * n)) * facing
        );
        g.addColorStop(i / 6, rgba(color, 0.2 + lambert * 0.92));
    }
    return g;
}

function tube(
    ctx: Ctx,
    x0: number,
    x1: number,
    r0: number,
    r1: number,
    side: number,
    color: Rgb
) {
    ctx.fillStyle = hull(ctx, Math.max(r0, r1), side, color);
    ctx.beginPath();
    ctx.moveTo(x0, -r0);
    ctx.lineTo(x1, -r1);
    ctx.lineTo(x1, r1);
    ctx.lineTo(x0, r0);
    ctx.closePath();
    ctx.fill();
}

function nozzle(ctx: Ctx, x: number, r: number, side: number) {
    ctx.fillStyle = hull(ctx, r, side, CHARCOAL);
    ctx.beginPath();
    ctx.moveTo(x, -r * 0.45);
    ctx.quadraticCurveTo(x - r * 1.1, -r * 0.6, x - r * 1.8, -r);
    ctx.lineTo(x - r * 1.8, r);
    ctx.quadraticCurveTo(x - r * 1.1, r * 0.6, x, r * 0.45);
    ctx.closePath();
    ctx.fill();
}

/** Exhaust behind a nozzle at `x`. In air it is a flame, in space a pale fan. */
function plume(
    ctx: Ctx,
    x: number,
    r: number,
    power: number,
    air: number,
    clock: number
) {
    if (power < 0.02) return;
    const flicker =
        1 + 0.06 * Math.sin(clock * 61) + 0.05 * Math.sin(clock * 97 + 1.3);
    const length = r * (air * 15 + (1 - air) * 11) * power * flicker;
    const spread = r * (1.15 + (1 - air) * 2.6);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const outer = ctx.createLinearGradient(x, 0, x - length, 0);
    if (air > 0.5) {
        outer.addColorStop(0, `rgba(255, 214, 150, ${0.85 * power})`);
        outer.addColorStop(0.3, `rgba(255, 150, 64, ${0.55 * power})`);
        outer.addColorStop(1, "rgba(200, 70, 24, 0)");
    } else {
        outer.addColorStop(0, `rgba(206, 224, 255, ${0.5 * power})`);
        outer.addColorStop(0.35, `rgba(140, 172, 240, ${0.18 * power})`);
        outer.addColorStop(1, "rgba(110, 140, 220, 0)");
    }
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.moveTo(x, -r * 0.8);
    ctx.bezierCurveTo(
        x - length * 0.2,
        -spread,
        x - length * 0.7,
        -spread * 0.9,
        x - length,
        0
    );
    ctx.bezierCurveTo(
        x - length * 0.7,
        spread * 0.9,
        x - length * 0.2,
        spread,
        x,
        r * 0.8
    );
    ctx.fill();

    const core = ctx.createLinearGradient(x, 0, x - length * 0.45, 0);
    core.addColorStop(0, `rgba(255, 255, 250, ${0.95 * power})`);
    core.addColorStop(1, "rgba(255, 220, 170, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.moveTo(x, -r * 0.6);
    ctx.quadraticCurveTo(x - length * 0.2, -r * 0.45, x - length * 0.45, 0);
    ctx.quadraticCurveTo(x - length * 0.2, r * 0.45, x, r * 0.6);
    ctx.fill();
    ctx.restore();
}

function glow(
    ctx: Ctx,
    x: number,
    y: number,
    r: number,
    color: string,
    alpha: number
) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${color}, ${alpha})`);
    g.addColorStop(0.4, `rgba(${color}, ${alpha * 0.32})`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
}

/** One solar wing reaching from the hull at `y0` out to `y1`. */
function solarWing(
    ctx: Ctx,
    x: number,
    y0: number,
    y1: number,
    halfWidth: number,
    lit: number
) {
    const g = ctx.createLinearGradient(x - halfWidth, y0, x + halfWidth, y1);
    g.addColorStop(0, rgba([48, 66, 118], 0.7 + lit * 0.7));
    g.addColorStop(0.5, rgba([92, 118, 178], 0.7 + lit * 0.9));
    g.addColorStop(1, rgba([40, 54, 100], 0.7 + lit * 0.7));
    ctx.fillStyle = g;
    ctx.fillRect(
        x - halfWidth,
        Math.min(y0, y1),
        halfWidth * 2,
        Math.abs(y1 - y0)
    );
    ctx.strokeStyle = "rgba(196, 206, 228, 0.5)";
    ctx.lineWidth = 0.14;
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
        const y = y0 + ((y1 - y0) * i) / 4;
        ctx.moveTo(x - halfWidth, y);
        ctx.lineTo(x + halfWidth, y);
    }
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    ctx.stroke();
}

function capsule(ctx: Ctx, side: number, scorched: number) {
    ctx.fillStyle = rgba([92, 70, 56], 0.6 + scorched * 0.5);
    ctx.beginPath();
    ctx.moveTo(3.5, -2.75);
    ctx.quadraticCurveTo(2.5, 0, 3.5, 2.75);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hull(
        ctx,
        2.7,
        side,
        scorched > 0.3 ? [186, 176, 166] : WHITE
    );
    ctx.beginPath();
    ctx.moveTo(3.4, -2.7);
    ctx.lineTo(6.9, -1.05);
    ctx.quadraticCurveTo(7.6, 0, 6.9, 1.05);
    ctx.lineTo(3.4, 2.7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(20, 26, 38, 0.9)";
    ctx.beginPath();
    ctx.ellipse(5.1, -0.75, 0.38, 0.26, 0, 0, Math.PI * 2);
    ctx.ellipse(5.1, 0.75, 0.38, 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(STEEL, 0.9);
    ctx.fillRect(7, -0.55, 0.7, 1.1);
}

/** Crew capsule and service module, with wings folded (0) to open (1). */
function crewShip(ctx: Ctx, side: number, wings: number, roll: number) {
    if (wings > 0.02) {
        const reach = 1.9 + 8.4 * wings;
        // Two pairs of wings on a slowly turning ship
        for (const [turn, x] of [
            [Math.cos(roll), -0.9],
            [Math.sin(roll), -1.5],
        ]) {
            const y = Math.abs(turn);
            const wide = 0.35 + 0.75 * (1 - y * 0.5);
            const lit = 0.35 + 0.65 * Math.abs(side) * y;
            const tip = 1.6 + (reach - 1.6) * Math.max(0.16, y);
            solarWing(ctx, x, -1.7, -tip, wide, lit);
            solarWing(ctx, x, 1.7, tip, wide, lit);
        }
    }
    nozzle(ctx, -2.7, 1.15, side);
    tube(ctx, -2.8, 3, 2.1, 2.1, side, WHITE);
    tube(ctx, -2.8, -2, 2.14, 2.14, side, CHARCOAL);
    tube(ctx, 0.7, 1.15, 2.14, 2.14, side, FOIL);
    tube(ctx, 3, 3.5, 2.1, 2.7, side, STEEL);
    capsule(ctx, side, 0);
}

function boosters(ctx: Ctx, side: number, only?: -1 | 1) {
    for (const y of only ? [only] : [-1, 1]) {
        ctx.save();
        ctx.translate(0, y * 4.15);
        nozzle(ctx, -38.6, 1.2, side);
        tube(ctx, -38.6, -19, 1.35, 1.35, side, WHITE);
        tube(ctx, -19, -15.6, 1.35, 0.15, side, WHITE);
        tube(ctx, -36.4, -35.4, 1.38, 1.38, side, CHARCOAL);
        tube(ctx, -21, -20.2, 1.38, 1.38, side, CHARCOAL);
        ctx.restore();
    }
}

function coreStage(ctx: Ctx, side: number) {
    nozzle(ctx, -39.2, 1.1, side);
    ctx.save();
    ctx.translate(0, -1.5);
    nozzle(ctx, -39.2, 0.85, side);
    ctx.translate(0, 3);
    nozzle(ctx, -39.2, 0.85, side);
    ctx.restore();
    tube(ctx, -39.4, -37.4, 2.95, 2.95, side, CHARCOAL);
    tube(ctx, -37.4, -16.4, 2.8, 2.8, side, TANK);
    tube(ctx, -25.6, -24.6, 2.84, 2.84, side, WHITE);
    tube(ctx, -16.4, -14.4, 2.8, 2.35, side, CHARCOAL);
}

function upperStage(ctx: Ctx, side: number) {
    nozzle(ctx, -13.4, 1.4, side);
    tube(ctx, -13.6, -4.4, 2.3, 2.3, side, WHITE);
    tube(ctx, -9.4, -8.8, 2.33, 2.33, side, CHARCOAL);
    tube(ctx, -4.4, -2.8, 2.3, 2.1, side, STEEL);
}

function escapeTower(ctx: Ctx, side: number) {
    tube(ctx, 6.6, 9, 1.1, 0.4, side, WHITE);
    tube(ctx, 9, 12.4, 0.32, 0.32, side, WHITE);
    tube(ctx, 12.4, 13.4, 0.32, 0.02, side, STEEL);
}

/** The lander, standing with its cabin towards +x and its feet at -LANDER_FEET. */
function landerBody(ctx: Ctx, side: number, legs: number, hasBase: boolean) {
    if (hasBase) {
        ctx.strokeStyle = rgba(FOIL, 0.95);
        ctx.lineWidth = 0.34;
        ctx.lineCap = "round";
        const foot = -1.4 - (LANDER_FEET - 1.4) * legs;
        const out = 2 + 1.9 * legs;
        ctx.beginPath();
        for (const y of [-1, 1]) {
            ctx.moveTo(-0.6, y * 1.9);
            ctx.lineTo(foot, y * out);
            ctx.moveTo(-2.2, y * 1.5);
            ctx.lineTo(foot * 0.72, y * (1.9 + 1.2 * legs));
            ctx.moveTo(foot, y * out - 0.6);
            ctx.lineTo(foot, y * out + 0.6);
        }
        ctx.moveTo(-1.8, 0);
        ctx.lineTo(foot, 0);
        ctx.stroke();
        nozzle(ctx, -2.1, 0.75, side);
        tube(ctx, -2.3, 0.3, 2.3, 2.3, side, FOIL);
        tube(ctx, -1.2, -0.9, 2.32, 2.32, side, CHARCOAL);
    } else {
        nozzle(ctx, 0.4, 0.55, side);
    }
    tube(ctx, 0.3, 1, 1.5, 1.95, side, STEEL);
    tube(ctx, 1, 2.9, 1.95, 1.7, side, WHITE);
    tube(ctx, 2.9, 3.7, 1.7, 0.6, side, WHITE);
    ctx.fillStyle = "rgba(18, 24, 36, 0.92)";
    ctx.beginPath();
    ctx.moveTo(1.7, -1.05);
    ctx.lineTo(2.6, -0.5);
    ctx.lineTo(1.7, -0.3);
    ctx.moveTo(1.7, 1.05);
    ctx.lineTo(2.6, 0.5);
    ctx.lineTo(1.7, 0.3);
    ctx.fill();
}

function moonStation(ctx: Ctx, side: number, clock: number) {
    solarWing(ctx, -6.2, -1.2, -11.5, 1.8, 0.7);
    solarWing(ctx, -6.2, 1.2, 11.5, 1.8, 0.7);
    solarWing(ctx, -1.6, -1.6, -7.2, 0.9, 0.5);
    solarWing(ctx, -1.6, 1.6, 7.2, 0.9, 0.5);
    tube(ctx, -9, -4, 1.3, 1.3, side, STEEL);
    tube(ctx, -4, 1.6, 2, 2, side, WHITE);
    tube(ctx, -1, -0.6, 2.04, 2.04, side, CHARCOAL);
    tube(ctx, 1.6, 2.4, 1.1, 1.1, side, STEEL);
    tube(ctx, 2.4, 8.4, 1.8, 1.8, side, FOIL);
    tube(ctx, 4.8, 5.3, 1.84, 1.84, side, WHITE);
    tube(ctx, 8.4, 9.2, 1.2, 0.8, side, STEEL);
    if (clock % 1.6 < 0.14) glow(ctx, 9, 0, 3.4, "255, 255, 255", 0.9);
}

/** Three striped canopies above a capsule that hangs along +x. */
function parachutes(ctx: Ctx, open: number) {
    const far = 9 + open * 13;
    const r = 0.8 + open * 4.1;
    ctx.lineWidth = 0.16;
    for (const y of [-1, 1, 0]) {
        const cy = y * r * 1.35;
        const cx = far + (y === 0 ? 1.6 : 0);
        ctx.strokeStyle = "rgba(220, 214, 200, 0.55)";
        ctx.beginPath();
        for (const side of [-1, -0.33, 0.33, 1]) {
            ctx.moveTo(7, 0);
            ctx.lineTo(cx, cy + side * r);
        }
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
            const a0 = -Math.PI / 2 + (i * Math.PI) / 6;
            ctx.fillStyle =
                i % 2 ? "rgba(236, 232, 224, 0.95)" : "rgba(204, 92, 54, 0.95)";
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r, a0, a0 + Math.PI / 6);
            ctx.fill();
        }
    }
}

const angleOf = (p: PathPoint) => Math.atan2(p.ty, p.tx);

/** Which way the ship points: along its path, except when it brakes. */
function shipHeading(scene: MissionScene, p: PathPoint): number {
    const { plan, t } = scene;
    const along = angleOf(p);
    if (t < T.liftoff)
        return plan.ship(T.liftoff + 0.05).tx
            ? angleOf(plan.ship(T.liftoff))
            : along;
    if (t >= T.chutes) {
        // Hanging under the canopies: the shield faces the sea
        const before = angleOf(plan.ship(T.chutes - 0.01)) + Math.PI;
        return lerpAngle(
            before,
            along + Math.PI,
            smoothstep(T.chutes, T.chutes + 1.6, t)
        );
    }
    if (t >= T.entry - 2.6) {
        return along + Math.PI * smoothstep(T.entry - 2.6, T.entry - 0.6, t);
    }
    if (plan.kind === "comet") {
        const comet = Math.atan2(scene.comet.y - p.y, scene.comet.x - p.x);
        if (t < 74) return along + Math.PI * smoothstep(66, 68.5, t);
        if (t < 84)
            return lerpAngle(along + Math.PI, comet, smoothstep(74, 77, t));
        return lerpAngle(comet, along, smoothstep(84, 86, t));
    }
    const turned = smoothstep(42.5, 45.5, t) - smoothstep(53.4, 56, t);
    return along + Math.PI * turned;
}

/** Main engine power, 0..1. */
function shipBurn(scene: MissionScene): number {
    const { plan, t } = scene;
    const pulse = (a: number, b: number) =>
        smoothstep(a, a + 0.5, t) * (1 - smoothstep(b - 0.4, b, t));
    if (t < T.orbit + 0.4) {
        // The boosters leave, then the core stage, with a short gap each time
        const dip = 1 - 0.75 * Math.exp(-Math.pow((t - T.boosters) * 3, 2));
        return pulse(1.7, T.orbit + 0.3) * dip;
    }
    if (t < 32) return pulse(T.tli - 3.4, T.tli + 1.2);
    if (plan.kind === "comet") {
        return Math.max(pulse(50, 54.6), pulse(69, 74), pulse(86, 89.5));
    }
    return Math.max(
        pulse(46.6, 53),
        pulse(plan.moonTo - 3.2, plan.moonTo + 1.4)
    );
}

const sunSide = (sun: number, heading: number) =>
    Math.max(-0.96, Math.min(0.96, Math.sin(sun - heading)));

function place(
    ctx: Ctx,
    x: number,
    y: number,
    angle: number,
    scale: number,
    draw: () => void
) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    draw();
    ctx.restore();
}

/** Empty stages that were let go: each keeps drifting, tumbles and fades. */
function drawFallenStages(ctx: Ctx, scene: MissionScene) {
    const { plan, t, unit, earth, earthSun } = scene;
    const fall = (
        at: number,
        seconds: number,
        keep: number,
        spin: number,
        side: number,
        pull: number,
        draw: (light: number) => void
    ) => {
        const age = t - at;
        if (age < 0 || age > seconds) return;
        const p = plan.ship(at);
        const heading = angleOf(p);
        const v = Math.min(p.v, 90) * keep;
        const drop = pull * age * age * earth.discR * 0.02;
        const toward = Math.atan2(earth.y - p.y, earth.x - p.x);
        const x =
            p.x +
            p.tx * v * age -
            p.ty * side * age * 3.4 * unit +
            Math.cos(toward) * drop;
        const y =
            p.y +
            p.ty * v * age +
            p.tx * side * age * 3.4 * unit +
            Math.sin(toward) * drop;
        const angle = heading + spin * age * age * 0.16;
        ctx.save();
        ctx.globalAlpha *= 1 - smoothstep(seconds * 0.45, seconds, age);
        place(ctx, x, y, angle, unit * padScale(at), () =>
            draw(sunSide(earthSun, angle))
        );
        ctx.restore();
    };
    fall(T.boosters, 4.2, 0.72, -1.1, -1, 1.6, (l) => boosters(ctx, l, -1));
    fall(T.boosters, 4.2, 0.72, 1.1, 1, 1.6, (l) => boosters(ctx, l, 1));
    fall(T.orbit, 5, 0.5, 0.5, 0.3, 1, (l) => coreStage(ctx, l));
    fall(T.upperStage, 7, 0.82, 0.16, 0.5, 0, (l) => upperStage(ctx, l));
    fall(T.entry - 3, 4, 0.92, 0.3, -0.7, 0, (l) => {
        solarWing(ctx, -1, -1.7, -8, 0.9, 0.6);
        solarWing(ctx, -1, 1.7, 8, 0.9, 0.6);
        nozzle(ctx, -2.7, 1.15, l);
        tube(ctx, -2.8, 3, 2.1, 2.1, l, WHITE);
    });
}

/** White smoke left in the air, and the cloud that rolls over the pad. */
function drawSmoke(ctx: Ctx, scene: MissionScene) {
    const { plan, t, unit } = scene;
    if (t < 1.6 || t > 15) return;
    const base = plan.ship(T.liftoff);
    const heading = angleOf(base);
    const padS = unit * padScale(0);
    const footX = base.x - base.tx * ROCKET_TAIL * padS;
    const footY = base.y - base.ty * ROCKET_TAIL * padS;
    const cloud = smoothstep(1.7, 3.4, t) * (1 - smoothstep(8, 14, t));
    ctx.save();
    if (cloud > 0.01) {
        for (let i = 0; i < 26; i++) {
            const spread = ((i * 0.618) % 1) * 2 - 1;
            const lane = spread * (0.55 + ((i * 0.377) % 1) * 0.75);
            const age = Math.max(0, t - 1.8 - ((i * 0.29) % 1));
            const out = lane * (4 + 24 * (1 - Math.exp(-age * 0.4))) * padS;
            const lift = (i * 0.731) % 1;
            const up = (lift * (3 + age * 1.6) - 1) * padS;
            const r = (4.5 + age * 1.5 + lift * 3) * padS;
            glow(
                ctx,
                footX + Math.cos(heading) * up - Math.sin(heading) * out,
                footY + Math.sin(heading) * up + Math.cos(heading) * out,
                r,
                t < 5.5 && Math.abs(lane) < 0.3
                    ? "250, 214, 168"
                    : "206, 208, 214",
                0.3 * cloud
            );
        }
    }
    for (let i = 0; i < 46; i++) {
        const age = i * 0.13 + (t % 0.13);
        const at = t - age;
        if (at < T.liftoff || at > T.boosters + 1.4) continue;
        const p = plan.ship(at);
        const s = unit * padScale(at);
        const life = 1 - age / 6;
        const thin =
            1 - smoothstep(T.boosters - 1.5, T.boosters + 1.4, at) * 0.85;
        const sway = Math.sin(at * 9.7) * age * 0.7 * s;
        glow(
            ctx,
            p.x - p.tx * (ROCKET_TAIL + 5) * s - p.ty * sway,
            p.y - p.ty * (ROCKET_TAIL + 5) * s + p.tx * sway,
            (2.6 + age * 2.5) * s,
            age < 0.35 ? "255, 214, 160" : "204, 208, 216",
            0.42 * life * life * thin
        );
    }
    ctx.restore();
}

/** A burning wake of air behind the capsule. */
function drawEntryWake(ctx: Ctx, scene: MissionScene, heat: number, s: number) {
    const { plan, t } = scene;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    let last = plan.ship(t);
    for (let i = 1; i <= 26; i++) {
        const at = t - i * 0.06;
        if (at < T.entry - 1) break;
        const p = plan.ship(at);
        const k = 1 - i / 26;
        ctx.strokeStyle = `rgba(255, ${(80 + 90 * k * k) | 0}, ${(28 + 84 * k * k * k) | 0}, ${0.62 * k * k * heat})`;
        ctx.lineWidth = s * (0.8 + 4 * k * k);
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        last = p;
    }
    ctx.restore();
}

/** Dust, the flag and the explorers at the landing site. */
function drawLandingSite(ctx: Ctx, scene: MissionScene) {
    const { plan, t, unit, moonSun } = scene;
    // What they leave behind stays there until the flight is over
    if (plan.kind !== "landing" || t < 66 || t > T.end) return;
    const dust =
        smoothstep(68, 71, t) * (1 - smoothstep(71.4, 74, t)) +
        smoothstep(83.7, 84.4, t) * (1 - smoothstep(85, 87.4, t));
    const { site, siteAngle } = plan;
    ctx.save();
    ctx.globalAlpha *= 1 - smoothstep(T.splash + 1, T.end, t);
    ctx.translate(site.x, site.y);
    // +x runs along the ground, and -y is up
    ctx.rotate(siteAngle + Math.PI / 2);
    ctx.scale(unit, unit);

    // The ground falls away on both sides, because the Moon is round
    const ground = (x: number) => (x * x * unit) / (2 * scene.moon.discR);

    const shadow = smoothstep(69, 72, t) * (1 - smoothstep(84, 86, t));
    if (shadow > 0) {
        ctx.fillStyle = `rgba(4, 5, 9, ${0.5 * shadow})`;
        ctx.beginPath();
        ctx.ellipse(
            -Math.sign(Math.cos(moonSun)) * 2,
            0.35,
            4.6,
            0.35,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
    if (dust > 0.01) {
        // With no air, the dust flies out low and flat
        ctx.strokeStyle = `rgba(206, 204, 200, ${0.34 * dust})`;
        ctx.lineCap = "round";
        for (let i = 0; i < 14; i++) {
            const dir = i % 2 ? 1 : -1;
            const run = 3 + ((scene.clock * 22 + i * 7.3) % 17);
            ctx.lineWidth = 0.85 - (run / 20) * 0.6;
            const rise = -0.1 - (i % 5) * 0.3;
            ctx.beginPath();
            ctx.moveTo(dir * run, ground(run) + rise);
            ctx.lineTo(dir * (run + 2.6), ground(run + 2.6) + rise * 1.3);
            ctx.stroke();
        }
    }

    drawFlag(ctx, smoothstep(78, 79.6, t), ground(FLAG_X), scene.clock);

    const people = smoothstep(73.6, 74.4, t) * (1 - smoothstep(82.6, 83.4, t));
    if (people > 0) {
        ctx.globalAlpha *= people;
        /** 0 beside the lander, 1 beside the flag. */
        const walk = (from: number) =>
            smoothstep(from, from + 3.2, t) * (1 - smoothstep(80.8, 83, t));
        const step = (from: number) =>
            t < from + 3.2 || t > 80.8 ? Math.abs(Math.sin(t * 5 + from)) : 0;

        const tazeemX = 4.4 + 6.2 * walk(74.2);
        const tazeemY = ground(tazeemX) - step(74.2) * 0.4;
        drawAstronaut(ctx, tazeemX, tazeemY, 1.3);
        // Rossda is four months old, and sees the Moon from Tazeem's arms
        drawAstronaut(ctx, tazeemX + 0.75, tazeemY - 1.15, 0.52);

        const sabitX = 5.4 + 14.4 * walk(74.8);
        const joy = t > 79 && t < 80.8 ? Math.abs(Math.sin(t * 4.2)) : 0;
        const sabitY = ground(sabitX) - step(74.8) * 0.7 - joy * 1.1;
        drawAstronaut(ctx, sabitX, sabitY, 0.88);

        if (scene.font && t > 76.4 && t < 81.6) {
            ctx.globalAlpha *=
                smoothstep(76.4, 77.2, t) * (1 - smoothstep(81, 81.6, t));
            nameTag(ctx, scene.font, "Tazeem & Rossda", 8.9, ground(8.9) - 5);
            nameTag(ctx, scene.font, "Sabit", 19.8, ground(19.8) - 4.1);
        }
    }
    ctx.restore();
}

/** Where the flag stands, in drawing units beside the lander. */
const FLAG_X = 14.8;

/** The flag of Bangladesh, held open by a rod because there is no wind. */
function drawFlag(ctx: Ctx, up: number, groundY: number, clock: number) {
    if (up <= 0) return;
    const w = 5;
    const h = 3;
    const top = -8.2 * up;
    ctx.save();
    ctx.translate(FLAG_X, groundY);
    ctx.strokeStyle = "rgba(230, 232, 238, 0.95)";
    ctx.lineWidth = 0.24;
    ctx.beginPath();
    ctx.moveTo(0, 0.4);
    ctx.lineTo(0, top - 0.1);
    ctx.lineTo(w, top - 0.1);
    ctx.stroke();
    ctx.fillStyle = "rgb(0, 106, 78)";
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(w, top);
    for (let i = 0; i <= 10; i++) {
        const x = w * (1 - i / 10);
        const fold = Math.sin(x * 2.2 + Math.sin(clock * 0.5) * 0.3) * 0.1;
        ctx.lineTo(x, top + h + fold);
    }
    ctx.fill();
    // Official shape: 10 to 6, the disc a little nearer the pole
    ctx.fillStyle = "rgb(244, 42, 65)";
    ctx.beginPath();
    ctx.arc(w * 0.45, top + h / 2, w * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

/** Someone in a white suit, standing with their feet at (x, y). */
function drawAstronaut(ctx: Ctx, x: number, y: number, size: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    // Air on their back, then legs, body and arms
    ctx.fillStyle = "rgb(168, 174, 186)";
    ctx.beginPath();
    ctx.roundRect(-0.86, -2.05, 0.6, 1.15, 0.16);
    ctx.fill();
    ctx.fillStyle = "rgb(206, 210, 218)";
    ctx.beginPath();
    ctx.roundRect(-0.46, -0.95, 0.4, 0.98, 0.14);
    ctx.roundRect(0.06, -0.95, 0.4, 0.98, 0.14);
    ctx.fill();
    ctx.fillStyle = "rgb(238, 240, 244)";
    ctx.beginPath();
    ctx.roundRect(-0.54, -2.1, 1.08, 1.3, 0.3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(0.2, -1.95, 0.34, 0.95, 0.16);
    ctx.fill();
    ctx.fillStyle = "rgb(214, 218, 226)";
    ctx.fillRect(-0.14, -1.72, 0.32, 0.24);
    // Helmet with a gold visor
    ctx.fillStyle = "rgb(244, 245, 248)";
    ctx.beginPath();
    ctx.arc(0, -2.5, 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgb(204, 148, 62)";
    ctx.beginPath();
    ctx.ellipse(0.14, -2.5, 0.38, 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 246, 220, 0.85)";
    ctx.beginPath();
    ctx.arc(0.26, -2.62, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function nameTag(ctx: Ctx, font: string, name: string, x: number, y: number) {
    ctx.font = `500 1.55px ${font}`;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgb(244, 230, 200)";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 5;
    ctx.fillText(name, x, y);
    ctx.shadowBlur = 0;
}

function drawShip(ctx: Ctx, scene: MissionScene) {
    const { plan, t, unit, clock } = scene;
    const p = plan.ship(t);
    const heading = shipHeading(scene, p);
    const nearMoon = t > 44 && t < 98;
    const side = sunSide(nearMoon ? scene.moonSun : scene.earthSun, heading);
    const burn = shipBurn(scene);
    const air = 1 - smoothstep(T.boosters - 1, T.boosters + 2.5, t);
    const s = unit * padScale(t) * (1 - 0.3 * smoothstep(T.entry, T.chutes, t));
    const heat =
        smoothstep(T.entry - 0.6, T.entry + 1.4, t) *
        (1 - smoothstep(T.chutes - 1.9, T.chutes - 0.3, t));

    ctx.save();
    ctx.globalAlpha *= 1 - smoothstep(T.splash + 1.6, T.end - 0.4, t);
    if (heat > 0.01) drawEntryWake(ctx, scene, heat, s);
    place(ctx, p.x, p.y, heading, s, () => {
        if (t < T.orbit) {
            if (t < T.boosters) {
                for (const y of [-4.15, 4.15]) {
                    ctx.save();
                    ctx.translate(0, y);
                    plume(ctx, -40.6, 1.5, burn, air, clock + y);
                    ctx.restore();
                }
            }
            plume(ctx, -40.8, 2.4, burn, air, clock);
            coreStage(ctx, side);
            if (t < T.boosters) boosters(ctx, side);
        }
        if (t < T.upperStage) {
            if (t >= T.orbit) plume(ctx, -15.8, 1.6, burn, 0, clock);
            upperStage(ctx, side);
        }
        if (t < T.entry - 3) {
            if (t >= T.upperStage) plume(ctx, -4.8, 1.25, burn, 0, clock);
            const wings = smoothstep(T.orbit + 1.5, T.orbit + 5, t);
            crewShip(ctx, side, wings, 0.35 + Math.sin(t * 0.11) * 0.5);
            if (t < T.boosters + 1.4) escapeTower(ctx, side);
        } else {
            capsule(ctx, side, smoothstep(T.entry, T.chutes, t));
        }
        // The lander travels on the nose until it is needed
        if (
            plan.kind === "landing" &&
            t >= T.upperStage + 1.5 &&
            (t < plan.landerFrom ||
                (t >= plan.landerTo && t < plan.landerTo + 0.6))
        ) {
            ctx.save();
            ctx.globalAlpha *= smoothstep(
                T.upperStage + 1.5,
                T.upperStage + 4,
                t
            );
            ctx.translate(11.5, 0);
            ctx.scale(-1, 1);
            landerBody(ctx, side, 0, t < plan.landerFrom);
            ctx.restore();
        }
        // Small thrusters steady the ship whenever it turns
        const turning =
            plan.kind === "comet"
                ? (t > 66 && t < 68.5) || (t > 84 && t < 86)
                : (t > 42.5 && t < 45.5) || (t > 53.4 && t < 56);
        if ((turning || (t > 62 && t < 68)) && clock % 0.7 < 0.16 && t < 100) {
            const flank = clock % 1.4 < 0.7 ? 1 : -1;
            glow(ctx, -2, flank * 3.6, 2.6, "214, 228, 255", 0.6);
            glow(ctx, 2.6, -flank * 3.6, 2.6, "214, 228, 255", 0.6);
        }
        if (heat > 0.01) {
            ctx.globalCompositeOperation = "lighter";
            glow(ctx, 2.6, 0, 9, "255, 190, 120", 0.85 * heat);
            glow(ctx, 2.2, 0, 4, "255, 246, 226", 0.9 * heat);
            ctx.globalCompositeOperation = "source-over";
        }
        const open = smoothstep(T.chutes + 0.2, T.chutes + 1.6, t);
        if (open > 0) {
            ctx.save();
            ctx.globalAlpha *= 1 - smoothstep(T.splash, T.splash + 1.4, t);
            parachutes(ctx, open);
            ctx.restore();
        }
        // Position lights
        if (t > T.upperStage && t < T.entry - 3 && clock % 1.9 < 0.12) {
            glow(ctx, 0, 2.3, 2.4, "255, 255, 255", 0.9);
        }
    });
    ctx.restore();
}

function drawLander(ctx: Ctx, scene: MissionScene) {
    const { plan, t, unit, clock, moonSun, moon } = scene;
    if (!plan.lander || t < plan.landerFrom) return;
    const p = plan.lander(t);
    const along = angleOf(p);
    const down = t < 72;
    const heading = down
        ? lerpAngle(
              along + Math.PI,
              plan.siteAngle,
              smoothstep(plan.landerFrom + 1.5, 69, t)
          )
        : t < 84
          ? plan.siteAngle
          : lerpAngle(plan.siteAngle, along, smoothstep(84.6, 88, t));
    const burn = down
        ? smoothstep(plan.landerFrom + 1.5, plan.landerFrom + 3, t) *
          (1 - smoothstep(71.2, 71.8, t)) *
          0.85
        : smoothstep(83.8, 84.2, t) * (1 - smoothstep(88, 90, t));
    const side = sunSide(moonSun, heading);
    const legs = smoothstep(plan.landerFrom + 0.5, plan.landerFrom + 3, t);
    // Going up, the lower half stays behind on the ground
    const hasBase = t < 84;
    ctx.save();
    ctx.globalAlpha *= 1 - smoothstep(T.splash + 1, T.end, t);
    if (!hasBase) {
        place(
            ctx,
            moon.x +
                Math.cos(plan.siteAngle) * (moon.discR + LANDER_FEET * unit),
            moon.y +
                Math.sin(plan.siteAngle) * (moon.discR + LANDER_FEET * unit),
            plan.siteAngle,
            unit,
            () => {
                ctx.save();
                ctx.beginPath();
                ctx.rect(-8, -8, 8.3, 16);
                ctx.clip();
                landerBody(ctx, sunSide(moonSun, plan.siteAngle), 1, true);
                ctx.restore();
            }
        );
    }
    ctx.restore();
    if (t >= plan.landerTo) return;
    place(ctx, p.x, p.y, heading, unit, () => {
        plume(ctx, hasBase ? -3.4 : -0.6, 0.85, burn, 0, clock);
        landerBody(ctx, side, legs, hasBase);
    });
}

function drawSplash(ctx: Ctx, scene: MissionScene) {
    const { plan, t, unit } = scene;
    const age = t - T.splash;
    if (age < -0.2 || age > 4.6) return;
    const p = plan.ship(T.splash);
    ctx.save();
    for (let i = 0; i < 3; i++) {
        const q = (age - i * 0.45) / 3.4;
        if (q <= 0 || q >= 1) continue;
        ctx.strokeStyle = `rgba(214, 232, 244, ${0.6 * (1 - q)})`;
        ctx.lineWidth = 0.9 * unit * (1 - q) + 0.2;
        ctx.beginPath();
        ctx.ellipse(
            p.x,
            p.y,
            (2 + q * 13) * unit,
            (1.3 + q * 8.5) * unit,
            0,
            0,
            Math.PI * 2
        );
        ctx.stroke();
    }
    ctx.restore();
}

/** The path flown in the last seconds and, on request, the path still ahead. */
export function drawPath(
    ctx: Ctx,
    scene: MissionScene,
    layer: "behind" | "front",
    showAhead: boolean
) {
    const { plan, t, compact } = scene;
    ctx.save();
    ctx.lineWidth = compact ? 0.7 : 0.95;
    const steps = 74;
    let last = plan.ship(t);
    for (let i = 1; i <= steps; i++) {
        const at = t - i * 0.14;
        if (at < T.liftoff || t > T.splash) break;
        const p = plan.ship(at);
        if (p.z < 0 === (layer === "behind")) {
            const fade = 1 - i / steps;
            ctx.strokeStyle = `rgba(206, 216, 236, ${(compact ? 0.2 : 0.26) * fade * fade})`;
            ctx.beginPath();
            ctx.moveTo(last.x, last.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        }
        last = p;
    }
    if (showAhead && layer === "front") {
        ctx.fillStyle = "rgba(209, 186, 146, 0.5)";
        const seconds = Math.min(46, T.splash - t);
        let from = plan.ship(t);
        let gone = 0;
        for (let at = t; at < t + seconds; at += 0.12) {
            const p = plan.ship(Math.max(T.liftoff, at));
            gone += Math.hypot(p.x - from.x, p.y - from.y);
            from = p;
            if (gone < 9) continue;
            gone = 0;
            if (p.z < 0) continue;
            ctx.globalAlpha = 0.75 * (1 - (at - t) / seconds);
            ctx.fillRect(p.x - 0.6, p.y - 0.6, 1.2, 1.2);
        }
    }
    ctx.restore();
}

/** Everything hidden behind the Earth or the Moon right now. */
export function drawMissionBehind(ctx: Ctx, scene: MissionScene) {
    const { plan, t } = scene;
    drawStation(ctx, scene, true);
    if (t < T.end && plan.ship(t).z < 0) drawShip(ctx, scene);
}

export function drawMissionFront(ctx: Ctx, scene: MissionScene) {
    const { plan, t } = scene;
    drawSmoke(ctx, scene);
    drawFallenStages(ctx, scene);
    drawLandingSite(ctx, scene);
    drawStation(ctx, scene, false);
    drawSplash(ctx, scene);
    if (t < T.end && plan.ship(t).z >= 0) drawShip(ctx, scene);
    drawLander(ctx, scene);
}

function drawStation(ctx: Ctx, scene: MissionScene, behind: boolean) {
    const { plan, t, unit, clock, moonSun } = scene;
    if (!plan.station) return;
    const shown = smoothstep(4, 14, t) * (1 - smoothstep(116, 126, t));
    const p = plan.station(t);
    if (shown <= 0 || p.z < 0 !== behind) return;
    // While docked, both hang on one straight line
    const near = plan.ship(t);
    const together = smoothstep(66, 68, t) * (1 - smoothstep(84, 85.5, t));
    const straight = angleOf(near);
    const heading = lerpAngle(angleOf(p), straight, together);
    const x = p.x + (near.x + near.tx * DOCK_GAP * unit - p.x) * together;
    const y = p.y + (near.y + near.ty * DOCK_GAP * unit - p.y) * together;
    ctx.save();
    ctx.globalAlpha *= shown;
    place(ctx, x, y, heading, unit, () =>
        moonStation(ctx, sunSide(moonSun, heading), clock)
    );
    ctx.restore();
}

/** What the close-up camera should look at, and how many times to enlarge it. */
export function getCameraShot(scene: MissionScene): {
    x: number;
    y: number;
    zoom: number;
    /** Which way is up in the picture, as a direction on the screen. */
    up: number;
} {
    const { plan, t, unit } = scene;
    const ship = plan.ship(t);
    let { x, y } = ship;
    const walking = smoothstep(73, 75, t) * (1 - smoothstep(81.5, 83.5, t));
    const rocket = 1 - smoothstep(T.orbit, T.orbit + 3, t);
    if (rocket > 0) {
        const back = 14 * unit * padScale(t) * rocket;
        x -= ship.tx * back;
        y -= ship.ty * back;
    }
    if (plan.lander && t >= plan.landerFrom && t < plan.landerTo) {
        const p = plan.lander(t);
        const w =
            smoothstep(plan.landerFrom, plan.landerFrom + 1.5, t) *
            (1 - smoothstep(plan.landerTo - 1.5, plan.landerTo, t));
        x += (p.x - x) * w;
        y += (p.y - y) * w;
        // Make room for the explorers and their flag
        x -= Math.sin(plan.siteAngle) * walking * 9 * unit;
        y += Math.cos(plan.siteAngle) * walking * 9 * unit;
    }
    if (plan.station) {
        const w = smoothstep(62, 67, t) * (1 - smoothstep(84, 88, t));
        x += ship.tx * 9 * unit * w;
        y += ship.ty * 9 * unit * w;
    }
    // Beside the comet, keep both the ship and the comet in the picture
    const beside =
        plan.kind === "comet"
            ? smoothstep(72, 76, t) * (1 - smoothstep(85, 89, t))
            : 0;
    x += (scene.comet.x - x) * 0.5 * beside;
    y += (scene.comet.y - y) * 0.5 * beside;
    const close =
        5.4 -
        2.1 * rocket -
        1.9 * smoothstep(T.entry - 1, T.entry + 1, t) +
        1.4 * smoothstep(T.chutes, T.chutes + 2, t) +
        (plan.kind === "landing"
            ? 1.1 * smoothstep(68, 72, t) * (1 - smoothstep(84, 87, t)) +
              2.1 * walking
            : 0) -
        (plan.kind === "station"
            ? 1 * smoothstep(60, 66, t) * (1 - smoothstep(85, 90, t))
            : 0) -
        2.2 * beside;
    // Stand upright on the launch pad and on the Moon
    let up = lerpAngle(
        plan.padAngle,
        -Math.PI / 2,
        smoothstep(T.boosters - 2, T.orbit + 1, t)
    );
    if (plan.kind === "landing") {
        const w = smoothstep(62, 68, t) * (1 - smoothstep(87, 93, t));
        up = lerpAngle(up, plan.siteAngle, w);
    }
    // Small screens look closer, unless the picture has more than one subject
    const crowd = Math.max(
        beside,
        smoothstep(T.chutes - 1, T.chutes + 1, t),
        plan.lander || plan.station
            ? smoothstep(58, 62, t) * (1 - smoothstep(88, 92, t))
            : 0
    );
    const closer = scene.compact ? 1 + 0.28 * (1 - crowd) : 1;
    return { x, y, zoom: (close * closer) / unit, up };
}

/** The small second picture: Zayan and the ship, while the others are away. */
export function getShipShot(scene: MissionScene) {
    const { plan, t, unit } = scene;
    const shown = plan.lander
        ? smoothstep(plan.landerFrom + 1.5, plan.landerFrom + 2.5, t) *
          (1 - smoothstep(plan.landerTo - 3, plan.landerTo - 2, t))
        : 0;
    const { x, y } = plan.ship(t);
    return { x, y, zoom: 2.6 / unit, up: -Math.PI / 2, shown };
}

export { clamp01 };
