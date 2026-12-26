"use client";

import { useState, type RefObject } from "react";
import { useAmbientAudio } from "@/components/AmbientAudioProvider";
import { PRIVACY_NOTE } from "@/lib/earth-atlas/sources";
import type { AtlasView } from "@/lib/earth-atlas/style";
import type { AltitudeLevel } from "@/lib/earth-atlas/view";
import type { AtlasWorld } from "@/lib/earth-atlas/worlds";
import { cn } from "@/lib/utils";

export function TopBar({
    world,
    view,
    onView,
    onLeave,
    onCross,
}: {
    world: AtlasWorld;
    view: AtlasView;
    onView(view: AtlasView): void;
    onLeave(): void;
    onCross(): void;
}) {
    const { isPlaying, trackTitle, toggle } = useAmbientAudio();
    return (
        <>
            <button
                type="button"
                className="atlas-control atlas-pill atlas-exit"
                onClick={onLeave}
            >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M8 13V3.5M3.8 7.4 8 3.2l4.2 4.2" />
                </svg>
                <span>
                    Return<span className="atlas-wide"> to orbit</span>
                </span>
            </button>
            <div className="atlas-control atlas-topright">
                <button
                    type="button"
                    className="atlas-pill atlas-crossing atlas-wide"
                    onClick={onCross}
                >
                    {world.crossing.label}
                </button>
                <div
                    role="group"
                    aria-label="Map view"
                    className="atlas-pill atlas-views"
                >
                    {world.views.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={view === id}
                            onClick={() => onView(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    className="atlas-pill atlas-round"
                    aria-pressed={isPlaying}
                    aria-label={
                        isPlaying
                            ? `Stop calm looping music (${trackTitle})`
                            : `Play calm looping music (${trackTitle})`
                    }
                    onClick={toggle}
                >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                        {isPlaying ? (
                            <path d="M5.5 3.5v9M10.5 3.5v9" />
                        ) : (
                            <path d="M5.5 3.3v9.4L12.5 8z" />
                        )}
                    </svg>
                </button>
            </div>
        </>
    );
}

export function Altimeter({
    levels,
    level,
    markerRef,
    onLevel,
    onZoom,
}: {
    levels: readonly AltitudeLevel[];
    level: number;
    markerRef: RefObject<HTMLSpanElement | null>;
    onLevel(index: number): void;
    onZoom(delta: number): void;
}) {
    // Only used by the compact pill on small screens
    const [expanded, setExpanded] = useState(false);
    return (
        <nav
            aria-label="Altitude"
            className={cn(
                "atlas-control atlas-altimeter",
                expanded && "is-open"
            )}
        >
            <button
                type="button"
                className="atlas-pill atlas-altimeter-pill"
                aria-expanded={expanded}
                aria-controls="atlas-levels"
                onClick={() => setExpanded((open) => !open)}
            >
                <span className="sr-only">Altitude: </span>
                {levels[level].name}
            </button>
            <div id="atlas-levels" className="atlas-levels">
                <button
                    type="button"
                    className="atlas-zoom-key"
                    onClick={() => onZoom(-1)}
                >
                    Zoom out
                </button>
                <div className="atlas-scale">
                    <span
                        ref={markerRef}
                        aria-hidden="true"
                        className="atlas-marker"
                    />
                    <ol>
                        {levels.map(({ name }, index) => (
                            <li key={name}>
                                <button
                                    type="button"
                                    aria-current={
                                        level === index ? "true" : undefined
                                    }
                                    onClick={() => {
                                        setExpanded(false);
                                        onLevel(index);
                                    }}
                                >
                                    {name}
                                </button>
                            </li>
                        ))}
                    </ol>
                </div>
                <button
                    type="button"
                    className="atlas-zoom-key"
                    onClick={() => onZoom(1)}
                >
                    Zoom in
                </button>
            </div>
        </nav>
    );
}

export function Readout({
    name,
    coordsRef,
    altitudeRef,
    needleRef,
    onNorth,
}: {
    name: string | null;
    coordsRef: RefObject<HTMLParagraphElement | null>;
    altitudeRef: RefObject<HTMLSpanElement | null>;
    needleRef: RefObject<SVGGElement | null>;
    onNorth(): void;
}) {
    return (
        <div className="atlas-control atlas-readout">
            <button
                type="button"
                className="atlas-pill atlas-round"
                aria-label="Face north"
                title="Face north"
                onClick={onNorth}
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="9.4" opacity="0.4" />
                    <g ref={needleRef} className="atlas-needle">
                        <path d="M12 4.2 14.4 12H9.6z" fill="currentColor" />
                        <path d="M12 19.8 9.6 12h4.8z" opacity="0.5" />
                    </g>
                </svg>
            </button>
            <div className="atlas-backed">
                {name && <p className="atlas-place-name">{name}</p>}
                <p ref={coordsRef} className="atlas-mono" />
                <p className="atlas-mono">
                    <span className="sr-only">Camera altitude </span>
                    <span ref={altitudeRef} />
                </p>
            </div>
        </div>
    );
}

export function Credits({
    world,
    view,
    open,
    onToggle,
}: {
    world: AtlasWorld;
    view: AtlasView;
    open: boolean;
    onToggle(): void;
}) {
    return (
        <>
            {open && (
                <section
                    id="atlas-credits"
                    aria-label="Map credits and privacy"
                    className="atlas-panel atlas-credits-panel"
                >
                    <div className="atlas-scroll" data-atlas-scroll>
                        {world.allCredits.map((credit) => (
                            <p key={credit.full}>
                                {credit.full}{" "}
                                {credit.links.map((link) => (
                                    <a
                                        key={link.href}
                                        href={link.href}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {link.label}
                                    </a>
                                ))}
                            </p>
                        ))}
                        <p>
                            Drawn with{" "}
                            <a
                                href="https://maplibre.org/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                MapLibre
                            </a>
                        </p>
                        <p>{PRIVACY_NOTE}</p>
                    </div>
                    <button
                        type="button"
                        className="atlas-text-button"
                        onClick={onToggle}
                    >
                        Close
                    </button>
                </section>
            )}
            <div className="atlas-credits">
                <a href={world.lead.href} target="_blank" rel="noreferrer">
                    {world.lead.label}
                </a>
                {world.credits(view).map((credit) => (
                    <a
                        key={credit.short}
                        href={credit.href}
                        target="_blank"
                        rel="noreferrer"
                        className="atlas-wide"
                    >
                        {credit.short}
                        {credit.note}
                    </a>
                ))}
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls="atlas-credits"
                    onClick={onToggle}
                >
                    Credits and privacy
                </button>
            </div>
        </>
    );
}
