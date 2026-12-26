"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ComponentType,
    type RefObject,
} from "react";
import { usePathname } from "next/navigation";
import type EarthAtlas from "@/components/earth-atlas/EarthAtlas";
import {
    earthLive,
    moonLive,
    subscribeEarthFrame,
} from "@/lib/earth-atlas/bridge";
import {
    atlasUrl,
    CANVAS_BEARING,
    CANVAS_CENTER_LAT,
    hasAtlasParam,
    parseAtlasParam,
    parseAtlasWorld,
    type AtlasCamera,
    type WorldId,
} from "@/lib/earth-atlas/view";
import { isHomePathname } from "@/lib/journey";
import { cn } from "@/lib/utils";

const MIN_TARGET_PX = 44;
const INVITED_KEY = "asifisme-atlas-invited";
const CLEARANCE_PX = 6;

type AtlasComponent = ComponentType<React.ComponentProps<typeof EarthAtlas>>;

interface Visit {
    world: WorldId;
    startCamera: AtlasCamera | null;
    leaving: boolean;
}

/** Fetches only the dialog and, alongside it, the map engine. */
async function loadAtlas(): Promise<AtlasComponent> {
    // A failed engine download is reported inside the atlas, not here
    import("@/lib/earth-atlas/engine").catch(() => undefined);
    return (await import("@/components/earth-atlas/EarthAtlas")).default;
}

/** Everything on the page that can be pressed, as boxes with a little room. */
function getControlBoxes(own: Element) {
    const boxes = [];
    for (const el of document.querySelectorAll<HTMLElement>(
        "a[href], button, input, summary, [role='button']"
    )) {
        if (own.contains(el)) continue;
        const box = el.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue;
        boxes.push({
            left: box.left - CLEARANCE_PX,
            right: box.right + CLEARANCE_PX,
            top: box.top - CLEARANCE_PX,
            bottom: box.bottom + CLEARANCE_PX,
        });
    }
    return boxes;
}

type Boxes = ReturnType<typeof getControlBoxes>;

/**
 * The part of a world's square that can be pressed without covering anything the
 * visitor may want to press instead. Null when too little of it is left.
 */
function findClearArea(x: number, y: number, radius: number, boxes: Boxes) {
    const half = Math.max(radius, MIN_TARGET_PX / 2);
    const area = {
        left: x - half,
        top: y - half,
        right: Math.min(x + half, document.documentElement.clientWidth),
        bottom: Math.min(y + half, window.innerHeight),
    };
    for (const { left, right, top, bottom } of boxes) {
        if (
            right <= area.left ||
            left >= area.right ||
            bottom <= area.top ||
            top >= area.bottom
        ) {
            continue;
        }
        // Give way on whichever side costs the least
        const w = area.right - area.left;
        const h = area.bottom - area.top;
        const kept = [
            (area.right - right) * h,
            (left - area.left) * h,
            (area.bottom - bottom) * w,
            (top - area.top) * w,
        ];
        const best = kept.indexOf(Math.max(...kept));
        if (best === 0) area.left = right;
        else if (best === 1) area.right = left;
        else if (best === 2) area.top = bottom;
        else area.bottom = top;
        if (
            area.right - area.left < MIN_TARGET_PX ||
            area.bottom - area.top < MIN_TARGET_PX
        ) {
            return null;
        }
    }
    return area;
}

interface WorldTriggerProps {
    label: string;
    /** The name alone, for small screens. */
    name: string;
    /** Where the canvas last drew this world. */
    live: { ready: boolean; x: number; y: number; discR: number };
    isHome: boolean;
    breathing?: boolean;
    failed: boolean;
    buttonRef: RefObject<HTMLButtonElement | null>;
    openRef: RefObject<boolean>;
    onWarm(): void;
    onOpen(): void;
}

