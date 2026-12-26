import {
    GPUInitializationError,
    Map as GlobeMap,
    setWorkerUrl,
    type GeoJSONSource,
    type MapGeoJSONFeature,
    type VectorTileSource,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
    registerLunarProtocol,
    warmLunarGround,
} from "@/lib/earth-atlas/moon-ground";
import {
    APOLLO_SITES,
    nearApollo,
    SURFACE,
} from "@/lib/earth-atlas/moon-sources";
import {
    buildMoonStyle,
    MOON_LABELS,
    MOON_OPEN_ZOOM,
    readMoonNames,
    setMoonViewPaint,
} from "@/lib/earth-atlas/moon-style";
import { ATLAS_SOURCES, type AtlasSourceId } from "@/lib/earth-atlas/sources";
import {
    buildAtlasStyle,
    CLICKABLE_LABELS,
    DRAPE_LAYER,
    IMAGERY_LAYERS,
    isImageryVisible,
    NIGHT_LAYER,
    PLACE_LABELS,
    rasterSource,
    viewPaint,
    type AtlasView,
} from "@/lib/earth-atlas/style";
import {
    ALTITUDE_LEVELS,
    distanceKm,
    greatCircle,
    MAX_PITCH,
    MAX_ZOOM,
    MOON_LEVELS,
    orbitDiscRadius,
    wrapLon,
    zoomForDiscRadius,
    type AtlasCamera,
    type WorldId,
} from "@/lib/earth-atlas/view";

// Bundled next to the library, so its version always matches the package.
setWorkerUrl(
    new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href
);

export type AtlasFault = "unsupported" | "unreachable";

export interface AtlasSpot {
    name: string | null;
    lat: number;
    lon: number;
}

export interface AtlasEvents {
    /** Every camera frame. Write to the DOM here, not to React state. */
    onFrame(camera: AtlasCamera): void;
    /** A flight is leaving for somewhere else. */
    onDepart(): void;
    /** The camera came to rest. */
    onSettle(camera: AtlasCamera, spot: AtlasSpot): void;
    /** One of the marked places was clicked. */
    onPlace(id: string): void;
    /** Empty ground was clicked. */
    onGround(spot: AtlasSpot): void;
    /** The visitor took over; flights and drifting have already stopped. */
    onInput(): void;
    onViewForced(view: AtlasView): void;
    onNotice(message: string): void;
    onFault(fault: AtlasFault): void;
}

export interface AtlasEngineOptions {
    container: HTMLElement;
    world: WorldId;
    camera: AtlasCamera;
    view: AtlasView;
    reducedMotion: boolean;
    /** Data saver: no terrain and no imagery. */
    lite: boolean;
    events: AtlasEvents;
}

type SourceKey = AtlasSourceId | "relief" | "underpaint" | "lunar";
type AutoMotion = "none" | "spin" | "drift";

const SPIN_DEG_PER_SEC = 1.5;
const DRIFT_DEG_PER_SEC = 0.7;
const SPIN_REST_LAT = 14;
const IDLE_SPIN_AFTER_MS = 45_000;
const ORBIT_CEILING = 3;
const FAILURES_BEFORE_GIVING_UP = 3;
/** MapLibre measures in Earth metres; the Moon is this much smaller. */
const MOON_RELIEF_SCALE = 3.667;

