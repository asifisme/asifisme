"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    Altimeter,
    Credits,
    Readout,
    TopBar,
} from "@/components/earth-atlas/AtlasControls";
import {
    PlaceCard,
    PlacesAsText,
    PlacesDrawer,
} from "@/components/earth-atlas/AtlasPlaces";
import {
    CloudVeil,
    type CloudVeilHandle,
} from "@/components/earth-atlas/CloudVeil";
import { commandSky, earthLive } from "@/lib/earth-atlas/bridge";
import type { AtlasEngine, AtlasEvents } from "@/lib/earth-atlas/engine";
import {
    nextPlace,
    placeCamera,
    VOYAGE_STOPS,
    type AtlasPlace,
} from "@/lib/earth-atlas/places";
import type { AtlasView } from "@/lib/earth-atlas/style";
import {
    ALTITUDE_LEVELS,
    altimeterPosition,
    atlasUrl,
    CANVAS_BEARING,
    CANVAS_CENTER_LAT,
    cameraAltitudeKm,
    formatAltitude,
    formatCoordinates,
    levelIndexForZoom,
    limbOnScreen,
    orbitDiscRadius,
    zoomForDiscRadius,
    type AtlasCamera,
} from "@/lib/earth-atlas/view";
import "./atlas.css";

interface EarthAtlasProps {
    /** Set when a shared link opened the atlas straight into a view. */
    startCamera: AtlasCamera | null;
    /** The address no longer names a view: rise back to the portfolio. */
    leaving: boolean;
    onLeave(): void;
    onClosed(): void;
}

type Phase = "descent" | "open" | "return";
type Fault = "unsupported" | "offline" | "unreachable";

interface Voyage {
    index: number;
    arrived: boolean;
    paused: boolean;
}

const LOAD_LIMIT_MS = 10_000;
const VOYAGE_PAUSE_MS = 6000;
const QUIET_AFTER_MS = 4000;
const URL_THROTTLE_MS = 600;

const FAULT_COPY: Record<Fault, { title: string; body: string }> = {
    unsupported: {
        title: "The atlas cannot open on this device",
        body: "It needs WebGL2, which this browser does not offer right now. These are the places it would have shown you.",
    },
    offline: {
        title: "You are offline",
        body: "The atlas draws its planet from live map services, so it needs a connection. Try again once you are back online.",
    },
    unreachable: {
        title: "The atlas could not be reached",
        body: "The map services did not answer in time. You can try again, or read about the places here.",
    },
};

const sleep = (ms: number) =>
    new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Hides and silences the page, and gives back a way to undo every step. */
function holdPage(root: HTMLElement) {
    const html = document.documentElement;
    const silenced: HTMLElement[] = [];
    const scrollY = window.scrollY;
    let locked = false;

    html.dataset.atlas = "open";
    for (const child of Array.from(document.body.children)) {
        if (child !== root && child instanceof HTMLElement && !child.inert) {
            child.inert = true;
            silenced.push(child);
        }
    }

    const unlockScroll = () => {
        if (!locked) return;
        locked = false;
        html.style.overflow = "";
        document.body.style.paddingRight = "";
        if (Math.abs(window.scrollY - scrollY) > 1) {
            window.scrollTo({ top: scrollY, behavior: "instant" });
        }
    };

    return {
        /** Called once the page is invisible, so no shift can be seen. */
        lockScroll() {
            if (locked) return;
            locked = true;
            const gutter = window.innerWidth - html.clientWidth;
            html.style.overflow = "hidden";
            if (gutter > 0) document.body.style.paddingRight = `${gutter}px`;
        },
        unlockScroll,
        fadeBack() {
            html.dataset.atlas = "closing";
        },
        release() {
            unlockScroll();
            delete html.dataset.atlas;
            for (const child of silenced) child.inert = false;
        },
    };
}

