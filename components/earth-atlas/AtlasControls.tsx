"use client";

import { useState, type RefObject } from "react";
import { useAmbientAudio } from "@/components/AmbientAudioProvider";
import {
    ATLAS_SOURCES,
    OSM_CREDIT,
    PRIVACY_NOTE,
    type AtlasSourceId,
} from "@/lib/earth-atlas/sources";
import type { AtlasView } from "@/lib/earth-atlas/style";
import { ALTITUDE_LEVELS } from "@/lib/earth-atlas/view";
import { cn } from "@/lib/utils";

const VIEWS: readonly { id: AtlasView; label: string }[] = [
    { id: "satellite", label: "Satellite" },
    { id: "atlas", label: "Atlas" },
    { id: "night", label: "Night" },
];

export function TopBar({
    view,
    onView,
    onLeave,
}: {
    view: AtlasView;
    onView(view: AtlasView): void;
    onLeave(): void;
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
                <div
                    role="group"
                    aria-label="Map view"
                    className="atlas-pill atlas-views"
                >
                    {VIEWS.map(({ id, label }) => (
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
    level,
    markerRef,
    onLevel,
    onZoom,
}: {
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
                {ALTITUDE_LEVELS[level].name}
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
                        {ALTITUDE_LEVELS.map(({ name }, index) => (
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

const CREDITS_BY_VIEW: Record<AtlasView, readonly AtlasSourceId[]> = {
    satellite: ["map", "orbit", "region", "terrain"],
    atlas: ["map", "terrain"],
    night: ["map", "night", "region", "terrain"],
};

export function Credits({
    view,
    open,
    onToggle,
}: {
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
                        {(Object.keys(ATLAS_SOURCES) as AtlasSourceId[]).map(
                            (id) => (
                                <p key={id}>
                                    {ATLAS_SOURCES[id].credit.full}{" "}
                                    {ATLAS_SOURCES[id].credit.links.map(
                                        (link) => (
                                            <a
                                                key={link.href}
                                                href={link.href}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {link.label}
                                            </a>
                                        )
                                    )}
                                </p>
                            )
                        )}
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
                <a href={OSM_CREDIT.href} target="_blank" rel="noreferrer">
                    {OSM_CREDIT.label}
                </a>
                {CREDITS_BY_VIEW[view].map((id) => (
                    <a
                        key={id}
                        href={ATLAS_SOURCES[id].credit.href}
                        target="_blank"
                        rel="noreferrer"
                        className="atlas-wide"
                    >
                        {ATLAS_SOURCES[id].credit.short}
                        {id === "night" && " (2016 composite)"}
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
