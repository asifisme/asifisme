/** Camera maths, altitude names and the shareable `?atlas=` parameter. */

export type WorldId = "earth" | "moon";

export interface AtlasCamera {
    lat: number;
    lon: number;
    zoom: number;
    bearing: number;
    pitch: number;
}

export interface AltitudeLevel {
    name: string;
    /** Lowest zoom at which this level applies. */
    from: number;
    /** Camera used when a visitor travels to the level. */
    zoom: number;
    pitch: number;
}

export const ATLAS_PARAM = "atlas";
export const MAX_ZOOM = 17;
export const MAX_PITCH = 72;

export const ALTITUDE_LEVELS: readonly AltitudeLevel[] = [
    { name: "Orbit", from: 0, zoom: 1.6, pitch: 0 },
    { name: "Continent", from: 3, zoom: 4.2, pitch: 0 },
    { name: "Region", from: 6, zoom: 7.4, pitch: 30 },
    { name: "Valley", from: 9, zoom: 10.8, pitch: 56 },
    { name: "City", from: 12, zoom: 13.4, pitch: 42 },
    { name: "Street", from: 14.5, zoom: 15.8, pitch: 56 },
];

export const MOON_LEVELS: readonly AltitudeLevel[] = [
    { name: "Orbit", from: 0, zoom: 1.6, pitch: 0 },
    { name: "Seas", from: 3, zoom: 4, pitch: 10 },
    { name: "Craters", from: 5.4, zoom: 6.6, pitch: 46 },
    { name: "Peaks", from: 8, zoom: 9.4, pitch: 58 },
    { name: "Landing site", from: 12, zoom: 14.6, pitch: 40 },
];

export function levelIndexForZoom(
    zoom: number,
    levels: readonly AltitudeLevel[] = ALTITUDE_LEVELS
): number {
    let index = 0;
    for (let i = 1; i < levels.length; i++) {
        if (zoom >= levels[i].from) index = i;
    }
    return index;
}

/** 0 at the lowest zoom of the first level, 1 at the maximum zoom. */
export function altimeterPosition(
    zoom: number,
    levels: readonly AltitudeLevel[] = ALTITUDE_LEVELS
): number {
    const index = levelIndexForZoom(zoom, levels);
    const from = levels[index].from;
    const to = levels[index + 1]?.from ?? MAX_ZOOM;
    const within = Math.min(1, Math.max(0, (zoom - from) / (to - from)));
    return (index + within) / levels.length;
}

/**
 * How the canvas Earth faces the viewer. It leans 23.44° on its axis and is
 * then tipped 11.5° (see `EARTH_OBLIQUITY_RAD` and `EARTH_VIEW_TILT_RAD` in
 * PaperTexture), which puts this latitude at the centre of the disc and north
 * this far clockwise of "up".
 */
const OBLIQUITY = (23.44 * Math.PI) / 180;
const VIEW_TILT = (11.5 * Math.PI) / 180;
const DEG = 180 / Math.PI;

export const CANVAS_CENTER_LAT =
    Math.asin(-Math.sin(VIEW_TILT) * Math.cos(OBLIQUITY)) * DEG;
export const CANVAS_CENTER_LON_OFFSET =
    Math.atan2(Math.sin(VIEW_TILT) * Math.sin(OBLIQUITY), Math.cos(VIEW_TILT)) *
    DEG;
export const CANVAS_BEARING =
    -Math.atan2(
        Math.sin(OBLIQUITY),
        Math.cos(OBLIQUITY) * Math.cos(VIEW_TILT)
    ) * DEG;

const TILE_SIZE = 512;
const EARTH_CIRCUMFERENCE_M = 40_075_016.686;
/** Camera distance in pixels for MapLibre's default 36.87° field of view. */
const cameraDistance = (viewportHeight: number) => viewportHeight * 1.5;

/** Radius of the globe in the resting orbit view. */
export function orbitDiscRadius(width: number, height: number): number {
    return Math.min(width * 0.44, height * 0.385);
}

/** Where the planet's edge falls on screen, relative to the view's centre. */
export function limbOnScreen(camera: AtlasCamera, viewportHeight: number) {
    const d = cameraDistance(viewportHeight);
    const sphereR =
        (TILE_SIZE * 2 ** camera.zoom) /
        (2 * Math.PI * Math.cos(camera.lat / DEG));
    const down = sphereR * Math.sin(camera.pitch / DEG);
    const away = d + sphereR * Math.cos(camera.pitch / DEG);
    return {
        offsetY: (d * down) / away,
        radius:
            (d * sphereR) /
            Math.sqrt(away * away + down * down - sphereR * sphereR),
    };
}

/** Zoom at which the globe's visible edge has the given radius on screen. */
export function zoomForDiscRadius(
    discR: number,
    lat: number,
    viewportHeight: number
): number {
    const d = cameraDistance(viewportHeight);
    const sphereR =
        (discR * discR + discR * Math.sqrt(discR * discR + d * d)) / d;
    const worldSize = sphereR * 2 * Math.PI * Math.cos(lat / DEG);
    return Math.log2(worldSize / TILE_SIZE);
}

export function cameraAltitudeKm(
    zoom: number,
    lat: number,
    pitch: number,
    viewportHeight: number
): number {
    const metresPerPixel =
        (EARTH_CIRCUMFERENCE_M * Math.cos(lat / DEG)) / (TILE_SIZE * 2 ** zoom);
    return (
        (cameraDistance(viewportHeight) *
            metresPerPixel *
            Math.cos(pitch / DEG)) /
        1000
    );
}

