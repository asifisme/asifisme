/**
 * Every outside service the Living Atlas talks to: addresses, zoom ranges and
 * credits. All are free, need no key and carry no uptime guarantee, so each one
 * can fail on its own. Swap a provider here and nowhere else.
 *
 * Checked 2026-12-26: every host answered with CORS headers.
 */

export interface CreditLink {
    label: string;
    href: string;
}

export interface AtlasSource {
    /** Tile template, or a TileJSON address for `openfreemap`. */
    url: string;
    minzoom: number;
    maxzoom: number;
    tileSize: number;
    credit: {
        /** Short form, always on screen. */
        short: string;
        href: string;
        /** Full wording for the credits panel. */
        full: string;
        links: readonly CreditLink[];
    };
}

const NASA_CREDIT = {
    short: "NASA GIBS",
    href: "https://nasa-gibs.github.io/gibs-api-docs/",
    links: [
        {
            label: "About GIBS",
            href: "https://nasa-gibs.github.io/gibs-api-docs/",
        },
    ],
} as const;

export const ATLAS_SOURCES = {
    orbit: {
        url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg",
        minzoom: 0,
        maxzoom: 8,
        tileSize: 256,
        credit: {
            ...NASA_CREDIT,
            full: "Orbit imagery: Blue Marble with shaded relief and bathymetry. We acknowledge the use of imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Science Data and Information System (ESDIS).",
        },
    },
    /**
     * The 2016 mosaic is CC BY 4.0, as stated in the service's own WMTS
     * capabilities. Do not switch to 2018 or later: those layers are
     * non-commercial, and this site promotes a business.
     */
    region: {
        url: "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg",
        minzoom: 6,
        maxzoom: 13,
        tileSize: 256,
        credit: {
            short: "EOxCloudless (Copernicus Sentinel data 2016)",
            href: "https://cloudless.eox.at/",
            full: "Regional imagery: EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016), released under Creative Commons Attribution 4.0 International. Colours are graded for this atlas.",
            links: [
                { label: "EOxCloudless", href: "https://cloudless.eox.at/" },
                { label: "EOX IT Services", href: "https://eox.at/" },
                {
                    label: "CC BY 4.0",
                    href: "https://creativecommons.org/licenses/by/4.0/",
                },
            ],
        },
    },
    night: {
        url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png",
        minzoom: 0,
        maxzoom: 8,
        tileSize: 256,
        credit: {
            ...NASA_CREDIT,
            full: "Night lights: VIIRS Black Marble, also from NASA GIBS. This is a composite from 2016, not a live view.",
        },
    },
    terrain: {
        url: "https://tiles.mapterhorn.com/{z}/{x}/{y}.webp",
        minzoom: 0,
        // Deeper tiles are missing in many regions, Dhaka included.
        maxzoom: 12,
        tileSize: 512,
        credit: {
            short: "Mapterhorn",
            href: "https://mapterhorn.com/attribution",
            full: "Terrain height: © Mapterhorn, built from many open elevation datasets.",
            links: [
                {
                    label: "Terrain sources",
                    href: "https://mapterhorn.com/attribution",
                },
            ],
        },
    },
    map: {
        url: "https://tiles.openfreemap.org/planet",
        minzoom: 0,
        maxzoom: 14,
        tileSize: 512,
        credit: {
            short: "OpenMapTiles",
            href: "https://www.openmaptiles.org/",
            full: "Roads, cities, rivers, peaks, buildings and borders: OpenFreeMap © OpenMapTiles. Data from OpenStreetMap contributors, available under the Open Database License. Positions of Habaspur and Makapur: GeoNames, CC BY 4.0.",
            links: [
                { label: "OpenFreeMap", href: "https://openfreemap.org/" },
                {
                    label: "OpenMapTiles",
                    href: "https://www.openmaptiles.org/",
                },
                {
                    label: "OpenStreetMap copyright",
                    href: "https://www.openstreetmap.org/copyright",
                },
                { label: "GeoNames", href: "https://www.geonames.org/" },
            ],
        },
    },
} as const satisfies Record<string, AtlasSource>;

export type AtlasSourceId = keyof typeof ATLAS_SOURCES;

export const GLYPHS_URL =
    "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

export const OSM_CREDIT: CreditLink = {
    label: "© OpenStreetMap contributors",
    href: "https://www.openstreetmap.org/copyright",
};

export const PRIVACY_NOTE =
    "Opening the atlas asks these services for map tiles, so they see your IP address, as with any map. Nothing else is sent: no cookies, no location request.";