/** An invisible button that follows one world across the canvas. */
function WorldTrigger({
    label,
    name,
    live,
    isHome,
    breathing,
    failed,
    buttonRef,
    openRef,
    onWarm,
    onOpen,
}: WorldTriggerProps) {
    const frameRef = useRef<HTMLDivElement>(null);
    const signRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const frame = frameRef.current;
        const button = buttonRef.current;
        if (!frame || !button) return;
        let lastX = NaN;
        let lastY = NaN;
        let lastR = NaN;
        let checkedAt = -Infinity;
        let checkedX = NaN;
        let checkedY = NaN;

        const follow = () => {
            if (openRef.current || !live.ready) return;
            const { x, y, discR } = live;
            if (
                Math.abs(x - lastX) > 0.2 ||
                Math.abs(y - lastY) > 0.2 ||
                discR !== lastR ||
                Number.isNaN(lastX)
            ) {
                lastX = x;
                lastY = y;
                lastR = discR;
                frame.style.transform = `translate3d(${x}px, ${y}px, 0)`;
                frame.style.setProperty("--r", `${discR}px`);
                frame.dataset.placed = "";
            }
            const now = performance.now();
            // Gliding after a scroll, it could reach a link between two checks
            const drift = Math.hypot(x - checkedX, y - checkedY);
            if (now - checkedAt < 200 && drift < CLEARANCE_PX / 2) return;
            checkedAt = now;
            checkedX = x;
            checkedY = y;
            if (frame.offsetParent === null && !frame.getClientRects().length) {
                return;
            }
            const boxes = getControlBoxes(frame);
            const area = findClearArea(x, y, discR, boxes);
            button.disabled = !area;
            const sign = signRef.current;
            if (sign) {
                const box = sign.getBoundingClientRect();
                sign.dataset.hidden = String(
                    !area ||
                        boxes.some(
                            (b) =>
                                b.left < box.right &&
                                b.right > box.left &&
                                b.top < box.bottom &&
                                b.bottom > box.top
                        )
                );
            }
            if (area) {
                button.style.left = `${area.left - x}px`;
                button.style.top = `${area.top - y}px`;
                button.style.width = `${area.right - area.left}px`;
                button.style.height = `${area.bottom - area.top}px`;
            }
        };
        follow();
        const unsubscribe = subscribeEarthFrame(follow);
        // With reduced motion the canvas is still, but the page is not
        const recheck = () => {
            checkedAt = -Infinity;
            follow();
        };
        // Fonts and pictures may still move the links after the first look
        const timers = [400, 1500, 4000].map((ms) =>
            window.setTimeout(recheck, ms)
        );
        window.addEventListener("scroll", recheck, { passive: true });
        window.addEventListener("resize", recheck, { passive: true });
        return () => {
            unsubscribe();
            timers.forEach((timer) => window.clearTimeout(timer));
            window.removeEventListener("scroll", recheck);
            window.removeEventListener("resize", recheck);
        };
    }, [isHome, live, buttonRef, openRef]);

    return (
        <div
            ref={frameRef}
            className={cn(
                "earth-trigger no-print",
                !isHome && "hidden lg:block",
                breathing && "is-breathing",
                live === moonLive && "is-moon"
            )}
        >
            <button
                ref={buttonRef}
                type="button"
                aria-label={label}
                aria-haspopup="dialog"
                onPointerEnter={onWarm}
                onPointerDown={onWarm}
                onFocus={onWarm}
                onClick={onOpen}
            />
            <svg
                className="earth-trigger-ring"
                viewBox="0 0 100 100"
                aria-hidden="true"
            >
                <circle cx="50" cy="50" r="49" pathLength="1" />
            </svg>
            {!failed ? (
                // The button above already has this name for screen readers
                <span
                    ref={signRef}
                    aria-hidden="true"
                    className="earth-trigger-caption is-sign"
                    onPointerEnter={onWarm}
                    onClick={onOpen}
                >
                    <span className="sm:hidden">{name}</span>
                    <span className="hidden sm:inline">{label}</span>
                </span>
            ) : (
                <span role="status" className="earth-trigger-caption is-shown">
                    The atlas needs a connection. Try again.
                </span>
            )}
        </div>
    );
}

/**
 * The two buttons over the canvas Earth and Moon, and the only piece of the
 * Living Atlas in the initial bundle. Nothing else loads until a visitor shows
 * intent by hovering, focusing or pressing it, or by opening a shared view.
 */
