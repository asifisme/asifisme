import type {
    ExpressionSpecification,
    GeoJSONSourceSpecification,
    LayerSpecification,
    StyleSpecification,
} from "maplibre-gl";
import { LANDING_GROUPS } from "@/lib/earth-atlas/moon-places";
import { APOLLO_SITES, SURFACE } from "@/lib/earth-atlas/moon-sources";
import { GLYPHS_URL } from "@/lib/earth-atlas/sources";
import { DRAPE_LAYER, type AtlasView } from "@/lib/earth-atlas/style";

/** 10,917 km of equator across 512 px at zoom 0. */
const KM_PER_PIXEL_AT_ZERO = 10_917 / 512;
/** Sharpest zoom away from the Apollo sites. */
export const MOON_OPEN_ZOOM = 11;

export const MOON_LABELS = [
    "moon-landing",
    "moon-sea",
    "moon-peak",
    "moon-crater",
    "moon-small",
] as const;

const ramp = (...stops: number[]): ExpressionSpecification =>
    ["interpolate", ["linear"], ["zoom"], ...stops] as ExpressionSpecification;

const halo = {
    "text-halo-color": "rgba(1, 1, 2, 0.86)",
    "text-halo-width": 1.4,
    "text-halo-blur": 0.6,
};
const kind = (...kinds: string[]): ExpressionSpecification => [
    "match",
    ["get", "kind"],
    kinds,
    true,
    false,
];
/** Pixels a feature must span before its name appears; sixty for the rest. */
const WIDTH: Record<string, number> = { v: 190, m: 120 };
const wideEnough: ExpressionSpecification = ["<=", ["get", "from"], ["zoom"]];

type GeoData = Exclude<GeoJSONSourceSpecification["data"], string>;

export function readMoonNames(table: string): GeoData {
    return {
        type: "FeatureCollection",
        features: table
            .trim()
            .split("\n")
            .map((line) => {
                const [name, type, km, lat, lon] = line.split("|");
                const size = Math.max(0.05, Number(km));
                const zoomFor = (pixels: number) =>
                    Math.log2((pixels * KM_PER_PIXEL_AT_ZERO) / size);
                return {
                    type: "Feature" as const,
                    geometry: {
                        type: "Point" as const,
                        coordinates: [Number(lon), Number(lat)],
                    },
                    properties: {
                        name,
                        kind: type,
                        km: size,
                        from: type === "a" ? 12.5 : zoomFor(WIDTH[type] ?? 60),
                        fly:
                            type === "a"
                                ? Math.min(16, Math.max(13, zoomFor(260)))
                                : Math.min(
                                      MOON_OPEN_ZOOM - 0.5,
                                      Math.max(3.2, zoomFor(360))
                                  ),
                    },
                };
            }),
    };
}

const landings: GeoData = {
    type: "FeatureCollection",
    features: LANDING_GROUPS.flatMap((group) =>
        group.places.map((place) => ({
            type: "Feature" as const,
            geometry: {
                type: "Point" as const,
                coordinates: [place.lon, place.lat],
            },
            properties: { name: place.name, fly: place.camera.zoom },
        }))
    ),
};

const apolloLayers = APOLLO_SITES.map(({ id }): LayerSpecification => ({
    id: `moon-${id}`,
    type: "raster",
    source: id,
    minzoom: 7.6,
    paint: {
        "raster-fade-duration": 400,
        "raster-opacity": ramp(7.6, 0, 9.2, 1),
        "raster-brightness-max": id === "a16" ? 0.72 : 0.96,
    },
}));

const heightsOpacity = (view: AtlasView) => (view === "heights" ? 0.66 : 0);

export const setMoonViewPaint = (view: AtlasView) =>
    ["moon-heights", "color-relief-opacity", heightsOpacity(view)] as const;

