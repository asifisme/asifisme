"use client";

import { useEffect, useRef } from "react";
import { PLACE_GROUPS, type AtlasPlace } from "@/lib/earth-atlas/places";
import { formatCoordinates } from "@/lib/earth-atlas/view";

/** The destinations as readable text, used when the map itself cannot open. */
export function PlacesAsText() {
    return (
        <div className="atlas-text-places">
            {PLACE_GROUPS.map((group) => (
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
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}

interface PlacesDrawerProps {
    currentId: string | null;
    onVisit(place: AtlasPlace): void;
    onVoyage(): void;
    onClose(): void;
}

export function PlacesDrawer({
    currentId,
    onVisit,
    onVoyage,
    onClose,
}: PlacesDrawerProps) {
    const headingRef = useRef<HTMLHeadingElement>(null);
    useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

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
            <div className="atlas-scroll" data-atlas-scroll>
                <button
                    type="button"
                    className="atlas-voyage-start"
                    onClick={onVoyage}
                >
                    <span>Begin the voyage</span>
                    <span className="atlas-meta">
                        Dhaka, Jashore, Mississauga, Everest, and back to orbit
                    </span>
                </button>
                {PLACE_GROUPS.map((group) => (
                    <section key={group.title} aria-label={group.title}>
                        <h3>{group.title}</h3>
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
                    </section>
                ))}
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
