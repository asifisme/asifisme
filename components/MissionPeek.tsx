"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { earthLive, subscribeEarthFrame } from "@/lib/earth-atlas/bridge";
import {
    commandMission,
    getPeekOn,
    missionView,
    subscribeMission,
} from "@/lib/sky/mission-bridge";

const GAP_PX = 4;
/** Once shown it stays for a small touch, so the drifting Earth cannot flicker it. */
const HOLD_PX = -8;

interface MissionPeekProps {
    place: "phone" | "corner";
}

function Peek({ place }: MissionPeekProps) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const button = buttonRef.current;
        const canvas = canvasRef.current;
        if (!button || !canvas) return;
        let was = false;
        const check = () => {
            const box = button.getBoundingClientRect();
            const { x, y, discR } = earthLive;
            const dx = x - Math.min(box.right, Math.max(box.left, x));
            const dy = y - Math.min(box.bottom, Math.max(box.top, y));
            const shown =
                box.width > 0 &&
                box.bottom > 0 &&
                box.top < window.innerHeight &&
                earthLive.ready &&
                Math.hypot(dx, dy) > discR + (was ? HOLD_PX : GAP_PX);
            if (shown === was) return;
            was = shown;
            // The other preview may be the one on screen
            if (shown) missionView.peek = canvas;
            else if (missionView.peek === canvas) missionView.peek = null;
            button.dataset.shown = String(shown);
            commandMission({ type: "redraw" });
        };
        check();
        const unsubscribe = subscribeEarthFrame(check);
        // With reduced motion the canvas is still, but the page is not
        // On a phone the page may be scrolled away from it
        if (canvas.clientWidth) button.scrollIntoView({ block: "nearest" });
        const timer = window.setTimeout(check, 400);
        window.addEventListener("scroll", check, { passive: true });
        window.addEventListener("resize", check, { passive: true });
        return () => {
            unsubscribe();
            window.clearTimeout(timer);
            window.removeEventListener("scroll", check);
            window.removeEventListener("resize", check);
            if (missionView.peek === canvas) missionView.peek = null;
        };
    }, []);

    return (
        <button
            ref={buttonRef}
            type="button"
            aria-label="Watch the mission up close"
            className={`mission-peek is-${place} no-print`}
            onClick={() => commandMission({ type: "watch" })}
        >
            <canvas ref={canvasRef} aria-hidden="true" />
        </button>
    );
}

/**
 * A small live close-up of the ship, shown when the visitor asks for it:
 * beside the chapters on a phone, above the Mission button elsewhere. It gives
 * way if the Earth floats behind it, and pressing it opens the full window.
 */
export function MissionPeek({ place }: MissionPeekProps) {
    const on = useSyncExternalStore(subscribeMission, getPeekOn, () => false);
    return on ? <Peek place={place} /> : null;
}
