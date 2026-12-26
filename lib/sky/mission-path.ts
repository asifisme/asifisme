import { T, type MissionKind } from "@/lib/sky/mission-story";

/**
 * The flight itself, as pure functions of time. Every leg is joined to the next
 * with the same position, direction and speed, so the ship never jumps, and any
 * moment can be drawn on its own: that is what makes the trail, the smoke and
 * jumping to a stage possible without keeping any history.
 */

export interface Body {
    x: number;
    y: number;
    discR: number;
}

export interface MissionSky {
    earth: Body;
    moon: Body;
    comet: { x: number; y: number; scale: number };
    /** The launch pad at the moment of liftoff. */
    pad: { x: number; y: number };
    /** The place in the ocean, at the moment of splashdown. */
    splash: { x: number; y: number };
    /** Pixels for one unit of a spacecraft drawing. */
    unit: number;
}

/** A place on the path, heading along (tx, ty) at `v` pixels a second. */
export interface PathPoint {
    x: number;
    y: number;
    tx: number;
    ty: number;
    v: number;
    /** Below zero while hidden behind the Earth or the Moon. */
    z: number;
}

type Leg = (t: number) => PathPoint;

const TAU = Math.PI * 2;
/** Length of the rocket below the crew ship, in drawing units. */
export const ROCKET_TAIL = 42;
/** Height of the lander's cabin above its feet, in drawing units. */
export const LANDER_FEET = 4.6;
/** Distance between the centres of the ship and the station when docked. */
export const DOCK_GAP = 17;

export function clamp01(v: number): number {
    return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
}

export function lerpAngle(a: number, b: number, t: number): number {
    const diff = ((((b - a) % TAU) + TAU * 1.5) % TAU) - Math.PI;
    return a + diff * t;
}

const wrap = (a: number) => ((a % TAU) + TAU) % TAU;

/** An inclined circular orbit seen from the side: an ellipse, half of it hidden. */
export function orbitPoint(
    body: Body,
    phi: number,
    rx: number,
    ry: number,
    tilt: number,
    dir: -1 | 1
): PathPoint {
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const lx = body.discR * rx * c;
    const ly = body.discR * ry * s;
    const dx = -body.discR * rx * s * dir;
    const dy = body.discR * ry * c * dir;
    const vx = dx * ct - dy * st;
    const vy = dx * st + dy * ct;
    const v = Math.hypot(vx, vy) || 1;
    return {
        x: body.x + lx * ct - ly * st,
        y: body.y + lx * st + ly * ct,
        tx: vx / v,
        ty: vy / v,
        /** Pixels for each radian; multiply by the turning rate for a speed. */
        v,
        z: s,
    };
}

/** Where on an orbit the ship is heading straight along (dx, dy). */
function findDeparture(
    at: (phi: number) => PathPoint,
    dx: number,
    dy: number
): number {
    let best = 0;
    let bestDot = -2;
    for (let i = 0; i < 180; i++) {
        const phi = (i / 180) * TAU;
        const p = at(phi);
        const dot = p.tx * dx + p.ty * dy;
        if (dot > bestDot) {
            bestDot = dot;
            best = phi;
        }
    }
    return best;
}

const LEG_STEPS = 56;

/** A free flight from one point to another, matching the speed at both ends. */
function flight(
    from: PathPoint,
    to: PathPoint,
    startAt: number,
    endAt: number,
    bend = 0.36
): Leg {
    const span = Math.hypot(to.x - from.x, to.y - from.y);
    const h = span * bend;
    const xs = [from.x, from.x + from.tx * h, to.x - to.tx * h, to.x];
    const ys = [from.y, from.y + from.ty * h, to.y - to.ty * h, to.y];
    const bez = (p: number[], u: number) => {
        const i = 1 - u;
        return (
            i * i * i * p[0] +
            3 * i * i * u * p[1] +
            3 * i * u * u * p[2] +
            u * u * u * p[3]
        );
    };
    const slope = (p: number[], u: number) => {
        const i = 1 - u;
        return (
            3 * i * i * (p[1] - p[0]) +
            6 * i * u * (p[2] - p[1]) +
            3 * u * u * (p[3] - p[2])
        );
    };
    const lengths = new Float64Array(LEG_STEPS + 1);
    let px = xs[0];
    let py = ys[0];
    for (let i = 1; i <= LEG_STEPS; i++) {
        const x = bez(xs, i / LEG_STEPS);
        const y = bez(ys, i / LEG_STEPS);
        lengths[i] = lengths[i - 1] + Math.hypot(x - px, y - py);
        px = x;
        py = y;
    }
    const total = lengths[LEG_STEPS] || 1;
    const seconds = endAt - startAt;
    // Hermite easing stays one-way while both slopes are at most three
    const m0 = Math.min(3, (from.v * seconds) / total);
    const m1 = Math.min(3, (to.v * seconds) / total);

    return (t) => {
        const q = clamp01((t - startAt) / seconds);
        const q2 = q * q;
        const q3 = q2 * q;
        const f = m0 * (q - 2 * q2 + q3) + 3 * q2 - 2 * q3 + m1 * (q3 - q2);
        const rate =
            m0 * (1 - 4 * q + 3 * q2) + 6 * q - 6 * q2 + m1 * (3 * q2 - 2 * q);
        const goal = clamp01(f) * total;
        let lo = 0;
        let hi = LEG_STEPS;
        while (hi - lo > 1) {
            const mid = (lo + hi) >> 1;
            if (lengths[mid] <= goal) lo = mid;
            else hi = mid;
        }
        const u =
            (lo + (goal - lengths[lo]) / (lengths[hi] - lengths[lo] || 1)) /
            LEG_STEPS;
        const tx = slope(xs, u);
        const ty = slope(ys, u);
        const mag = Math.hypot(tx, ty) || 1;
        return {
            x: bez(xs, u),
            y: bez(ys, u),
            tx: tx / mag,
            ty: ty / mag,
            v: (Math.max(0, rate) * total) / seconds,
            z: 1,
        };
    };
}