const wait = (ms: number) =>
    new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export class AtlasEngine {
    private readonly map: GlobeMap;
    private readonly container: HTMLElement;
    private readonly events: AtlasEvents;
    private readonly moon: boolean;
    private readonly labels: readonly string[];
    private readonly reducedMotion: boolean;
    private readonly compact: boolean;
    private readonly abort = new AbortController();

    private view: AtlasView;
    private terrainAllowed: boolean;
    private terrainScale = 0;

    private motion: AutoMotion = "none";
    private motionFrame = 0;
    private lastMotionTime = 0;
    private lastInput = performance.now();
    private everTouched = false;
    private flight = 0;
    private flying = false;
    private haltedAt = -Infinity;
    private lineOwner = 0;

    private readonly loaded = new Set<string>();
    private readonly failures = new Map<string, number>();
    private readonly givenUp = new Set<string>();
    private noticeShown = false;

    private contextLosses = 0;
    private contextTimer = 0;
    private lastRender = 0;
    private frameTotal = 0;
    private frameCount = 0;
    private slowWindows = 0;
    private qualityStep = 0;
    private disposed = false;

    constructor(options: AtlasEngineOptions) {
        this.container = options.container;
        this.events = options.events;
        this.moon = options.world === "moon";
        this.labels = this.moon ? MOON_LABELS : Object.keys(CLICKABLE_LABELS);
        this.reducedMotion = options.reducedMotion;
        this.view = options.view;
        this.terrainAllowed = !options.lite;
        this.compact = window.matchMedia(
            "(max-width: 767px), (pointer: coarse)"
        ).matches;
        const { camera } = options;

        if (this.moon) registerLunarProtocol();
        // Throws GPUInitializationError when WebGL2 is unavailable.
        this.map = new GlobeMap({
            container: options.container,
            style: this.moon
                ? buildMoonStyle(options.view)
                : buildAtlasStyle(options.view),
            center: [camera.lon, camera.lat],
            zoom: camera.zoom,
            bearing: camera.bearing,
            pitch: camera.pitch,
            minZoom: 0,
            maxZoom: MAX_ZOOM,
            maxPitch: MAX_PITCH,
            pixelRatio: this.idealPixelRatio(),
            attributionControl: false,
            fadeDuration: 400,
            // Flights zoom all the way: cancelling would leave them no ground
            cancelPendingTileRequestsWhileZooming: false,
            locale: {
                "Map.Title": `${this.moon ? "The Moon" : "Earth"}. Arrow keys pan, plus and minus zoom, Shift with arrows rotates and tilts.`,
            },
        });
        if (options.lite && !this.moon) {
            this.map.on("style.load", () => {
                this.map.setLayoutProperty(
                    "hillshade-relief",
                    "visibility",
                    "none"
                );
            });
        }
        this.listen();
        if (this.moon) void this.nameTheMoon();
    }

    /** The gazetteer travels separately; without it the Moon is only silent. */
    private async nameTheMoon(): Promise<void> {
        try {
            const [{ MOON_NAMES }] = await Promise.all([
                import("@/lib/earth-atlas/moon-names"),
                this.map.loaded() || this.map.isStyleLoaded()
                    ? undefined
                    : this.map.once("style.load"),
            ]);
            if (this.disposed) return;
            (this.map.getSource("names") as GeoJSONSource | undefined)?.setData(
                readMoonNames(MOON_NAMES)
            );
        } catch {
            // Offline since: the landing sites still carry their names
        }
    }

    // ------------------------------------------------------------------
    // Readiness and teardown
    // ------------------------------------------------------------------

    /** True once there is a planet worth showing, false if none will come. */
    async whenReady(timeoutMs: number): Promise<boolean> {
        const deadline = performance.now() + timeoutMs;
        while (!this.disposed) {
            // Whatever draws the ground at this height is what must be there
            const zoom = this.map.getZoom();
            const base = this.moon
                ? "lunar"
                : this.view === "atlas" || zoom > 13
                  ? "map"
                  : zoom > 7.5
                    ? "region"
                    : "orbit";
            if (this.loaded.has(base) && this.map.isSourceLoaded(base)) {
                return true;
            }
            // One slow tile must not hold the planet back
            const late = performance.now() > deadline - timeoutMs * 0.6;
            if (late && this.loaded.has(base)) return true;
            if (performance.now() > deadline) {
                return ["orbit", "map", "lunar"].some((id) =>
                    this.loaded.has(id)
                );
            }
            if (
                this.givenUp.has("lunar") ||
                (this.givenUp.has("map") && this.givenUp.has("orbit"))
            ) {
                return false;
            }
            await wait(60);
        }
        return false;
    }

    dispose(): void {
        if (this.disposed) return;
        this.disposed = true;
        this.flight++;
        this.stopMotion();
        window.clearTimeout(this.contextTimer);
        this.abort.abort();
        this.map.remove();
    }

    resize(): void {
        this.map.resize();
    }

    // ------------------------------------------------------------------
    // Camera
    // ------------------------------------------------------------------

    camera(): AtlasCamera {
        const center = this.map.getCenter();
        return {
            lat: center.lat,
            lon: wrapLon(center.lng),
            zoom: this.map.getZoom(),
            bearing: this.map.getBearing(),
            pitch: this.map.getPitch(),
        };
    }

    jumpTo(camera: AtlasCamera): void {
        this.map.jumpTo({
            center: [camera.lon, camera.lat],
            zoom: camera.zoom,
            bearing: camera.bearing,
            pitch: camera.pitch,
        });
    }

    /** The resting view of the whole planet from here. */
    orbitCamera(): AtlasCamera {
        const { clientWidth: w, clientHeight: h } = this.container;
        const here = this.camera();
        const lat = Math.min(35, Math.max(-35, here.lat));
        return {
            lat,
            lon: here.lon,
            zoom: Math.min(
                ORBIT_CEILING - 0.05,
                zoomForDiscRadius(orbitDiscRadius(w, h), lat, h)
            ),
            bearing: 0,
            pitch: 0,
        };
    }

    /**
     * Rises, crosses the curve of the Earth and descends. Resolves to false if
     * the visitor interrupted or another flight took over.
     */
    async flyTo(
        target: AtlasCamera,
        options: { line?: boolean; durationMs?: number } = {}
    ): Promise<boolean> {
        const id = ++this.flight;
        this.stopMotion();
        this.events.onDepart();
        // The limit follows once the camera has landed
        if (this.moon) this.map.setMaxZoom(MAX_ZOOM);
        const from = this.camera();
        const km = distanceKm(from.lat, from.lon, target.lat, target.lon);
        const duration =
            options.durationMs ??
            Math.min(8000, 2500 + 5500 * Math.pow(Math.min(1, km / 9000), 0.6));

        if (this.reducedMotion) return this.fadeTo(target, id);

        this.warmGround(target);
        const withLine = Boolean(options.line) && km > 40;
        if (withLine) {
            this.lineOwner = id;
            this.showLine(from, target);
        }

        this.map.flyTo({
            center: [from.lon + wrapLon(target.lon - from.lon), target.lat],
            zoom: target.zoom,
            bearing: target.bearing,
            pitch: target.pitch,
            duration,
            curve: 1.35,
            // Rise, cross and descend in equal measure
            easing: (t) => (1 - Math.cos(Math.PI * t)) / 2,
            essential: true,
        });
        this.flying = true;
        const arrived = await this.whenStill(id, duration);
        if (arrived) this.flying = false;
        if (withLine && !this.disposed && this.lineOwner === id) {
            this.map.setPaintProperty("voyage-line", "line-opacity", 0);
            this.redrawDrape();
        }
        return arrived;
    }

    toLevel(index: number): Promise<boolean> {
        if (index === 0) {
            return this.flyTo(this.orbitCamera(), { durationMs: 2600 });
        }
        const level = (this.moon ? MOON_LEVELS : ALTITUDE_LEVELS)[index];
        const here = this.camera();
        if (
            this.moon &&
            level.zoom > MOON_OPEN_ZOOM &&
            !nearApollo(here.lat, here.lon)
        ) {
            // Nothing sharp below: go where there is
            const site = APOLLO_SITES.map(({ bounds: [w, s, e, n] }) => ({
                lat: (s + n) / 2,
                lon: (w + e) / 2,
            })).sort(
                (a, b) =>
                    distanceKm(here.lat, here.lon, a.lat, a.lon) -
                    distanceKm(here.lat, here.lon, b.lat, b.lon)
            )[0];
            return this.flyTo({
                ...here,
                ...site,
                zoom: level.zoom,
                pitch: level.pitch,
            });
        }
        return this.flyTo(
            { ...here, zoom: level.zoom, pitch: level.pitch },
            { durationMs: 2600 }
        );
    }

    zoomBy(delta: number): void {
        this.takeOver();
        this.map.easeTo({
            zoom: this.map.getZoom() + delta,
            duration: this.reducedMotion ? 0 : 420,
            essential: true,
        });
    }

    /** Arrow keys pressed while a control, not the planet, holds focus. */
    nudge(dx: number, dy: number, turn: boolean): void {
        this.takeOver();
        const still = this.reducedMotion;
        if (turn) {
            this.map.easeTo({
                bearing: this.map.getBearing() + dx * 15,
                pitch: Math.min(
                    MAX_PITCH,
                    Math.max(0, this.map.getPitch() - dy * 10)
                ),
                duration: still ? 0 : 300,
                essential: true,
            });
        } else {
            this.map.panBy([dx * 100, dy * 100], {
                duration: still ? 0 : 300,
                essential: true,
            });
        }
    }

    faceNorth(): void {
        this.takeOver();
        this.map.easeTo({
            bearing: 0,
            pitch: 0,
            duration: this.reducedMotion ? 0 : 900,
            essential: true,
        });
    }

    /** Lifts the camera a little as the return veil closes. */
    rise(durationMs: number): void {
        this.interrupt();
        const here = this.camera();
        const orbit = this.orbitCamera();
        this.map.easeTo({
            zoom: Math.max(orbit.zoom, here.zoom - 2.4),
            pitch: 0,
            duration: durationMs,
            easing: (t) => t * t,
            essential: true,
        });
    }

    /** Stops flights and drifting without counting as the visitor's input. */
    interrupt(): void {
        this.flight++;
        this.flying = false;
        this.stopMotion();
        this.map.stop();
    }

    // ------------------------------------------------------------------
    // Quiet motion: the idle turn in orbit and the drift after landing
    // ------------------------------------------------------------------

    startSpin(): void {
        this.startMotion("spin");
    }

    startDrift(): void {
        this.startMotion("drift");
    }

    private startMotion(motion: AutoMotion): void {
        if (this.reducedMotion || this.disposed) return;
        if (motion === "spin" && this.map.getZoom() >= ORBIT_CEILING) return;
        this.motion = motion;
        this.lastMotionTime = performance.now();
        if (!this.motionFrame) {
            this.motionFrame = requestAnimationFrame(this.moveQuietly);
        }
    }

    private stopMotion(): void {
        this.motion = "none";
        cancelAnimationFrame(this.motionFrame);
        this.motionFrame = 0;
    }

    private readonly moveQuietly = (now: number): void => {
        this.motionFrame = 0;
        if (this.disposed || this.motion === "none") return;
        const dt = Math.min(0.05, (now - this.lastMotionTime) / 1000);
        this.lastMotionTime = now;
        if (this.motion === "spin") {
            const { lng, lat } = this.map.getCenter();
            // The planet arrives leaning away; settle over the lands we know
            const nextLat = this.everTouched
                ? lat
                : lat + (SPIN_REST_LAT - lat) * (1 - Math.exp(-0.22 * dt));
            this.map.jumpTo({ center: [lng - SPIN_DEG_PER_SEC * dt, nextLat] });
        } else {
            this.map.setBearing(this.map.getBearing() + DRIFT_DEG_PER_SEC * dt);
        }
        // Listeners on the move above may already have stopped the motion
        if (!this.disposed && !this.motionFrame) {
            this.motionFrame = requestAnimationFrame(this.moveQuietly);
        }
    };

    // ------------------------------------------------------------------
    // Views and quality
    // ------------------------------------------------------------------

    setView(view: AtlasView): void {
        if (this.disposed) return;
        this.view = view;
        const { map } = this;
        if (this.moon) {
            const [layer, property, value] = setMoonViewPaint(view);
            if (value > 0)
                map.setLayoutProperty(layer, "visibility", "visible");
            else {
                window.setTimeout(() => {
                    if (this.disposed || this.view === "heights") return;
                    map.setLayoutProperty(layer, "visibility", "none");
                    this.redrawDrape();
                }, 700);
            }
            map.setPaintProperty(layer, property, value);
            this.redrawDrape();
            return;
        }
        if (view === "night" && !map.getSource("night")) {
            map.addSource("night", rasterSource("night"));
            map.addLayer(NIGHT_LAYER, "hillshade-relief");
        }
        for (const id of IMAGERY_LAYERS) {
            if (!map.getLayer(id)) continue;
            const visible = isImageryVisible(id, view);
            if (visible) map.setLayoutProperty(id, "visibility", "visible");
            else {
                // Hidden layers stop asking for tiles, but only after the fade
                window.setTimeout(() => {
                    if (
                        !this.disposed &&
                        map.getLayer(id) &&
                        !isImageryVisible(id, this.view)
                    ) {
                        map.setLayoutProperty(id, "visibility", "none");
                    }
                }, 1000);
            }
            if (id === "night") {
                map.setPaintProperty(
                    id,
                    "raster-opacity",
                    visible ? NIGHT_LAYER.paint?.["raster-opacity" as never] : 0
                );
            }
        }
        for (const [layer, property, value] of viewPaint(view)) {
            map.setPaintProperty(layer, property as never, value as never);
        }
        this.redrawDrape();
    }

    /**
     * Over terrain MapLibre keeps the ground as cached textures, and a paint
     * change alone does not refresh them. A change in which layers are visible
     * does, so an empty layer blinks for as long as the fade lasts.
     */
    private redrawDrape(durationMs = 1100): void {
        const until = performance.now() + durationMs;
        let visible = false;
        const step = () => {
            if (this.disposed || !this.map.getLayer(DRAPE_LAYER)) return;
            this.map.setLayoutProperty(
                DRAPE_LAYER,
                "visibility",
                visible ? "visible" : "none"
            );
            visible = !visible;
            if (performance.now() < until && this.terrainScale > 0) {
                requestAnimationFrame(step);
            }
        };
        if (this.terrainScale > 0) step();
    }

    private idealPixelRatio(): number {
        return Math.min(window.devicePixelRatio || 1, this.compact ? 1.5 : 2);
    }

    /** Relief stands 1.3× tall over mountains and true to scale over cities. */
    private syncTerrain(): void {
        if (this.disposed || !this.map.getSource("terrain")) return;
        const zoom = this.map.getZoom();
        let scale = 0;
        const floor =
            (this.terrainScale > 0 ? 5.2 : 5.6) - (this.moon ? 0.8 : 0);
        if (this.terrainAllowed && zoom > floor) {
            scale = zoom < 11.2 ? 1.3 : zoom < 12 ? 1.2 : zoom < 12.7 ? 1.1 : 1;
            if (this.moon) scale *= MOON_RELIEF_SCALE;
        }
        if (scale === this.terrainScale) return;
        this.terrainScale = scale;
        this.map.setTerrain(
            scale > 0 ? { source: "terrain", exaggeration: scale } : null
        );
    }

    private watchFrames(): void {
        const now = performance.now();
        const gap = now - this.lastRender;
        this.lastRender = now;
        // A flight streams a whole new region in; judging the device by it would
        // cost the destination its relief and buildings
        if (this.flying) {
            this.frameTotal = 0;
            this.frameCount = 0;
            this.slowWindows = 0;
            return;
        }
        if (gap > 400 || document.hidden || !this.map.isMoving()) return;
        this.frameTotal += gap;
        if (++this.frameCount < 50) return;
        const average = this.frameTotal / this.frameCount;
        this.frameTotal = 0;
        this.frameCount = 0;
        this.slowWindows = average > 36 ? this.slowWindows + 1 : 0;
        if (this.slowWindows >= 2) {
            this.slowWindows = 0;
            this.lowerQuality();
        }
    }

    private lowerQuality(): void {
        this.qualityStep++;
        // The Moon has no buildings to give up
        if (this.moon && this.qualityStep === 1) this.qualityStep = 2;
        if (this.qualityStep === 1) {
            this.map.setLayoutProperty("building-3d", "visibility", "none");
        } else if (this.qualityStep === 2) {
            this.terrainAllowed = false;
            this.syncTerrain();
        } else if (this.qualityStep === 3) {
            this.map.setPixelRatio(1);
        }
    }

    // ------------------------------------------------------------------
    // Events
    // ------------------------------------------------------------------

    private listen(): void {
        const { map, container } = this;
        const { signal } = this.abort;

        for (const type of ["pointerdown", "wheel", "keydown"] as const) {
            container.addEventListener(type, () => this.takeOver(), {
                signal,
                passive: true,
                capture: true,
            });
        }

        map.on("style.load", () => this.syncTerrain());
        map.on("zoom", () => this.syncTerrain());
        map.on("move", () => {
            if (this.moon) this.limitLunarZoom();
            this.events.onFrame(this.camera());
        });
        map.on("render", () => this.watchFrames());
        map.on("moveend", () => {
            if (this.motion !== "none") return;
            const camera = this.camera();
            this.events.onSettle(camera, this.describe(camera));
            // After a jump the new labels are not drawn yet: name it again
            const flight = this.flight;
            void map.once("idle").then(() => {
                if (this.disposed || map.isMoving()) return;
                if (this.motion !== "none" || this.flight !== flight) return;
                const now = this.camera();
                this.events.onSettle(now, this.describe(now));
            });
        });

        map.on("click", (event) => {
            // The press that stops a flight does nothing else
            if (performance.now() - this.haltedAt < 500) return;
            const feature = map.queryRenderedFeatures(event.point, {
                layers: this.labels.filter((id) => map.getLayer(id)),
            })[0];
            if (feature?.layer.id.startsWith("own-")) {
                this.events.onPlace(String(feature.properties.id));
                return;
            }
            if (feature) {
                void this.visitLabel(feature);
                return;
            }
            const back = map.project(event.lngLat);
            const onGlobe =
                Math.hypot(back.x - event.point.x, back.y - event.point.y) < 6;
            if (onGlobe) {
                this.events.onGround({
                    name: null,
                    lat: event.lngLat.lat,
                    lon: event.lngLat.wrap().lng,
                });
            }
        });
        for (const layer of this.labels) {
            map.on("mouseenter", layer, () => {
                map.getCanvas().style.cursor = "pointer";
            });
            map.on("mouseleave", layer, () => {
                map.getCanvas().style.cursor = "";
            });
        }

        map.on("sourcedata", (event) => {
            if (event.tile && event.sourceId) this.loaded.add(event.sourceId);
        });
        map.on("error", (event) => {
            const id = (event as unknown as { sourceId?: string }).sourceId;
            const missing = (event.error as { status?: number }).status === 404;
            // Open ocean has no height tiles; that is not an outage
            if (id && !missing) this.countFailure(id as SourceKey);
            else if (!id && event.error instanceof GPUInitializationError) {
                this.events.onFault("unsupported");
            }
        });

        map.on("webglcontextlost", () => {
            if (this.disposed) return;
            this.interrupt();
            if (++this.contextLosses > 1) {
                this.events.onFault("unsupported");
                return;
            }
            this.contextTimer = window.setTimeout(
                () => this.events.onFault("unsupported"),
                5000
            );
        });
        map.on("webglcontextrestored", () => {
            window.clearTimeout(this.contextTimer);
            this.terrainScale = 0;
            this.syncTerrain();
        });

        const idleTimer = window.setInterval(() => {
            if (
                this.motion === "none" &&
                !document.hidden &&
                !map.isMoving() &&
                map.getZoom() < ORBIT_CEILING &&
                performance.now() - this.lastInput > IDLE_SPIN_AFTER_MS
            ) {
                this.startSpin();
            }
        }, 1000);
        signal.addEventListener("abort", () => window.clearInterval(idleTimer));
    }

    /** Any touch of the planet or its controls ends flights and drifting. */
    takeOver(): void {
        this.lastInput = performance.now();
        this.everTouched = true;
        this.flight++;
        this.stopMotion();
        if (this.flying) {
            this.map.stop();
            this.haltedAt = performance.now();
        }
        this.flying = false;
        this.events.onInput();
    }

    /** Past the last sharp photograph there is only blur, so stop there. */
    private limitLunarZoom(): void {
        if (this.flying) return;
        const { lat, lng } = this.map.getCenter();
        // Never tightened under a visitor who is already deeper
        if (this.map.getZoom() > MOON_OPEN_ZOOM + 0.2) return;
        const limit = nearApollo(lat, wrapLon(lng)) ? MAX_ZOOM : MOON_OPEN_ZOOM;
        if (this.map.getMaxZoom() !== limit) {
            this.map.setMaxZoom(Math.max(limit, this.map.getZoom()));
        }
    }

    private async visitLabel(feature: MapGeoJSONFeature): Promise<void> {
        if (feature.geometry.type !== "Point") return;
        const [lon, lat] = feature.geometry.coordinates;
        if (this.moon) {
            const zoom = Number(feature.properties.fly);
            const arrived = await this.flyTo({
                lat,
                lon,
                zoom,
                bearing: this.map.getBearing(),
                pitch: zoom > 12 ? 40 : zoom > 5 ? 52 : 14,
            });
            if (arrived) this.startDrift();
            return;
        }
        const zoom = CLICKABLE_LABELS[feature.layer.id] ?? 12;
        const peak = feature.layer.id === "label-peak";
        const arrived = await this.flyTo({
            lat,
            lon,
            zoom: Math.max(zoom, Math.min(this.map.getZoom(), zoom + 1)),
            bearing: this.map.getBearing(),
            pitch: peak ? 64 : zoom > 9 ? 45 : 0,
        });
        if (arrived && peak) this.startDrift();
    }

    /** Names the settlement or peak nearest the middle of the view. */
    private describe(camera: AtlasCamera): AtlasSpot {
        const spot: AtlasSpot = {
            name: null,
            lat: camera.lat,
            lon: camera.lon,
        };
        if (camera.zoom < (this.moon ? 4.5 : 7.5) || !this.map.isStyleLoaded())
            return spot;
        const { clientWidth: w, clientHeight: h } = this.container;
        const reach = Math.min(w, h) * 0.3;
        let best = Infinity;
        for (const feature of this.map.queryRenderedFeatures(
            [
                [w / 2 - reach, h / 2 - reach],
                [w / 2 + reach, h / 2 + reach],
            ],
            { layers: this.moon ? [...MOON_LABELS] : [...PLACE_LABELS] }
        )) {
            if (feature.geometry.type !== "Point") continue;
            const [lon, lat] = feature.geometry.coordinates;
            const at = this.map.project([lon, lat]);
            const gap = Math.hypot(at.x - w / 2, at.y - h / 2);
            const { properties } = feature;
            const name =
                properties["name:en"] ??
                properties["name:latin"] ??
                properties.name;
            if (gap < best && typeof name === "string") {
                best = gap;
                spot.name = name;
            }
        }
        return spot;
    }

    private countFailure(id: SourceKey): void {
        const count = (this.failures.get(id) ?? 0) + 1;
        this.failures.set(id, count);
        if (
            id === "underpaint" ||
            // One Apollo close-up fewer still leaves the global photograph
            APOLLO_SITES.some((site) => site.id === (id as string)) ||
            this.disposed ||
            this.givenUp.has(id) ||
            this.loaded.has(id) ||
            (count < FAILURES_BEFORE_GIVING_UP && id !== "map")
        ) {
            return;
        }
        if (id === "map" && count < FAILURES_BEFORE_GIVING_UP) {
            // Its address book is a single request: worth asking again
            window.setTimeout(() => {
                if (this.disposed) return;
                (
                    this.map.getSource("map") as VectorTileSource | undefined
                )?.setUrl(ATLAS_SOURCES.map.url);
            }, 700 * count);
            return;
        }
        this.givenUp.add(id);
        if (id === "terrain" || id === "relief") {
            this.terrainAllowed = false;
            this.syncTerrain();
            if (this.map.getLayer("hillshade-relief")) {
                this.map.setLayoutProperty(
                    "hillshade-relief",
                    "visibility",
                    "none"
                );
            }
            if (this.moon) {
                this.setView("satellite");
                this.events.onViewForced("satellite");
            }
            this.notice("Mountain relief is unavailable just now.");
        } else if (
            id === "lunar" ||
            (this.givenUp.has("map") && this.givenUp.has("orbit"))
        ) {
            this.events.onFault("unreachable");
        } else if (id === "map") {
            this.notice("Roads and names are unavailable just now.");
        } else if (id === "night") {
            this.setView("satellite");
            this.events.onViewForced("satellite");
            this.notice("Night lights are unavailable just now.");
        } else {
            this.setView("atlas");
            this.events.onViewForced("atlas");
            this.notice("Satellite imagery is unavailable just now.");
        }
    }

    private notice(message: string): void {
        if (this.noticeShown) return;
        this.noticeShown = true;
        this.events.onNotice(message);
    }

    // ------------------------------------------------------------------
    // Flights
    // ------------------------------------------------------------------

    private async whenStill(id: number, durationMs: number): Promise<boolean> {
        const landing = performance.now() + durationMs - 120;
        const deadline = landing + 1600;
        while (
            !this.disposed &&
            id === this.flight &&
            (performance.now() < landing || this.map.isMoving()) &&
            performance.now() < deadline
        ) {
            await wait(40);
        }
        return !this.disposed && id === this.flight;
    }

    private async fadeTo(target: AtlasCamera, id: number): Promise<boolean> {
        const canvas = this.map.getCanvasContainer();
        const fade = (from: number, to: number) =>
            canvas.animate([{ opacity: from }, { opacity: to }], {
                duration: 220,
                fill: "forwards",
            });
        await fade(1, 0).finished;
        if (this.disposed) return false;
        if (id === this.flight) this.jumpTo(target);
        const until = performance.now() + 1500;
        while (
            !this.disposed &&
            !this.map.areTilesLoaded() &&
            performance.now() < until
        ) {
            await wait(50);
        }
        if (this.disposed) return false;
        fade(0, 1);
        return id === this.flight;
    }

    /** The one tile under the destination, at the few zooms on the way down. */
    warmGround(target: AtlasCamera): void {
        if (this.moon) {
            warmLunarGround(SURFACE, target.lat, target.lon);
            return;
        }
        if (this.view === "atlas") return;
        const lat = (target.lat * Math.PI) / 180;
        const u = (target.lon + 180) / 360;
        const v = (1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2;
        for (const [id, z] of [
            ["orbit", 2],
            ["orbit", 3],
            ["orbit", 5],
            ["orbit", 7],
            ["region", 9],
            ["region", 11],
        ] as const) {
            if (z > target.zoom + 1) break;
            const n = 2 ** z;
            const image = new Image();
            image.crossOrigin = "anonymous";
            image.src = ATLAS_SOURCES[id].url
                .replace("{z}", `${z}`)
                .replace("{x}", `${Math.floor(u * n)}`)
                .replace("{y}", `${Math.floor(v * n)}`);
        }
    }

    private showLine(from: AtlasCamera, to: AtlasCamera): void {
        const source = this.map.getSource("voyage") as
            GeoJSONSource | undefined;
        source?.setData({
            type: "Feature",
            properties: {},
            geometry: {
                type: "LineString",
                coordinates: greatCircle(from, to),
            },
        });
        this.map.setPaintProperty("voyage-line", "line-opacity", 0.8);
    }
}
