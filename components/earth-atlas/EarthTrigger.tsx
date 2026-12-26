"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ComponentType,
} from "react";
import { usePathname } from "next/navigation";
import type EarthAtlas from "@/components/earth-atlas/EarthAtlas";
import { earthLive, subscribeEarthFrame } from "@/lib/earth-atlas/bridge";
import {
    atlasUrl,
    CANVAS_BEARING,
    CANVAS_CENTER_LAT,
    hasAtlasParam,
    parseAtlasParam,
    type AtlasCamera,
} from "@/lib/earth-atlas/view";
import { isHomePathname } from "@/lib/journey";
import { cn } from "@/lib/utils";

const MIN_TARGET_PX = 44;
const INVITED_KEY = "asifisme-atlas-invited";
const CLEARANCE_PX = 6;

type AtlasComponent = ComponentType<React.ComponentProps<typeof EarthAtlas>>;

interface Visit {
    startCamera: AtlasCamera | null;
    leaving: boolean;
}

/** Fetches only the dialog and, alongside it, the map engine. */
async function loadAtlas(): Promise<AtlasComponent> {
    // A failed engine download is reported inside the atlas, not here
    import("@/lib/earth-atlas/engine").catch(() => undefined);
    return (await import("@/components/earth-atlas/EarthAtlas")).default;
}

/**
 * The part of Earth's square that can be pressed without covering anything the
 * visitor may want to press instead. Null when too little of it is left.
 */
function findClearArea(x: number, y: number, radius: number, own: Element) {
    const half = Math.max(radius, MIN_TARGET_PX / 2);
    const area = {
        left: x - half,
        top: y - half,
        right: Math.min(x + half, document.documentElement.clientWidth),
        bottom: Math.min(y + half, window.innerHeight),
    };
    for (const el of document.querySelectorAll<HTMLElement>(
        "a[href], button, input, summary, [role='button']"
    )) {
        if (own.contains(el)) continue;
        const box = el.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue;
        const left = box.left - CLEARANCE_PX;
        const right = box.right + CLEARANCE_PX;
        const top = box.top - CLEARANCE_PX;
        const bottom = box.bottom + CLEARANCE_PX;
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

/**
 * An invisible button that follows the canvas Earth, and the only piece of the
 * Living Atlas in the initial bundle. Nothing else loads until a visitor shows
 * intent by hovering, focusing or pressing it, or by opening a shared view.
 */
export function EarthTrigger() {
    const isHome = isHomePathname(usePathname());
    const [Atlas, setAtlas] = useState<AtlasComponent | null>(null);
    const [visit, setVisit] = useState<Visit | null>(null);
    const [breathing, setBreathing] = useState(false);
    const [failed, setFailed] = useState(false);

    const frameRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const openRef = useRef(false);

    // ---- Follow the live Earth ----
    useEffect(() => {
        const frame = frameRef.current;
        const button = buttonRef.current;
        if (!frame || !button) return;
        let lastX = NaN;
        let lastY = NaN;
        let lastR = NaN;
        let checkedAt = -Infinity;

        const follow = () => {
            if (openRef.current || !earthLive.ready) return;
            const { x, y, discR } = earthLive;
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
            if (now - checkedAt < 200) return;
            checkedAt = now;
            if (frame.offsetParent === null && !frame.getClientRects().length) {
                return;
            }
            const area = findClearArea(x, y, discR, frame);
            button.disabled = !area;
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
        window.addEventListener("scroll", recheck, { passive: true });
        window.addEventListener("resize", recheck, { passive: true });
        return () => {
            unsubscribe();
            window.removeEventListener("scroll", recheck);
            window.removeEventListener("resize", recheck);
        };
    }, [isHome]);

    // ---- One quiet breath on the first Home visit of a session ----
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
    const show = useCallback(async (startCamera: AtlasCamera | null) => {
        if (openRef.current) return;
        openRef.current = true;
        setFailed(false);
        setBreathing(false);
        try {
            const Loaded = await loadAtlas();
            // Back may have been pressed while the code was still on its way
            if (!hasAtlasParam(window.location.search)) {
                openRef.current = false;
                return;
            }
            setAtlas(() => Loaded);
            setVisit({ startCamera, leaving: false });
        } catch {
            openRef.current = false;
            setFailed(true);
            if (window.history.state?.earthAtlas) window.history.back();
            else window.history.replaceState(null, "", atlasUrl(null));
        }
    }, []);

    const open = () => {
        if (openRef.current) return;
        window.history.pushState(
            { earthAtlas: true },
            "",
            atlasUrl({
                lat: CANVAS_CENTER_LAT,
                lon: earthLive.centerLon,
                zoom: 1.6,
                bearing: CANVAS_BEARING,
                pitch: 0,
            })
        );
        void show(null);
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

    const closed = useCallback(() => {
        openRef.current = false;
        setVisit(null);
        // Forward was pressed while we were still rising
        const camera = parseAtlasParam(window.location.search);
        if (camera) window.setTimeout(() => void show(camera), 0);
    }, [show]);

    // Runs after the dialog has unmounted and made the page interactive again
    const wasOpenRef = useRef(false);
    useEffect(() => {
        if (!visit && wasOpenRef.current) {
            buttonRef.current?.focus({ preventScroll: true });
        }
        wasOpenRef.current = Boolean(visit);
    }, [visit]);

    useEffect(() => {
        const followAddress = () => {
            const { search } = window.location;
            if (!hasAtlasParam(search)) beginLeaving();
            else if (!openRef.current) {
                const camera = parseAtlasParam(search);
                if (camera) void show(camera);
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
            <div
                ref={frameRef}
                className={cn(
                    "earth-trigger no-print",
                    !isHome && "hidden lg:block",
                    breathing && "is-breathing"
                )}
            >
                <button
                    ref={buttonRef}
                    type="button"
                    aria-label="Explore Earth"
                    aria-haspopup="dialog"
                    onPointerEnter={warmUp}
                    onPointerDown={warmUp}
                    onFocus={warmUp}
                    onClick={open}
                />
                <svg viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r="49" pathLength="1" />
                </svg>
                {!failed ? (
                    <span aria-hidden="true" className="earth-trigger-caption">
                        Explore Earth
                    </span>
                ) : (
                    <span
                        role="status"
                        className="earth-trigger-caption is-shown"
                    >
                        The atlas needs a connection. Try again.
                    </span>
                )}
            </div>
            {visit && Atlas && (
                <Atlas
                    startCamera={visit.startCamera}
                    leaving={visit.leaving}
                    onLeave={leave}
                    onClosed={closed}
                />
            )}
        </>
    );
}