const BURN = 3;

/**
 * Progress round an orbit that starts `fastIn` times faster than it cruises,
 * brakes for a few seconds, and speeds up again to `fastOut` before it leaves.
 */
function sweepProgress(
    tau: number,
    seconds: number,
    fastIn: number,
    fastOut: number
): { done: number; total: number } {
    const run = (x: number) => {
        const a = Math.max(0, Math.min(x, BURN));
        const b = Math.max(0, Math.min(x - (seconds - BURN), BURN));
        return (
            x +
            (fastIn - 1) * (a - (a * a) / (2 * BURN)) +
            ((fastOut - 1) * b * b) / (2 * BURN)
        );
    };
    return { done: run(tau), total: run(seconds) };
}

export interface MissionPlan {
    kind: MissionKind;
    /** The crew ship. */
    ship: Leg;
    /** The lander between leaving the ship and docking again. */
    lander: Leg | null;
    landerFrom: number;
    landerTo: number;
    /** Direction straight up at the launch pad and at the landing site. */
    padAngle: number;
    siteAngle: number;
    site: { x: number; y: number };
    station: Leg | null;
    /** When the ship reaches the Moon and when it leaves. */
    moonFrom: number;
    moonTo: number;
}

export function planMission(
    kind: MissionKind,
    missionNumber: number,
    world: MissionSky
): MissionPlan {
    const { earth, moon, comet, pad, splash, unit } = world;
    const variety = ((missionNumber * 0.618) % 1) - 0.5;
    const earthDir: -1 | 1 = missionNumber % 2 === 1 ? -1 : 1;
    // Arriving against its first turn gives the figure of eight of real flights
    const moonDir: -1 | 1 = earthDir === 1 ? -1 : 1;

    const aroundEarth = (phi: number) =>
        orbitPoint(earth, phi, 1.45, 0.88, -0.42 + variety * 0.4, earthDir);
    const aroundMoon = (phi: number) =>
        orbitPoint(moon, phi, 1.78, 0.92, 0.3 + variety * 0.4, moonDir);

    const gap = Math.hypot(moon.x - earth.x, moon.y - earth.y) || 1;
    const outX = (moon.x - earth.x) / gap;
    const outY = (moon.y - earth.y) / gap;

    // ---- Up from the pad and once or twice round the Earth ----
    const padAngle = Math.atan2(pad.y - earth.y, pad.x - earth.x);
    const upX = Math.cos(padAngle);
    const upY = Math.sin(padAngle);
    let nearest = 0;
    let nearestD = Infinity;
    for (let i = 0; i < 180; i++) {
        const p = aroundEarth((i / 180) * TAU);
        const d = Math.hypot(
            p.x - (earth.x + upX * earth.discR * 1.4),
            p.y - (earth.y + upY * earth.discR * 1.4)
        );
        if (d < nearestD) {
            nearestD = d;
            nearest = (i / 180) * TAU;
        }
    }
    const parkFrom = nearest + earthDir * 0.95;
    const parkTo = findDeparture(aroundEarth, outX, outY);
    const parkSeconds = T.tli - T.orbit;
    let parkSweep = wrap((parkTo - parkFrom) * earthDir);
    while (parkSweep < TAU * 1.12) parkSweep += TAU;
    const park: Leg = (t) => {
        const { done, total } = sweepProgress(
            t - T.orbit,
            parkSeconds,
            1,
            1.45
        );
        const p = aroundEarth(parkFrom + earthDir * parkSweep * (done / total));
        const boost = 1 + 0.45 * clamp01((t - (T.tli - BURN)) / BURN);
        p.v *= (parkSweep / total) * boost;
        return p;
    };
    const tail = ROCKET_TAIL * unit * padScale(0);
    const ascent = flight(
        {
            x: pad.x + upX * tail,
            y: pad.y + upY * tail,
            tx: upX,
            ty: upY,
            v: 0,
            z: 1,
        },
        park(T.orbit),
        T.liftoff,
        T.orbit,
        0.34
    );

    // ---- Round the Moon ----
    const isComet = kind === "comet";
    const moonFrom = isComet ? 47 : 50;
    const moonTo = isComet ? 53 : 95;
    const target = isComet
        ? { x: comet.x - 34 * comet.scale, y: comet.y + 24 * comet.scale }
        : earth;
    const awayD = Math.hypot(target.x - moon.x, target.y - moon.y) || 1;
    const awayX = (target.x - moon.x) / awayD;
    const awayY = (target.y - moon.y) / awayD;
    const moonIn = findDeparture(aroundMoon, outX, outY);
    const moonOut = findDeparture(aroundMoon, awayX, awayY);
    let moonSweep = wrap((moonOut - moonIn) * moonDir);
    if (isComet) {
        if (moonSweep < 1.4) moonSweep += TAU;
    } else {
        moonSweep += TAU * 4;
    }
    const fast = isComet ? 1 : 1.5;
    const moonSeconds = moonTo - moonFrom;
    // The station is ahead: the ship catches up with it, and backs away after
    const chase = kind === "station" ? 1.5 : 0;
    const backOff = kind === "station" ? 0.9 : 0;
    const cruise = moonSweep - chase + backOff;
    const moonPhi = (t: number) => {
        const { done, total } = sweepProgress(
            t - moonFrom,
            moonSeconds,
            fast,
            fast
        );
        return (
            moonIn +
            moonDir *
                ((cruise * done) / total +
                    chase * smoothstep(moonFrom, 68, t) -
                    backOff * smoothstep(84.5, 91.5, t))
        );
    };
    const moonSpeed = (t: number) => {
        const a = Math.max(moonFrom, t - 0.05);
        const b = Math.min(moonTo, t + 0.05);
        return ((moonPhi(b) - moonPhi(a)) * moonDir) / (b - a);
    };
    const orbitMoon: Leg = (t) => {
        const p = aroundMoon(moonPhi(t));
        p.v *= moonSpeed(t);
        return p;
    };

    const outbound = flight(park(T.tli), orbitMoon(moonFrom), T.tli, moonFrom);

    // ---- Home: meet the air along the limb, on the side of the splash site ----
    let entry: PathPoint | null = null;
    let entryScore = -Infinity;
    const homeFrom = isComet ? target : moon;
    const homeD = Math.hypot(earth.x - homeFrom.x, earth.y - homeFrom.y) || 1;
    const homeX = (earth.x - homeFrom.x) / homeD;
    const homeY = (earth.y - homeFrom.y) / homeD;
    for (const dir of [-1, 1]) {
        for (let i = 0; i < 72; i++) {
            const a = (i / 72) * TAU;
            const x = earth.x + Math.cos(a) * earth.discR * 1.12;
            const y = earth.y + Math.sin(a) * earth.discR * 1.12;
            const tx = -Math.sin(a) * dir;
            const ty = Math.cos(a) * dir;
            const toSplash =
                Math.hypot(splash.x - x, splash.y - y) / earth.discR;
            const ahead =
                ((splash.x - x) * tx + (splash.y - y) * ty) / earth.discR;
            const score =
                (tx * homeX + ty * homeY) * 1.5 +
                Math.min(ahead, 0.8) -
                Math.abs(toSplash - 1) * 0.5;
            if (score > entryScore) {
                entryScore = score;
                entry = { x, y, tx, ty, v: 0, z: 1 };
            }
        }
    }
    const gate = entry!;

    let homeLeg: Leg;
    let beside: Leg | null = null;
    let toComet: Leg | null = null;
    const homeAt = isComet ? 86 : moonTo;
    const homeSpeed = (d: number) => (1.75 * d) / (T.entry - homeAt);
    if (isComet) {
        const hold = (t: number, v = 0): PathPoint => {
            const drift = (t - 74) / 12;
            return {
                x: target.x + drift * 16 * comet.scale,
                y: target.y + drift * 9 * comet.scale,
                tx: 0.87,
                ty: 0.49,
                v,
                z: 1,
            };
        };
        const crawl = (18.4 * comet.scale) / 12;
        toComet = flight(orbitMoon(moonTo), hold(74, crawl), moonTo, 74);
        beside = (t) => hold(t, crawl);
        gate.v = homeSpeed(homeD);
        homeLeg = flight(hold(86, crawl), gate, homeAt, T.entry);
    } else {
        gate.v = homeSpeed(homeD);
        homeLeg = flight(orbitMoon(moonTo), gate, homeAt, T.entry);
    }

    // ---- Through the air, then under parachutes ----
    const chuteX = splash.x + (gate.x - splash.x) * 0.1;
    const chuteY = splash.y - earth.discR * 0.2;
    const dropD = Math.hypot(splash.x - chuteX, splash.y - chuteY) || 1;
    const under: PathPoint = {
        x: chuteX,
        y: chuteY,
        tx: (splash.x - chuteX) / dropD,
        ty: (splash.y - chuteY) / dropD,
        v: dropD / (T.splash - T.chutes),
        z: 1,
    };
    const reentry = flight(gate, under, T.entry, T.chutes, 0.42);
    const descent = flight(
        under,
        { ...under, x: splash.x, y: splash.y },
        T.chutes,
        T.splash
    );

    /** The start and end of a leg can still be behind the world it touches. */
    const hiddenBy = (p: PathPoint, body: Body, z: number) => {
        if (
            z < 0 &&
            Math.hypot(p.x - body.x, p.y - body.y) < body.discR * 1.75
        ) {
            p.z = -1;
        }
        return p;
    };
    const leaveZ = park(T.tli).z;
    const reachZ = orbitMoon(moonFrom).z;
    const exitZ = orbitMoon(moonTo).z;
    const parkZ = park(T.orbit).z;

    const ship: Leg = (t) => {
        if (t < T.orbit) {
            const p = ascent(t);
            return t > T.orbit - 3 ? hiddenBy(p, earth, parkZ) : p;
        }
        if (t < T.tli) return park(t);
        if (t < moonFrom) {
            const p = outbound(t);
            return t < (T.tli + moonFrom) / 2
                ? hiddenBy(p, earth, leaveZ)
                : hiddenBy(p, moon, reachZ);
        }
        if (t < moonTo) return orbitMoon(t);
        if (toComet && t < 74) return hiddenBy(toComet(t), moon, exitZ);
        if (beside && t < homeAt) return beside(t);
        if (t < T.entry) {
            const p = homeLeg(t);
            return isComet ? p : hiddenBy(p, moon, exitZ);
        }
        return t < T.chutes ? reentry(t) : descent(t);
    };

    // ---- The lander's own journey ----
    const siteAngle = 0.12 + (((missionNumber * 0.381) % 1) - 0.5) * 0.9;
    const siteX = Math.cos(siteAngle);
    const siteY = Math.sin(siteAngle);
    const footR = moon.discR + LANDER_FEET * unit;
    const site = {
        x: moon.x + siteX * moon.discR,
        y: moon.y + siteY * moon.discR,
    };
    let lander: Leg | null = null;
    let landerFrom = 0;
    let landerTo = 0;
    if (kind === "landing") {
        /** In front of the Moon, and as near to the site as the orbit allows. */
        const meet = (from: number, to: number) => {
            let best = from;
            let bestScore = Infinity;
            for (let t = from; t <= to; t += 0.25) {
                const p = orbitMoon(t);
                const score =
                    Math.hypot(p.x - site.x, p.y - site.y) / moon.discR +
                    (p.z > 0.25 ? 0 : 5);
                if (score < bestScore) {
                    bestScore = score;
                    best = t;
                }
            }
            return best;
        };
        landerFrom = meet(56.5, 62.5);
        landerTo = meet(88.5, 93.5);
        const down: PathPoint = {
            x: moon.x + siteX * footR,
            y: moon.y + siteY * footR,
            tx: -siteX,
            ty: -siteY,
            v: 0,
            z: 1,
        };
        const land = flight(orbitMoon(landerFrom), down, landerFrom, 72, 0.6);
        const rise = flight(
            { ...down, tx: siteX, ty: siteY },
            orbitMoon(landerTo),
            84,
            landerTo,
            0.6
        );
        lander = (t) => (t < 72 ? land(t) : t < 84 ? { ...down } : rise(t));
    }

    // ---- The station keeps its place just ahead of the ship ----
    let station: Leg | null = null;
    if (kind === "station") {
        const near = (DOCK_GAP * unit) / (moon.discR * 1.35);
        const docked = moonPhi(76) + moonDir * near;
        const rate = moonSpeed(76) * moonDir;
        station = (t) => aroundMoon(docked + rate * (t - 76));
    }

    return {
        kind,
        ship,
        lander,
        landerFrom,
        landerTo,
        padAngle,
        siteAngle,
        site,
        station,
        moonFrom,
        moonTo,
    };
}

/** The rocket grows a little as it climbs towards the viewer. */
export function padScale(t: number): number {
    return 0.5 + 0.5 * smoothstep(T.liftoff + 1, T.orbit + 1, t);
}
