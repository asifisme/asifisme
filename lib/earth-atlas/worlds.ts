import { MOON_CREDITS } from "@/lib/earth-atlas/moon-sources";
import { MOON_PLACE_GROUPS, MOON_VOYAGE } from "@/lib/earth-atlas/moon-places";
import { EARTH_CHAPTERS, type AtlasChapter } from "@/lib/earth-atlas/places";
import {
    ATLAS_SOURCES,
    OSM_CREDIT,
    type AtlasSource,
    type CreditLink,
} from "@/lib/earth-atlas/sources";
import type { AtlasView } from "@/lib/earth-atlas/style";
import {
    ALTITUDE_LEVELS,
    MOON_LEVELS,
    type AltitudeLevel,
    type WorldId,
} from "@/lib/earth-atlas/view";

type Credit = AtlasSource["credit"] & { note?: string };

/** What the atlas interface needs to know about each world. No map code. */
export interface AtlasWorld {
    /** The dialog's name. */
    label: string;
    levels: readonly AltitudeLevel[];
    views: readonly { id: AtlasView; label: string }[];
    chapters: readonly AtlasChapter[];
    /** Always on screen, at every width. */
    lead: CreditLink;
    credits(view: AtlasView): readonly Credit[];
    allCredits: readonly Credit[];
    /** Radius compared with the Earth's. */
    size: number;
    arriving: string;
    welcome: string;
    crossing: { to: WorldId; label: string; line: string };
}

const { map, orbit, region, night, terrain } = ATLAS_SOURCES;

export const WORLDS: Record<WorldId, AtlasWorld> = {
    earth: {
        label: "Living Atlas of the Earth",
        levels: ALTITUDE_LEVELS,
        views: [
            { id: "satellite", label: "Satellite" },
            { id: "atlas", label: "Atlas" },
            { id: "night", label: "Night" },
        ],
        chapters: EARTH_CHAPTERS,
        lead: OSM_CREDIT,
        credits: (view) => {
            const shown =
                view === "atlas"
                    ? [map, terrain]
                    : view === "night"
                      ? [
                            map,
                            {
                                ...night,
                                credit: {
                                    ...night.credit,
                                    note: " (2016 composite)",
                                },
                            },
                            region,
                            terrain,
                        ]
                      : [map, orbit, region, terrain];
            return shown.map(({ credit }) => credit);
        },
        allCredits: Object.values(ATLAS_SOURCES).map(({ credit }) => credit),
        size: 1,
        arriving: "Descending…",
        welcome:
            "You are above the Earth. Press P for places, or Escape to return.",
        crossing: {
            to: "moon",
            label: "Fly to the Moon",
            line: "Craters, seas of lava, and where people walked",
        },
    },
    moon: {
        label: "Living Atlas of the Moon",
        levels: MOON_LEVELS,
        views: [
            { id: "satellite", label: "Surface" },
            { id: "heights", label: "Heights" },
        ],
        chapters: [
            {
                title: "The Moon",
                line: "Apollo 11, Tycho, Apollo 17, the far side, and back",
                groups: MOON_PLACE_GROUPS,
                stops: MOON_VOYAGE,
            },
        ],
        lead: {
            label: MOON_CREDITS.surface.short,
            href: MOON_CREDITS.surface.href,
        },
        credits: () => [MOON_CREDITS.heights, MOON_CREDITS.names],
        allCredits: Object.values(MOON_CREDITS),
        size: 0.2727,
        arriving: "Crossing the dark…",
        welcome:
            "You are above the Moon. Press P for places, or Escape to return.",
        crossing: {
            to: "earth",
            label: "Fly to the Earth",
            line: "Mountains, rivers, and the cities of home",
        },
    },
};