export function EarthTrigger() {
    const isHome = isHomePathname(usePathname());
    const [Atlas, setAtlas] = useState<AtlasComponent | null>(null);
    const [visit, setVisit] = useState<Visit | null>(null);
    const [breathing, setBreathing] = useState(false);
    const [failed, setFailed] = useState<WorldId | null>(null);

    const earthRef = useRef<HTMLButtonElement>(null);
    const moonRef = useRef<HTMLButtonElement>(null);
    /** Where focus returns: the world last visited. */
    const lastWorldRef = useRef<WorldId>("earth");
    const openRef = useRef(false);

    // ---- Both worlds breathe on the first Home visit of a session ----
    useEffect(() => {
        if (!isHome) return;
        try {
            if (window.sessionStorage.getItem(INVITED_KEY)) return;
        } catch {
            return;
        }
        const timer = window.setTimeout(() => {
            try {
                window.sessionStorage.setItem(INVITED_KEY, "1");
            } catch {
                // Private browsing: breathing twice is harmless
            }
            if (!openRef.current) setBreathing(true);
        }, 4000);
        return () => window.clearTimeout(timer);
    }, [isHome]);

    // ---- Opening and closing ----
    const show = useCallback(
        async (world: WorldId, startCamera: AtlasCamera | null) => {
            if (openRef.current) return;
            openRef.current = true;
            setFailed(null);
            lastWorldRef.current = world;
            setBreathing(false);
            try {
                const Loaded = await loadAtlas();
                // Back may have been pressed while the code was still on its way
                if (!hasAtlasParam(window.location.search)) {
                    openRef.current = false;
                    return;
                }
                setAtlas(() => Loaded);
                setVisit({ world, startCamera, leaving: false });
            } catch {
                openRef.current = false;
                setFailed(world);
                if (window.history.state?.earthAtlas) window.history.back();
                else window.history.replaceState(null, "", atlasUrl(null));
            }
        },
        []
    );

    const open = (world: WorldId) => {
        if (openRef.current) return;
        window.history.pushState(
            { earthAtlas: true },
            "",
            atlasUrl(
                world === "moon"
                    ? { lat: 0, lon: 0, zoom: 1.6, bearing: 0, pitch: 0 }
                    : {
                          lat: CANVAS_CENTER_LAT,
                          lon: earthLive.centerLon,
                          zoom: 1.6,
                          bearing: CANVAS_BEARING,
                          pitch: 0,
                      },
                world
            )
        );
        void show(world, null);
    };

    const beginLeaving = useCallback(() => {
        setVisit((now) =>
            now && !now.leaving ? { ...now, leaving: true } : now
        );
    }, []);

    const leave = useCallback(() => {
        if (window.history.state?.earthAtlas) {
            window.history.back();
        } else {
            window.history.replaceState(null, "", atlasUrl(null));
            beginLeaving();
        }
    }, [beginLeaving]);

    const closed = useCallback(
        (world: WorldId) => {
            openRef.current = false;
            lastWorldRef.current = world;
            setVisit(null);
            // Forward was pressed while we were still rising
            const { search } = window.location;
            const camera = parseAtlasParam(search);
            if (camera) {
                window.setTimeout(
                    () => void show(parseAtlasWorld(search), camera),
                    0
                );
            }
        },
        [show]
    );

    // Runs after the dialog has unmounted and made the page interactive again
    const wasOpenRef = useRef(false);
    useEffect(() => {
        if (!visit && wasOpenRef.current) {
            const last = lastWorldRef.current === "moon" ? moonRef : earthRef;
            last.current?.focus({ preventScroll: true });
        }
        wasOpenRef.current = Boolean(visit);
    }, [visit]);

    useEffect(() => {
        const followAddress = () => {
            const { search } = window.location;
            if (!hasAtlasParam(search)) beginLeaving();
            else if (!openRef.current) {
                const camera = parseAtlasParam(search);
                if (camera) void show(parseAtlasWorld(search), camera);
            }
        };
        followAddress();
        window.addEventListener("popstate", followAddress);
        return () => window.removeEventListener("popstate", followAddress);
    }, [beginLeaving, show]);

    const warmUp = () => {
        loadAtlas().catch(() => undefined);
    };

    return (
        <>
            <WorldTrigger
                label="Explore Earth"
                name="Earth"
                live={earthLive}
                isHome={isHome}
                breathing={breathing}
                failed={failed === "earth"}
                buttonRef={earthRef}
                openRef={openRef}
                onWarm={warmUp}
                onOpen={() => open("earth")}
            />
            <WorldTrigger
                label="Explore the Moon"
                name="Moon"
                breathing={breathing}
                live={moonLive}
                isHome={isHome}
                failed={failed === "moon"}
                buttonRef={moonRef}
                openRef={openRef}
                onWarm={warmUp}
                onOpen={() => open("moon")}
            />
            {visit && Atlas && (
                <Atlas
                    startWorld={visit.world}
                    startCamera={visit.startCamera}
                    leaving={visit.leaving}
                    onLeave={leave}
                    onClosed={closed}
                />
            )}
        </>
    );
}