export default function EarthAtlas({
    startCamera,
    leaving,
    onLeave,
    onClosed,
}: EarthAtlasProps) {
    const [reducedMotion] = useState(
        () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    const [lite] = useState(() =>
        Boolean(
            (navigator as Navigator & { connection?: { saveData?: boolean } })
                .connection?.saveData
        )
    );
    const [phase, setPhase] = useState<Phase>("descent");
    const [fault, setFault] = useState<Fault | null>(null);
    const [attempt, setAttempt] = useState(0);
    const [waiting, setWaiting] = useState(false);
    const [view, setView] = useState<AtlasView>(lite ? "atlas" : "satellite");
    const [level, setLevel] = useState(0);
    const [spotName, setSpotName] = useState<string | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [creditsOpen, setCreditsOpen] = useState(false);
    const [card, setCard] = useState<AtlasPlace | null>(null);
    const [voyage, setVoyage] = useState<Voyage | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [announcement, setAnnouncement] = useState("");

    const rootRef = useRef<HTMLDivElement>(null);
    const planetRef = useRef<HTMLDivElement>(null);
    const haloRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<HTMLDivElement>(null);
    const veilRef = useRef<CloudVeilHandle>(null);
    const placesButtonRef = useRef<HTMLButtonElement>(null);
    const markerRef = useRef<HTMLSpanElement>(null);
    const coordsRef = useRef<HTMLParagraphElement>(null);
    const altitudeRef = useRef<HTMLSpanElement>(null);
    const needleRef = useRef<SVGGElement>(null);

    const engineRef = useRef<AtlasEngine | null>(null);
    const pageRef = useRef<ReturnType<typeof holdPage> | null>(null);
    const skipRef = useRef<() => void>(() => undefined);
    const viewRef = useRef(view);
    const levelRef = useRef(0);
    const leavingRef = useRef(false);
    const urlTimerRef = useRef(0);
    const voyageRef = useRef<Voyage | null>(null);
    const voyageRunRef = useRef(0);
    const voyageTimerRef = useRef(0);
    const startRef = useRef(startCamera);

    const updateVoyage = useCallback((next: Voyage | null) => {
        voyageRef.current = next;
        setVoyage(next);
    }, []);

    // ------------------------------------------------------------------
    // Readouts: written straight to the DOM on every camera frame
    // ------------------------------------------------------------------
    const showCamera = useCallback((camera: AtlasCamera) => {
        const height = window.innerHeight;
        if (coordsRef.current) {
            coordsRef.current.textContent = formatCoordinates(
                camera.lat,
                camera.lon,
                camera.zoom < 6 ? 1 : 3
            );
        }
        if (altitudeRef.current) {
            altitudeRef.current.textContent = formatAltitude(
                cameraAltitudeKm(camera.zoom, camera.lat, camera.pitch, height)
            );
        }
        needleRef.current?.setAttribute(
            "transform",
            `rotate(${(-camera.bearing).toFixed(1)} 12 12)`
        );
        markerRef.current?.style.setProperty(
            "--at",
            altimeterPosition(camera.zoom).toFixed(4)
        );
        const halo = haloRef.current;
        if (halo) {
            const { radius, offsetY } = limbOnScreen(camera, height);
            const fade = Math.min(1, Math.max(0, 4.6 - camera.zoom));
            halo.style.opacity = `${fade}`;
            if (fade > 0) {
                halo.style.transform = `translateY(${offsetY.toFixed(2)}px) scale(${(radius / 100).toFixed(4)})`;
            }
        }
        const next = levelIndexForZoom(camera.zoom);
        if (next !== levelRef.current) {
            levelRef.current = next;
            setLevel(next);
        }
    }, []);

    const writeUrl = useCallback(() => {
        if (urlTimerRef.current) return;
        urlTimerRef.current = window.setTimeout(() => {
            urlTimerRef.current = 0;
            const engine = engineRef.current;
            if (!engine || leavingRef.current) return;
            window.history.replaceState(
                { earthAtlas: Boolean(window.history.state?.earthAtlas) },
                "",
                atlasUrl(engine.camera())
            );
        }, URL_THROTTLE_MS);
    }, []);

    // ------------------------------------------------------------------
    // The page behind: hidden, inert and still for as long as we are here
    // ------------------------------------------------------------------
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const page = holdPage(root);
        pageRef.current = page;
        root.focus({ preventScroll: true });

        const keepPageStill = (event: Event) => {
            const target = event.target as Element | null;
            if (!target?.closest("[data-atlas-scroll]")) event.preventDefault();
        };
        root.addEventListener("wheel", keepPageStill, { passive: false });
        root.addEventListener("touchmove", keepPageStill, { passive: false });
        return () => {
            root.removeEventListener("wheel", keepPageStill);
            root.removeEventListener("touchmove", keepPageStill);
            page.release();
            pageRef.current = null;
        };
    }, []);

    // ------------------------------------------------------------------
    // Descent
    // ------------------------------------------------------------------
    useEffect(() => {
        const container = mapRef.current;
        const planet = planetRef.current;
        const veil = veilRef.current;
        if (!container || !planet || !veil) return;

        let cancelled = false;
        let engine: AtlasEngine | null = null;
        const startedAt = performance.now();
        const animated = !reducedMotion && attempt === 0 && !startRef.current;

        let skipped = false;
        let announceSkip: () => void = () => undefined;
        const skip = new Promise<void>((resolve) => {
            announceSkip = resolve;
        });
        skipRef.current = () => {
            skipped = true;
            announceSkip();
        };
        const pause = (ms: number) => Promise.race([sleep(ms), skip]);

        const discR = orbitDiscRadius(window.innerWidth, window.innerHeight);
        const glide = {
            durationMs: 1600,
            targetX: window.innerWidth / 2,
            targetY: window.innerHeight / 2,
            targetR: discR,
        };
        /** Same longitude, position, radius and lean as the drawn Earth. */
        const matchedCamera = (): AtlasCamera => ({
            lat: CANVAS_CENTER_LAT,
            lon: earthLive.centerLon,
            zoom: zoomForDiscRadius(
                discR,
                CANVAS_CENTER_LAT,
                window.innerHeight
            ),
            bearing: CANVAS_BEARING,
            pitch: 0,
        });

        let failed = false;
        let loadFault: Fault = "unreachable";
        const fail = (kind: Fault) => {
            if (cancelled || failed || leavingRef.current) return;
            failed = true;
            engine?.dispose();
            engine = null;
            engineRef.current = null;
            planet.style.opacity = "0";
            setWaiting(false);
            void veil.close(500);
            commandSky("atlas", glide);
            setFault(
                navigator.onLine || kind === "unsupported" ? kind : "offline"
            );
            setPhase("open");
        };

        const events: AtlasEvents = {
            onFrame: showCamera,
            onDepart: () => setSpotName(null),
            onSettle(camera, spot) {
                showCamera(camera);
                setSpotName(spot.name);
                writeUrl();
                setAnnouncement(
                    `${ALTITUDE_LEVELS[levelIndexForZoom(camera.zoom)].name} altitude${spot.name ? `, near ${spot.name}` : ""}`
                );
            },
            onGround(spot) {
                setSpotName(null);
                if (coordsRef.current) {
                    coordsRef.current.textContent = formatCoordinates(
                        spot.lat,
                        spot.lon,
                        4
                    );
                }
            },
            onInput() {
                window.clearTimeout(voyageTimerRef.current);
                const sailing = voyageRef.current;
                if (sailing && !sailing.paused) {
                    updateVoyage({ ...sailing, paused: true });
                }
            },
            onViewForced(forced) {
                viewRef.current = forced;
                setView(forced);
            },
            onNotice: setNotice,
            onFault: fail,
        };

        const loadEngine = async (): Promise<boolean> => {
            try {
                const { AtlasEngine: Engine } =
                    await import("@/lib/earth-atlas/engine");
                if (cancelled) return false;
                engine = new Engine({
                    container,
                    camera: startRef.current ?? matchedCamera(),
                    view: viewRef.current,
                    reducedMotion,
                    lite,
                    events,
                });
                engineRef.current = engine;
                return true;
            } catch (error) {
                // A named check would pull map code into this bundle
                const noWebgl =
                    error instanceof Error && "requestedAttributes" in error;
                if (!cancelled) {
                    loadFault = noWebgl ? "unsupported" : "unreachable";
                }
                return false;
            }
        };

        const descend = async () => {
            const engineReady = loadEngine();
            if (animated) {
                commandSky("approach", { ...glide, delayMs: 400 });
                await pause(1450);
                if (cancelled) return;
                await veil.close(skipped ? 320 : 750);
            } else {
                await veil.close(attempt > 0 ? 200 : 380);
            }
            if (cancelled) return;
            pageRef.current?.lockScroll();
            const holding = window.setTimeout(() => setWaiting(true), 700);

            const usable =
                (await engineReady) &&
                (await engine!.whenReady(
                    Math.max(
                        1500,
                        LOAD_LIMIT_MS - (performance.now() - startedAt)
                    )
                ));
            if (!cancelled && usable && !startRef.current) {
                // The drawn Earth kept turning while we waited: meet it exactly
                engine!.jumpTo(matchedCamera());
                await engine!.whenReady(1200);
            }
            window.clearTimeout(holding);
            if (cancelled || leavingRef.current) return;
            if (!usable || !engine) {
                fail(loadFault);
                return;
            }

            engine.resize();
            commandSky("atlas", glide);
            showCamera(engine.camera());
            planet.style.opacity = "1";
            setWaiting(false);
            const quick = skipped || !animated;
            void veil.open(reducedMotion ? 300 : quick ? 800 : 1500);
            if (!startRef.current) engine.startSpin();
            await sleep(reducedMotion ? 200 : quick ? 350 : 950);
            if (cancelled || leavingRef.current) return;
            setPhase("open");
            rootRef.current?.focus({ preventScroll: true });
            setAnnouncement(
                "You are above the Earth. Press P for places, or Escape to return."
            );
        };
        void descend();

        return () => {
            cancelled = true;
            window.clearTimeout(urlTimerRef.current);
            urlTimerRef.current = 0;
            window.clearTimeout(voyageTimerRef.current);
            engine?.dispose();
            engineRef.current = null;
            commandSky("idle");
        };
        // One descent per attempt; everything else is read through refs
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [attempt]);

    // ------------------------------------------------------------------
    // Return
    // ------------------------------------------------------------------
    useEffect(() => {
        if (!leaving || leavingRef.current) return;
        leavingRef.current = true;
        window.clearTimeout(urlTimerRef.current);
        window.clearTimeout(voyageTimerRef.current);
        voyageRunRef.current++;

        const ascend = async () => {
            setPhase("return");
            const veil = veilRef.current;
            const page = pageRef.current;
            const engine = engineRef.current;
            if (reducedMotion) {
                await veil?.close(220);
            } else {
                engine?.rise(900);
                await sleep(engine ? 200 : 0);
                await veil?.close(520);
            }
            if (planetRef.current) planetRef.current.style.opacity = "0";
            engine?.dispose();
            engineRef.current = null;
            setFault(null);
            page?.unlockScroll();
            if (reducedMotion) {
                commandSky("idle");
                page?.fadeBack();
                await veil?.open(260);
            } else {
                commandSky("return", {
                    delayMs: 60,
                    durationMs: 1200,
                    targetX: window.innerWidth / 2,
                    targetY: window.innerHeight / 2,
                    targetR: orbitDiscRadius(
                        window.innerWidth,
                        window.innerHeight
                    ),
                });
                void veil?.open(800);
                await sleep(700);
                page?.fadeBack();
                await sleep(600);
                commandSky("idle");
            }
            onClosed();
        };
        void ascend();
    }, [leaving, onClosed, reducedMotion]);

    // ------------------------------------------------------------------
    // Travel
    // ------------------------------------------------------------------
    const narrow = () => window.innerWidth < 768;

    const visit = useCallback(async (place: AtlasPlace) => {
        const engine = engineRef.current;
        if (!engine) return;
        setDrawerOpen(false);
        setCard(null);
        rootRef.current?.focus({ preventScroll: true });
        const arrived = await engine.flyTo(placeCamera(place, narrow()), {
            line: true,
        });
        if (!arrived) return;
        setCard(place);
        setAnnouncement(`Arrived at ${place.name}. ${place.sentence}`);
        engine.startDrift();
    }, []);

    const endVoyage = useCallback(() => {
        voyageRunRef.current++;
        window.clearTimeout(voyageTimerRef.current);
        updateVoyage(null);
        engineRef.current?.interrupt();
    }, [updateVoyage]);

    const sailRef = useRef<(index: number) => void>(() => undefined);
    const sail = useCallback(
        async (index: number) => {
            const engine = engineRef.current;
            if (!engine) return;
            const run = ++voyageRunRef.current;
            window.clearTimeout(voyageTimerRef.current);
            setCard(null);
            if (index >= VOYAGE_STOPS.length) {
                updateVoyage(null);
                setAnnouncement("The voyage is over. Returning to orbit.");
                rootRef.current?.focus({ preventScroll: true });
                if (await engine.toLevel(0)) engine.startSpin();
                return;
            }
            const stop = VOYAGE_STOPS[index];
            updateVoyage({ index, arrived: false, paused: false });
            const arrived = await engine.flyTo(placeCamera(stop, narrow()), {
                line: true,
            });
            if (run !== voyageRunRef.current || !arrived) return;
            setCard(stop);
            setAnnouncement(`Arrived at ${stop.name}. ${stop.sentence}`);
            engine.startDrift();
            const next = VOYAGE_STOPS[index + 1];
            if (next) engine.warmGround(placeCamera(next, narrow()));
            // With reduced motion the voyage waits for the visitor instead
            updateVoyage({ index, arrived: true, paused: reducedMotion });
            if (!reducedMotion) {
                voyageTimerRef.current = window.setTimeout(
                    () => sailRef.current(index + 1),
                    VOYAGE_PAUSE_MS
                );
            }
        },
        [reducedMotion, updateVoyage]
    );
    useEffect(() => {
        sailRef.current = (index) => void sail(index);
    }, [sail]);

    const pauseOrResume = () => {
        const sailing = voyageRef.current;
        if (!sailing) return;
        if (sailing.paused) {
            void sail(sailing.arrived ? sailing.index + 1 : sailing.index);
        } else {
            window.clearTimeout(voyageTimerRef.current);
            engineRef.current?.interrupt();
            updateVoyage({ ...sailing, paused: true });
        }
    };

    const changeView = (next: AtlasView) => {
        viewRef.current = next;
        setView(next);
        engineRef.current?.setView(next);
    };

    const closeDrawer = () => {
        setDrawerOpen(false);
        // The button returns to the page once the drawer has gone
        requestAnimationFrame(() =>
            placesButtonRef.current?.focus({ preventScroll: true })
        );
    };

    // ------------------------------------------------------------------
    // Input shared by the whole dialog
    // ------------------------------------------------------------------
    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === "Escape") {
            event.preventDefault();
            if (drawerOpen) closeDrawer();
            else if (creditsOpen) setCreditsOpen(false);
            else if (voyage) endVoyage();
            else if (card) setCard(null);
            else onLeave();
            return;
        }
        if (
            event.key === "Tab" ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        ) {
            return;
        }
        if (phase === "descent") {
            event.preventDefault();
            skipRef.current();
            return;
        }
        const engine = engineRef.current;
        if (phase !== "open" || !engine) return;
        const key = event.key.toLowerCase();
        if (key === "n") engine.faceNorth();
        else if (key === "p") {
            if (drawerOpen) closeDrawer();
            else setDrawerOpen(true);
        } else {
            const target = event.target as HTMLElement;
            // The planet answers these itself while it holds focus
            if (
                target instanceof HTMLCanvasElement ||
                target.closest("[data-atlas-scroll]")
            ) {
                return;
            }
            const step = {
                arrowleft: [-1, 0],
                arrowright: [1, 0],
                arrowup: [0, -1],
                arrowdown: [0, 1],
            }[key];
            if (step) engine.nudge(step[0], step[1], event.shiftKey);
            else if (key === "+" || key === "=") engine.zoomBy(1);
            else if (key === "-" || key === "_") engine.zoomBy(-1);
            else return;
        }
        event.preventDefault();
    };

    // Controls dim after a few seconds without input
    useEffect(() => {
        const root = rootRef.current;
        if (!root || phase !== "open") return;
        let timer = 0;
        const stir = () => {
            delete root.dataset.quiet;
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                root.dataset.quiet = "";
            }, QUIET_AFTER_MS);
        };
        stir();
        const kinds = [
            "pointermove",
            "pointerdown",
            "keydown",
            "wheel",
            "focusin",
        ];
        for (const kind of kinds) {
            root.addEventListener(kind, stir, { passive: true });
        }
        return () => {
            window.clearTimeout(timer);
            for (const kind of kinds) root.removeEventListener(kind, stir);
        };
    }, [phase]);

    useEffect(() => {
        // Read time begins once the clouds have parted
        if (!notice || phase !== "open") return;
        const timer = window.setTimeout(() => setNotice(null), 7000);
        return () => window.clearTimeout(timer);
    }, [notice, phase]);

    // A control that held focus may have just left the screen. Keys must keep
    // working, so focus falls back to the dialog and never to the page.
    useEffect(() => {
        if (phase !== "return" && document.activeElement === document.body) {
            rootRef.current?.focus({ preventScroll: true });
        }
    });

    const exploring = phase === "open" && !fault;
    const skipDescent = () => {
        if (phase === "descent") skipRef.current();
    };

    return createPortal(
        <div
            ref={rootRef}
            role="dialog"
            aria-modal="true"
            aria-label="Living Atlas of the Earth"
            tabIndex={-1}
            data-atlas-root=""
            data-phase={phase}
            className="atlas-root no-print"
            onKeyDown={handleKeyDown}
            onPointerDown={skipDescent}
            onWheel={skipDescent}
        >
            <div ref={planetRef} className="atlas-planet">
                <div ref={haloRef} className="atlas-halo" />
                <div ref={mapRef} className="atlas-map" />
            </div>
            <CloudVeil
                ref={veilRef}
                reducedMotion={reducedMotion}
                message={waiting && phase === "descent" ? "Descending…" : null}
            />

            {fault && phase === "open" && (
                <div className="atlas-fallback" data-atlas-scroll>
                    <div className="atlas-panel">
                        <h2>{FAULT_COPY[fault].title}</h2>
                        <p>{FAULT_COPY[fault].body}</p>
                        <div className="atlas-fallback-actions">
                            {fault !== "unsupported" && (
                                <button
                                    type="button"
                                    className="atlas-pill"
                                    onClick={() => {
                                        setFault(null);
                                        setPhase("descent");
                                        setAttempt((n) => n + 1);
                                        rootRef.current?.focus();
                                    }}
                                >
                                    Try again
                                </button>
                            )}
                            <button
                                type="button"
                                className="atlas-pill"
                                autoFocus
                                onClick={onLeave}
                            >
                                Return to the page
                            </button>
                        </div>
                        <PlacesAsText />
                    </div>
                </div>
            )}

            {/* Mounted early so the readouts exist, shown once we arrive */}
            <div
                className="atlas-interface"
                inert={!exploring}
                data-shown={exploring || undefined}
            >
                <TopBar view={view} onView={changeView} onLeave={onLeave} />
                <Altimeter
                    level={level}
                    markerRef={markerRef}
                    onLevel={(index) => {
                        if (voyageRef.current) endVoyage();
                        setCard(null);
                        void engineRef.current?.toLevel(index);
                    }}
                    onZoom={(delta) => engineRef.current?.zoomBy(delta)}
                />
                <Readout
                    name={spotName}
                    coordsRef={coordsRef}
                    altitudeRef={altitudeRef}
                    needleRef={needleRef}
                    onNorth={() => engineRef.current?.faceNorth()}
                />

                <div className="atlas-foot">
                    {card && !drawerOpen && (
                        <PlaceCard
                            place={card}
                            onNext={
                                voyage
                                    ? undefined
                                    : () => void visit(nextPlace(card))
                            }
                            onClose={() => setCard(null)}
                        />
                    )}
                    {voyage ? (
                        <div
                            role="group"
                            aria-label="Voyage"
                            className="atlas-pill atlas-voyage"
                        >
                            <span>
                                {voyage.arrived || voyage.paused ? "" : "To "}
                                {VOYAGE_STOPS[voyage.index].name}
                                <span className="atlas-meta">
                                    {" "}
                                    {voyage.index + 1} of {VOYAGE_STOPS.length}
                                </span>
                            </span>
                            <button type="button" onClick={pauseOrResume}>
                                {!voyage.paused
                                    ? "Pause"
                                    : reducedMotion && voyage.arrived
                                      ? "Next stop"
                                      : "Resume"}
                            </button>
                            <button type="button" onClick={endVoyage}>
                                End
                            </button>
                        </div>
                    ) : (
                        !drawerOpen && (
                            <button
                                ref={placesButtonRef}
                                type="button"
                                className="atlas-control atlas-pill"
                                aria-expanded={false}
                                aria-controls="atlas-places"
                                onClick={() => setDrawerOpen(true)}
                            >
                                Places
                            </button>
                        )
                    )}
                </div>

                {drawerOpen && (
                    <PlacesDrawer
                        currentId={card?.id ?? null}
                        onVisit={(place) => {
                            if (voyageRef.current) endVoyage();
                            void visit(place);
                        }}
                        onVoyage={() => {
                            setDrawerOpen(false);
                            void sail(0);
                        }}
                        onClose={closeDrawer}
                    />
                )}
                <Credits
                    view={view}
                    open={creditsOpen}
                    onToggle={() => setCreditsOpen((open) => !open)}
                />
                {notice && (
                    <p role="status" className="atlas-panel atlas-notice">
                        {notice}
                    </p>
                )}
            </div>
            <p aria-live="polite" className="sr-only">
                {announcement}
            </p>
        </div>,
        document.body
    );
}
