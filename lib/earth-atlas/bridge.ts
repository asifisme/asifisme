import type { WorldId } from "@/lib/earth-atlas/view";

/**
 * The one link between the space canvas (`PaperTexture`) and the Living Atlas.
 *
 * The canvas writes Earth's live position here every frame, and the atlas sends
 * back a single command. Both sides are plain mutable objects: no React state
 * and no per-frame allocations. This file must stay free of map code, because
 * it ships in the initial bundle.
 */

export type SkyCommand = "idle" | "approach" | "atlas" | "return";

/** Earth exactly as last drawn, in CSS pixels from the viewport's top left. */
export const earthLive = {
    ready: false,
    x: 0,
    y: 0,
    discR: 0,
    /** Longitude facing the viewer, in degrees within [-180, 180). */
    centerLon: 0,
};

/** The Moon as last drawn; its near side always faces the viewer. */
export const moonLive = { ready: false, x: 0, y: 0, discR: 0 };

/** Where a world glides to while the visitor approaches, and when it began. */
export const sky = {
    /** The world being visited. */
    world: "earth" as WorldId,
    command: "idle" as SkyCommand,
    startedAt: 0,
    delayMs: 0,
    durationMs: 1,
    targetX: 0,
    targetY: 0,
    targetR: 0,
};

const commandListeners = new Set<() => void>();
const frameListeners = new Set<() => void>();

export function subscribeSky(listener: () => void): () => void {
    commandListeners.add(listener);
    return () => {
        commandListeners.delete(listener);
    };
}

export function subscribeEarthFrame(listener: () => void): () => void {
    frameListeners.add(listener);
    return () => {
        frameListeners.delete(listener);
    };
}

/** Called by the canvas after it has written `earthLive` and `moonLive`. */
export function publishEarthFrame(): void {
    for (const listener of frameListeners) listener();
}

export function commandSky(
    command: SkyCommand,
    glide?: {
        world: WorldId;
        delayMs?: number;
        durationMs: number;
        targetX: number;
        targetY: number;
        targetR: number;
    }
): void {
    sky.command = command;
    sky.startedAt = performance.now();
    if (glide) {
        sky.world = glide.world;
        sky.delayMs = glide.delayMs ?? 0;
        sky.durationMs = Math.max(1, glide.durationMs);
        sky.targetX = glide.targetX;
        sky.targetY = glide.targetY;
        sky.targetR = glide.targetR;
    }
    for (const listener of commandListeners) listener();
}

/** 0 while the world rests in its corner, 1 once it fills the middle of the view. */
export function getSkyGlide(now: number): number {
    if (sky.command === "idle") return 0;
    if (sky.command === "atlas") return 1;
    const t = Math.min(
        1,
        Math.max(0, (now - sky.startedAt - sky.delayMs) / sky.durationMs)
    );
    const eased = t * t * t * (t * (t * 6 - 15) + 10);
    return sky.command === "approach" ? eased : 1 - eased;
}
