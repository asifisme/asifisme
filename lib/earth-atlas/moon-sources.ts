import type { AtlasSource } from "@/lib/earth-atlas/sources";

/**
 * Everything the Moon is drawn from: public NASA data served by Solar System
 * Treks, checked 2026-12-26 (no key, CORS open, no uptime guarantee). The
 * sharper JAXA Kaguya mosaics on the same server are left out on purpose:
 * their terms for commercial sites could not be confirmed.
 */
const TREK = "https://trek.nasa.gov/tiles/Moon/EQ";

export const trekUrl = (
    layer: string,
    kind: "jpg" | "png",
    level: number,
    row: number,
    column: number
) =>
    `${TREK}/${layer}/1.0.0/default/default028mm/${level}/${row}/${column}.${kind}`;

export const SURFACE = "LRO_WAC_Mosaic_Global_303ppd_v02";
export const HEIGHTS = "LRO_LOLA_DEM_Global_128ppd_v04";

/**
 * 60 × 60 km around each Apollo site: west, south, east, north. They were taken
 * under very different suns; `lift` raises the dark ones, from 0 to 1.
 */
export const APOLLO_SITES = [
    {
        id: "a11",
        layer: "A11_60x60km.eq",
        lift: 0.7,
        bounds: [22.4806, -0.3193, 24.4593, 1.6593],
    },
    {
        id: "a12",
        layer: "A12_60x60km.0_3.eq",
        lift: 0.4,
        bounds: [-24.4093, -3.9993, -22.4307, -2.0207],
    },
    {
        id: "a14",
        layer: "A14_60x60km.0_3.eq",
        lift: 0.4,
        bounds: [-18.4593, -4.6393, -16.4807, -2.6607],
    },
    {
        id: "a15",
        layer: "A15_60x60km.0_2.eq",
        lift: 0.1,
        bounds: [2.6407, 25.1407, 4.6193, 27.1193],
    },
    {
        id: "a16",
        layer: "A16_60x60km.eq",
        lift: 0,
        bounds: [14.5107, -9.9593, 16.4893, -7.9806],
    },
    {
        id: "a17",
        layer: "A17_60x60km.eq",
        lift: 0.65,
        bounds: [29.7806, 19.2006, 31.7593, 21.1793],
    },
] as const satisfies readonly {
    id: string;
    layer: string;
    lift: number;
    bounds: [number, number, number, number];
}[];

/** True where the landing-site photographs reach, a little inside their edge. */
export function nearApollo(lat: number, lon: number, margin = 0.15): boolean {
    return APOLLO_SITES.some(
        ({ bounds: [w, s, e, n] }) =>
            lon > w + margin &&
            lon < e - margin &&
            lat > s + margin &&
            lat < n - margin
    );
}

type Credit = AtlasSource["credit"];

export const MOON_CREDITS = {
    surface: {
        short: "NASA/GSFC/Arizona State University",
        href: "https://trek.nasa.gov/moon/",
        full: "Surface: Lunar Reconnaissance Orbiter Camera (LROC), a global Wide Angle mosaic and Narrow Angle mosaics of the six Apollo sites. NASA/GSFC/Arizona State University, served by NASA Solar System Treks.",
        links: [
            { label: "Moon Trek", href: "https://trek.nasa.gov/moon/" },
            { label: "LROC", href: "https://www.lroc.asu.edu/" },
        ],
    },
    heights: {
        short: "LOLA",
        href: "https://science.nasa.gov/mission/lro/",
        full: "Relief: Lunar Orbiter Laser Altimeter (LOLA), NASA Goddard Space Flight Center. Heights are smoothed for this atlas.",
        links: [
            {
                label: "Lunar Reconnaissance Orbiter",
                href: "https://science.nasa.gov/mission/lro/",
            },
        ],
    },
    names: {
        short: "IAU/USGS names",
        href: "https://planetarynames.wr.usgs.gov/",
        full: "Names: Gazetteer of Planetary Nomenclature, International Astronomical Union and USGS Astrogeology Science Center. Lettering from OpenFreeMap.",
        links: [
            {
                label: "Gazetteer",
                href: "https://planetarynames.wr.usgs.gov/",
            },
            { label: "OpenFreeMap", href: "https://openfreemap.org/" },
        ],
    },
} as const satisfies Record<string, Credit>;