const layers = (view: AtlasView): LayerSpecification[] => [
    {
        id: "background",
        type: "background",
        paint: { "background-color": "#1c1b1a" },
    },
    {
        id: DRAPE_LAYER,
        type: "background",
        layout: { visibility: "none" },
        paint: { "background-opacity": 0 },
    },
    {
        id: "underpaint",
        type: "raster",
        source: "underpaint",
        paint: { "raster-fade-duration": 200 },
    },
    {
        id: "lunar",
        type: "raster",
        source: "lunar",
        paint: {
            "raster-fade-duration": 400,
        },
    },
    ...apolloLayers,
    {
        id: "moon-heights",
        type: "color-relief",
        source: "relief",
        layout: { visibility: view === "heights" ? "visible" : "none" },
        paint: {
            "color-relief-opacity": heightsOpacity(view),
            // Deep basins in night blue, plains in stone, summits in sand
            "color-relief-color": [
                "interpolate",
                ["linear"],
                ["elevation"],
                -8000,
                "#0c1326",
                -4500,
                "#22345a",
                -2500,
                "#3f5270",
                -1000,
                "#4a4236",
                1000,
                "#7d6a4b",
                3500,
                "#b99c69",
                6500,
                "#dec89e",
                10000,
                "#f6ead0",
            ],
        },
    },
    {
        id: "voyage-line",
        type: "line",
        source: "voyage",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
            "line-color": "#d1ba92",
            "line-width": 1.4,
            "line-opacity": 0,
            "line-opacity-transition": { duration: 900, delay: 0 },
        },
    },
    {
        id: "moon-light",
        type: "circle",
        source: "landings",
        minzoom: 2,
        paint: {
            "circle-radius": ramp(2, 1.6, 8, 3),
            "circle-color": "#f0d9a6",
            "circle-blur": 0.25,
            "circle-stroke-color": "rgba(240, 217, 166, 0.28)",
            "circle-stroke-width": ramp(2, 2, 8, 5),
            // At the site itself the photograph shows the real thing
            "circle-opacity": ramp(2, 0, 2.6, 1, 13, 1, 14, 0),
            "circle-stroke-opacity": ramp(2, 0, 2.6, 1, 13, 1, 14, 0),
        },
    },
    {
        id: "moon-small",
        type: "symbol",
        source: "names",
        filter: ["all", kind("v", "a"), wideEnough],
        layout: {
            "text-field": ["get", "name"],
            "text-font": ["Noto Sans Italic"],
            "text-size": 11.5,
            "text-max-width": 8,
            "symbol-sort-key": ["-", 0, ["get", "km"]],
        },
        paint: { "text-color": "#bdb6a7", ...halo },
    },
    {
        id: "moon-crater",
        type: "symbol",
        source: "names",
        filter: ["all", kind("c"), wideEnough],
        layout: {
            "text-field": ["get", "name"],
            "text-font": ["Noto Sans Regular"],
            "text-size": [
                "interpolate",
                ["linear"],
                ["get", "km"],
                20,
                11,
                100,
                13,
                400,
                15,
            ],
            "text-max-width": 8,
            // Below the middle, where the central peak stands
            "text-offset": [0, 2.2],
            "symbol-sort-key": ["-", 0, ["get", "km"]],
        },
        paint: { "text-color": "#d1ba92", ...halo },
    },
    {
        id: "moon-peak",
        type: "symbol",
        source: "names",
        filter: ["all", kind("m"), wideEnough],
        layout: {
            "text-field": ["concat", "▲\n", ["get", "name"]],
            "text-font": ["Noto Sans Italic"],
            "text-size": 11.5,
            "text-max-width": 9,
            "symbol-sort-key": ["-", 0, ["get", "km"]],
        },
        paint: { "text-color": "#e2d3b1", ...halo },
    },
    {
        id: "moon-sea",
        type: "symbol",
        source: "names",
        minzoom: 1.4,
        maxzoom: 8,
        filter: ["all", kind("s"), wideEnough],
        layout: {
            "text-field": ["get", "name"],
            "text-font": ["Noto Sans Italic"],
            "text-size": ramp(1.5, 10, 6, 17),
            "text-letter-spacing": 0.14,
            "text-max-width": 7,
            "symbol-sort-key": ["-", 0, ["get", "km"]],
        },
        paint: {
            "text-color": "#b9c4d8",
            "text-opacity": ramp(1.4, 0, 2, 0.9, 7, 0.9, 8, 0),
            ...halo,
        },
    },
    {
        id: "moon-landing",
        type: "symbol",
        source: "landings",
        minzoom: 3,
        layout: {
            "text-field": ["get", "name"],
            "text-font": ["Noto Sans Regular"],
            "text-size": 12.5,
            "text-anchor": "top",
            "text-offset": [
                "interpolate",
                ["linear"],
                ["zoom"],
                13,
                ["literal", [0, 0.7]],
                15,
                ["literal", [0, 3]],
            ],
            "text-max-width": 9,
        },
        paint: {
            "text-color": "#f0d9a6",
            "text-opacity": ramp(3, 0, 3.6, 1),
            ...halo,
        },
    },
];

export function buildMoonStyle(view: AtlasView): StyleSpecification {
    const image = (layer: string, type: "jpg" | "png") => ({
        type: "raster" as const,
        tiles: [`lunar://image/${layer}/${type}/{z}/{x}/{y}`],
        tileSize: 256,
    });
    const heights = {
        type: "raster-dem" as const,
        tiles: ["lunar://height/{z}/{x}/{y}"],
        encoding: "terrarium" as const,
        tileSize: 256,
        minzoom: 1,
        maxzoom: 6,
    };
    const empty: GeoData = {
        type: "FeatureCollection",
        features: [],
    };
    return {
        version: 8,
        projection: { type: "globe" },
        glyphs: GLYPHS_URL,
        // No air: space begins at the ground
        sky: { "atmosphere-blend": 0 },
        transition: { duration: 600, delay: 0 },
        sources: {
            underpaint: { ...image(SURFACE, "jpg"), minzoom: 1, maxzoom: 3 },
            lunar: { ...image(SURFACE, "jpg"), minzoom: 1, maxzoom: 9 },
            ...Object.fromEntries(
                APOLLO_SITES.map(({ id, layer, bounds }) => [
                    id,
                    {
                        ...image(layer, "png"),
                        bounds: [...bounds] as [number, number, number, number],
                        minzoom: 8,
                        maxzoom: 16,
                    },
                ])
            ),
            relief: heights,
            terrain: heights,
            names: { type: "geojson", data: empty },
            landings: { type: "geojson", data: landings },
            voyage: { type: "geojson", data: empty },
        },
        layers: layers(view),
    };
}
