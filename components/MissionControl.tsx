"use client";

import { usePathname } from "next/navigation";
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import { MissionPeek } from "@/components/MissionPeek";
import {
    sky,
    subscribeEarthFrame,
    subscribeSky,
} from "@/lib/earth-atlas/bridge";
import { isHomePathname } from "@/lib/journey";
import {
    commandMission,
    getMissionKey,
    getPeekOn,
    missionLive,
    missionView,
    subscribeMission,
    subscribeMissionCommands,
    togglePeek,
} from "@/lib/sky/mission-bridge";
import {
    getFlightLog,
    getStory,
    MISSIONS,
    T,
    type CrewMember,
} from "@/lib/sky/mission-story";
import { cn } from "@/lib/utils";
import "./mission.css";

const SHIP_REACH_PX = 26;
/** With no choice made, the list gives way to the flight already in the sky. */
const CHOOSE_SECONDS = 12;
const CONTROLS =
    "a, button, input, textarea, select, summary, [role], label, dialog, .earth-trigger";
const WORDS = "p, h1, h2, h3, h4, li, dt, dd, pre, figure, figcaption, time";

/**
 * Follows the flight in the background sky. A small button opens the list of
 * missions; choosing one starts it in a window with a close-up camera and the
 * story so far. The ship itself can be pressed too, which goes straight to the
 * close-up, and pressing empty sky sends a shooting star.
 */
export function MissionControl() {
    const isHome = isHomePathname(usePathname());
    const [view, setView] = useState<"closed" | "list" | "flight">("closed");
    const open = view !== "closed";
    const key = useSyncExternalStore(subscribeMission, getMissionKey, () => 0);

    const peekOn = useSyncExternalStore(
        subscribeMission,
        getPeekOn,
        () => false
    );

    const buttonRef = useRef<HTMLButtonElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);

    const show = useCallback((next: "list" | "flight") => {
        setView(next);
        // The window has to be on the page before it can take the focus
        window.setTimeout(() =>
            titleRef.current?.focus({ preventScroll: true })
        );
    }, []);

    const close = useCallback(() => {
        setView("closed");
        window.setTimeout(() =>
            buttonRef.current?.focus({ preventScroll: true })
        );
    }, []);

    // ---- The ship and the sky answer to the pointer ----
    useEffect(() => {
        const overShip = (event: MouseEvent) =>
            missionLive.shipVisible &&
            Math.hypot(
                event.clientX - missionLive.shipX,
                event.clientY - missionLive.shipY
            ) < SHIP_REACH_PX;
        const isFree = (event: MouseEvent, selector: string) =>
            sky.command === "idle" &&
            event.target instanceof Element &&
            !event.target.closest(selector);

        const setHover = (on: boolean) => {
            if (missionView.hovering === on) return;
            missionView.hovering = on;
            document.documentElement.classList.toggle("over-ship", on);
        };
        const move = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            setHover(overShip(event) && isFree(event, CONTROLS));
        };
        const click = (event: MouseEvent) => {
            if (event.defaultPrevented || event.button !== 0) return;
            if (window.getSelection()?.toString()) return;
            if (overShip(event) && isFree(event, CONTROLS)) {
                setHover(false);
                show("flight");
            } else if (isFree(event, `${CONTROLS}, ${WORDS}, .mission`)) {
                commandMission({
                    type: "meteor",
                    x: event.clientX,
                    y: event.clientY,
                });
            }
        };
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("click", click);
        return () => {
            setHover(false);
            window.removeEventListener("pointermove", move);
            window.removeEventListener("click", click);
        };
    }, [show]);

    useEffect(
        () =>
            subscribeMissionCommands(({ type }) => {
                if (type === "watch") show("flight");
            }),
        [show]
    );

    // The map needs the whole screen
    useEffect(
        () =>
            subscribeSky(() => {
                if (sky.command !== "idle") setView("closed");
            }),
        []
    );

    return (
        <div
            className={cn("mission no-print", !isHome && "is-chapter")}
            onKeyDown={(event) => {
                if (event.key === "Escape" && open) {
                    event.stopPropagation();
                    close();
                }
            }}
        >
            {view === "list" && key > 0 && (
                <MissionList
                    flying={Math.floor(key / 100)}
                    titleRef={titleRef}
                    onChoose={(mission) => {
                        commandMission({ type: "launch", mission });
                        show("flight");
                    }}
                    onWatch={() => show("flight")}
                    onClose={close}
                />
            )}
            {view === "flight" && key > 0 && (
                <MissionWindow
                    number={Math.floor(key / 100)}
                    stage={key % 100}
                    titleRef={titleRef}
                    onList={() => show("list")}
                    onClose={close}
                />
            )}
            {!open && <MissionPeek place="corner" />}
            <div className="mission-words">
                <button
                    ref={buttonRef}
                    type="button"
                    className="mission-open"
                    aria-expanded={open}
                    onClick={open ? close : () => show("list")}
                >
                    {open ? "Close" : "Mission"}
                </button>
                {!open && (
                    <button
                        type="button"
                        className="mission-open is-preview"
                        aria-pressed={peekOn}
                        aria-label="Preview of the ship"
                        onClick={togglePeek}
                    >
                        {peekOn ? "Hide" : "Preview"}
                    </button>
                )}
            </div>
        </div>
    );
}

/** "Tazeem 12, Zayan 7": the names of a crew, with ages where they are told. */
const crewLine = (crew: readonly CrewMember[]) =>
    crew.map(({ name, age }) => (age ? `${name} (${age})` : name)).join(", ");

