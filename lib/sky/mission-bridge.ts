/**
 * The link between the sky canvas, which flies the mission, and the small
 * mission window, which lets a visitor follow and steer it. Plain mutable
 * state, like the atlas bridge: nothing here renders on every frame.
 */

/** The flight as last drawn. */
export const missionLive = {
    ready: false,
    number: 1,
    stage: 0,
    /** Seconds since this flight's countdown began. */
    time: 0,
    site: "",
    /** The ship, in CSS pixels from the viewport's top left. */
    shipX: 0,
    shipY: 0,
    shipVisible: false,
};

/** What the mission window and the pointer ask of the canvas. */
export const missionView = {
    /** Receives the close-up camera while the mission window is open. */
    canvas: null as HTMLCanvasElement | null,
    /** A smaller close-up on Home, for phones; null while it is hidden. */
    peek: null as HTMLCanvasElement | null,
    hovering: false,
};

export type MissionCommand =
    | { type: "stage"; stage: number }
    /** Starts a new flight of the mission at this place in the list. */
    | { type: "launch"; mission: number }
    | { type: "meteor"; x: number; y: number }
    /** Opens the mission window on the flight in the sky. */
    | { type: "watch" }
    | { type: "redraw" };

const changeListeners = new Set<() => void>();
const commandListeners = new Set<(command: MissionCommand) => void>();

/** Called when the flight reaches another stage or another flight begins. */
export function subscribeMission(listener: () => void): () => void {
    changeListeners.add(listener);
    return () => {
        changeListeners.delete(listener);
    };
}

export function publishMissionChange(): void {
    for (const listener of changeListeners) listener();
}

let peekOn = false;

/** Whether the visitor asked for the small live preview of the ship. */
export const getPeekOn = (): boolean => peekOn;

export function togglePeek(): void {
    peekOn = !peekOn;
    publishMissionChange();
}

/** One value for each flight and stage, so React can tell when it changed. */
export function getMissionKey(): number {
    return missionLive.ready ? missionLive.number * 100 + missionLive.stage : 0;
}

export function subscribeMissionCommands(
    listener: (command: MissionCommand) => void
): () => void {
    commandListeners.add(listener);
    return () => {
        commandListeners.delete(listener);
    };
}

export function commandMission(command: MissionCommand): void {
    for (const listener of commandListeners) listener(command);
}
