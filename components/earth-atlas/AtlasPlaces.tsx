"use client";

import { useEffect, useRef, useState } from "react";
import {
    placesOf,
    type AtlasPlace,
    type AtlasPlaceGroup,
} from "@/lib/earth-atlas/places";
import { formatCoordinates } from "@/lib/earth-atlas/view";
import type { AtlasWorld } from "@/lib/earth-atlas/worlds";

function PlaceDetails({ place }: { place: AtlasPlace }) {
    if (!place.details) return null;
    return (
        <dl className="atlas-details">
            {place.details.map(({ label, value }) => (
                <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                </div>
            ))}
        </dl>
    );
}

/** The destinations as readable text, used when the map itself cannot open. */
export function PlacesAsText({
    groups,
}: {
    groups: readonly AtlasPlaceGroup[];
}) {
    return (
        <div className="atlas-text-places">
            {groups.map((group) => (
                <section key={group.title}>
                    <h3>{group.title}</h3>
                    <ul>
                        {group.places.map((place) => (
                            <li key={place.id}>
                                <strong>{place.name}</strong>
                                <span className="atlas-meta">
                                    {" "}
                                    {place.region} ·{" "}
                                    {formatCoordinates(place.lat, place.lon, 2)}
                                </span>
                                <br />
                                {place.sentence}
                                <PlaceDetails place={place} />
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}

interface PlacesDrawerProps {
    world: AtlasWorld;
    currentId: string | null;
    onVisit(place: AtlasPlace): void;
    /** Auto travel from this chapter on. */
    onTravel(chapter: number): void;
    onCross(): void;
    onClose(): void;
}

export function PlacesDrawer({
    world,
    currentId,
    onVisit,
    onTravel,
    onCross,
    onClose,
}: PlacesDrawerProps) {
    const headingRef = useRef<HTMLHeadingElement>(null);
    useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);
    const { chapters } = world;
    const [open, setOpen] = useState(() =>
        Math.max(
            0,
            chapters.findIndex((chapter) =>
                placesOf(chapter).some(({ id }) => id === currentId)
            )
        )
    );
    const chapter = chapters[open];

    return (
        <section
            id="atlas-places"
            aria-labelledby="atlas-places-title"
            className="atlas-panel atlas-drawer"
        >
            <header>
                <h2 id="atlas-places-title" ref={headingRef} tabIndex={-1}>
                    Places
                </h2>
                <button
                    type="button"
                    className="atlas-text-button"
                    onClick={onClose}
                >
                    Close
                </button>
            </header>
            {chapters.length > 1 && (
                <div
                    role="group"
                    aria-label="Kinds of places"
                    className="atlas-chapters"
                >
                    {chapters.map(({ title }, index) => (
                        <button
                            key={title}
                            type="button"
                            aria-pressed={index === open}
                            onClick={() => setOpen(index)}
                        >
                            {title}
                        </button>
                    ))}
                </div>
            )}
            <div key={open} className="atlas-scroll" data-atlas-scroll>
                <button
                    type="button"
                    className="atlas-voyage-start"
                    onClick={() => onTravel(open)}
                >
                    <span>Auto travel</span>
                    <span className="atlas-meta">{chapter.line}</span>
                </button>
                {chapter.groups.map((group) => (
                    <details
                        key={group.title}
                        open={
                            !group.folded ||
                            group.places.some(({ id }) => id === currentId)
                        }
                    >
                        <summary>
                            <h3>{group.title}</h3>
                            <span className="atlas-meta">
                                {group.places.length}
                            </span>
                        </summary>
                        <ul>
                            {group.places.map((place) => (
                                <li key={place.id}>
                                    <button
                                        type="button"
                                        aria-current={
                                            place.id === currentId
                                                ? "location"
                                                : undefined
                                        }
                                        onClick={() => onVisit(place)}
                                    >
                                        <span>{place.name}</span>
                                        <span className="atlas-meta">
                                            {place.region}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </details>
                ))}
                <button
                    type="button"
                    className="atlas-voyage-start atlas-crossing-last"
                    onClick={onCross}
                >
                    <span>{world.crossing.label}</span>
                    <span className="atlas-meta">{world.crossing.line}</span>
                </button>
            </div>
        </section>
    );
}

interface PlaceCardProps {
    place: AtlasPlace;
    /** Hidden during the voyage, which has its own controls. */
    onNext?: () => void;
    onClose(): void;
}

export function PlaceCard({ place, onNext, onClose }: PlaceCardProps) {
    return (
        <section
            aria-labelledby="atlas-card-title"
            className="atlas-panel atlas-card"
        >
            <h2 id="atlas-card-title">{place.name}</h2>
            <p>{place.sentence}</p>
            <PlaceDetails place={place} />
            <p className="atlas-mono">
                {formatCoordinates(place.lat, place.lon, 2)}
            </p>
            <footer>
                {onNext && (
                    <button
                        type="button"
                        className="atlas-text-button"
                        onClick={onNext}
                    >
                        Next place
                    </button>
                )}
                <button
                    type="button"
                    className="atlas-text-button"
                    onClick={onClose}
                >
                    Close
                </button>
            </footer>
        </section>
    );
}