interface MissionListProps {
    flying: number;
    titleRef: React.RefObject<HTMLHeadingElement | null>;
    onChoose(mission: number): void;
    onWatch(): void;
    onClose(): void;
}

function MissionList({
    flying,
    titleRef,
    onChoose,
    onWatch,
    onClose,
}: MissionListProps) {
    const [left, setLeft] = useState(CHOOSE_SECONDS);
    const watchRef = useRef(onWatch);
    useEffect(() => {
        watchRef.current = onWatch;
    });

    useEffect(() => {
        let seconds = CHOOSE_SECONDS;
        const timer = window.setInterval(() => {
            if (document.hidden) return;
            seconds--;
            if (seconds > 0) setLeft(seconds);
            else watchRef.current();
        }, 1000);
        return () => window.clearInterval(timer);
    }, []);

    return (
        <section className="mission-window" aria-labelledby="mission-title">
            <CloseButton onClose={onClose} />
            <div className="mission-body">
                <h2
                    id="mission-title"
                    ref={titleRef}
                    tabIndex={-1}
                    className="mission-stage"
                >
                    Choose a mission
                </h2>
                <ul className="mission-list">
                    {MISSIONS.map((mission, index) => (
                        <li key={mission.title}>
                            <button
                                type="button"
                                onClick={() => onChoose(index)}
                            >
                                <strong>{mission.title}</strong>
                                <span>{mission.about}</span>
                                {mission.crew.length > 0 && (
                                    <small>{crewLine(mission.crew)}</small>
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
                <p className="mission-note">
                    Flying now: {getStory(flying).title}. It opens by itself in{" "}
                    {left} seconds.{" "}
                    <button
                        type="button"
                        className="mission-watch"
                        onClick={onWatch}
                    >
                        Watch now
                    </button>
                </p>
            </div>
        </section>
    );
}

function CloseButton({ onClose }: { onClose(): void }) {
    return (
        <button
            type="button"
            className="mission-close"
            aria-label="Close the mission window"
            onClick={onClose}
        >
            <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
        </button>
    );
}

interface MissionWindowProps {
    number: number;
    stage: number;
    titleRef: React.RefObject<HTMLHeadingElement | null>;
    onList(): void;
    onClose(): void;
}

function MissionWindow({
    number,
    stage,
    titleRef,
    onList,
    onClose,
}: MissionWindowProps) {
    const viewRef = useRef<HTMLCanvasElement>(null);
    const fillRef = useRef<HTMLDivElement>(null);
    const logRef = useRef<HTMLParagraphElement>(null);
    const story = getStory(number);
    const { stages } = story;
    const now = stages[stage] ?? stages[0];

    useEffect(() => {
        missionView.canvas = viewRef.current;
        commandMission({ type: "redraw" });
        return () => {
            missionView.canvas = null;
            commandMission({ type: "redraw" });
        };
    }, []);

    // The clock moves on every frame, so it is written straight to the page
    useEffect(() => {
        let last = "";
        const update = () => {
            const { time } = missionLive;
            const from = stages[stage]?.at ?? 0;
            const to = stages[stage + 1]?.at ?? T.splash;
            const done = Math.min(1, Math.max(0, (time - from) / (to - from)));
            fillRef.current?.style.setProperty("--done", done.toFixed(3));
            const { day, km } = getFlightLog(story, time);
            const rounded =
                km > 1000 ? Math.round(km / 100) * 100 : Math.round(km);
            const text =
                rounded < 1
                    ? `Day ${day} · On the Earth`
                    : `Day ${day} · ${rounded.toLocaleString("en-US")} km from Earth`;
            if (text !== last && logRef.current) {
                last = text;
                logRef.current.textContent = text;
            }
        };
        update();
        return subscribeEarthFrame(update);
    }, [story, stages, stage]);

    const goTo = (index: number) =>
        commandMission({ type: "stage", stage: index });

    return (
        <section className="mission-window" aria-labelledby="mission-title">
            <div className="mission-view">
                <canvas ref={viewRef} aria-hidden="true" />
                <p ref={logRef} className="mission-log" />
                <CloseButton onClose={onClose} />
            </div>
            <div className="mission-body">
                <h2 id="mission-title" ref={titleRef} tabIndex={-1}>
                    {story.title}
                </h2>
                <div aria-live="polite">
                    <p className="mission-stage">{now.title}</p>
                    <p className="mission-text">{now.text}</p>
                </div>
                <div ref={fillRef} className="mission-steps">
                    {stages.map((item, index) => (
                        <button
                            key={item.title}
                            type="button"
                            title={item.title}
                            aria-label={`Go to: ${item.title}`}
                            aria-current={index === stage ? "step" : undefined}
                            data-done={index < stage || undefined}
                            onClick={() => goTo(index)}
                        />
                    ))}
                </div>
                <div className="mission-actions">
                    <button
                        type="button"
                        disabled={stage === 0}
                        onClick={() => goTo(stage - 1)}
                    >
                        Back
                    </button>
                    <button
                        type="button"
                        disabled={stage === stages.length - 1}
                        onClick={() => goTo(stage + 1)}
                    >
                        Next
                    </button>
                    <button type="button" className="is-main" onClick={onList}>
                        All missions
                    </button>
                </div>
                <p className="mission-note">
                    {story.crew.length > 0 && (
                        <>
                            Crew:{" "}
                            {story.crew.map(({ name }) => name).join(", ")}
                            <br />
                        </>
                    )}
                    A story, not to scale.
                </p>
            </div>
        </section>
    );
}