export function formatAltitude(km: number): string {
    if (km >= 100)
        return (
            `${Math.round(km / 10) * 10}`.replace(/\B(?=(\d{3})+$)/g, ",") +
            " km"
        );
    if (km >= 10) return `${Math.round(km)} km`;
    return `${km.toFixed(km >= 1 ? 1 : 2)} km`;
}

export function wrapLon(lon: number): number {
    return ((((lon + 180) % 360) + 360) % 360) - 180;
}

export function formatCoordinates(lat: number, lon: number, digits = 3) {
    const l = wrapLon(lon);
    return `${Math.abs(lat).toFixed(digits)}°\u00a0${lat < 0 ? "S" : "N"}, ${Math.abs(l).toFixed(digits)}°\u00a0${l < 0 ? "W" : "E"}`;
}

/** Great-circle distance in kilometres. */
export function distanceKm(
    aLat: number,
    aLon: number,
    bLat: number,
    bLon: number
): number {
    const dLat = (bLat - aLat) / DEG;
    const dLon = (bLon - aLon) / DEG;
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(aLat / DEG) * Math.cos(bLat / DEG) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Points along the great circle between two places. Longitudes run on past
 * ±180° instead of jumping, so the line crosses the antimeridian cleanly.
 */
export function greatCircle(
    from: { lat: number; lon: number },
    to: { lat: number; lon: number },
    segments = 128
): [number, number][] {
    const vector = (lat: number, lon: number) => [
        Math.cos(lat / DEG) * Math.cos(lon / DEG),
        Math.cos(lat / DEG) * Math.sin(lon / DEG),
        Math.sin(lat / DEG),
    ];
    const a = vector(from.lat, from.lon);
    const b = vector(to.lat, to.lon);
    const dot = Math.min(
        1,
        Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
    );
    const omega = Math.acos(dot);
    const sin = Math.sin(omega);
    if (sin < 1e-6) {
        return [
            [from.lon, from.lat],
            [to.lon, to.lat],
        ];
    }
    const points: [number, number][] = [];
    let previous = from.lon;
    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const p = Math.sin((1 - t) * omega) / sin;
        const q = Math.sin(t * omega) / sin;
        const x = p * a[0] + q * b[0];
        const y = p * a[1] + q * b[1];
        const z = p * a[2] + q * b[2];
        const raw = Math.atan2(y, x) * DEG;
        const lon = previous + wrapLon(raw - previous);
        previous = lon;
        points.push([lon, Math.atan2(z, Math.hypot(x, y)) * DEG]);
    }
    return points;
}

export function clampCamera(camera: AtlasCamera): AtlasCamera {
    const clamp = (v: number, lo: number, hi: number) =>
        Math.min(hi, Math.max(lo, v));
    return {
        lat: clamp(camera.lat, -85, 85),
        lon: wrapLon(camera.lon),
        zoom: clamp(camera.zoom, 0, MAX_ZOOM),
        bearing: wrapLon(camera.bearing),
        pitch: clamp(camera.pitch, 0, MAX_PITCH),
    };
}

const MOON_PREFIX = "moon,";

/** Which world a shared view belongs to. */
export function parseAtlasWorld(search: string): WorldId {
    return new URLSearchParams(search).get(ATLAS_PARAM)?.startsWith(MOON_PREFIX)
        ? "moon"
        : "earth";
}

/**
 * Reads `?atlas=lat,lon,zoom,bearing,pitch`, with `moon,` in front for lunar
 * views; anything malformed is ignored.
 */
export function parseAtlasParam(search: string): AtlasCamera | null {
    const raw = new URLSearchParams(search).get(ATLAS_PARAM);
    if (!raw || raw.length > 80) return null;
    const parts = raw.replace(MOON_PREFIX, "").split(",");
    if (parts.length < 3 || parts.length > 5) return null;
    if (!parts.every((part) => /^-?\d{1,4}(\.\d{1,8})?$/.test(part))) {
        return null;
    }
    const [lat, lon, zoom, bearing = 0, pitch = 0] = parts.map(Number);
    return clampCamera({ lat, lon, zoom, bearing, pitch });
}

export function hasAtlasParam(search: string): boolean {
    return new URLSearchParams(search).has(ATLAS_PARAM);
}

/** The current page address with the camera added, or removed when null. */
export function atlasUrl(
    camera: AtlasCamera | null,
    world: WorldId = "earth"
): string {
    const others = window.location.search
        .replace(/^\?/, "")
        .split("&")
        .filter((pair) => pair && !/^atlas(=|$)/.test(pair));
    if (camera) {
        const digits = camera.zoom >= 12 ? 5 : 3;
        others.push(
            `${ATLAS_PARAM}=${world === "moon" ? MOON_PREFIX : ""}${[
                camera.lat.toFixed(digits),
                wrapLon(camera.lon).toFixed(digits),
                camera.zoom.toFixed(2),
                camera.bearing.toFixed(0),
                camera.pitch.toFixed(0),
            ].join(",")}`
        );
    }
    const query = others.length > 0 ? `?${others.join("&")}` : "";
    return `${window.location.pathname}${query}${window.location.hash}`;
}
