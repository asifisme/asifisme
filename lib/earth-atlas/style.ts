import type {
    ExpressionSpecification,
    GeoJSONSourceSpecification,
    LayerSpecification,
    SkySpecification,
    StyleSpecification,
} from "maplibre-gl";
import { OWN_GROUPS, TRAVEL_GROUPS } from "@/lib/earth-atlas/places";
import { ATLAS_SOURCES, GLYPHS_URL } from "@/lib/earth-atlas/sources";

/** `heights` exists only on the Moon, `atlas` and `night` only on Earth. */
export type AtlasView = "satellite" | "atlas" | "night" | "heights";

/** Site palette, extended only with the map's own land, water and moss. */
const INK = {
    space: "#010102",
    land: "#1a1713",
    urban: "#221e19",
    moss: "#1f2619",
    wood: "#1b2117",
    farmland: "#1d1b14",
    ice: "#3a3a3a",
    sand: "#2b251b",
    water: "#0c1326",
    river: "#22345a",
    border: "#c4a978",
    roadHigh: "#d1ba92",
    roadMain: "#a18c69",
    roadLocal: "#5f5444",
    lamp: "#e2a95a",
    casing: "#0e0d0b",
    building: "#38322a",
    label: "#d1ba92",
    labelSoft: "#bdb6a7",
    labelMeta: "#a39b8d",
    labelWater: "#8fa3c4",
} as const;

type Paint = [layer: string, property: string, value: unknown];

const zoomRamp = (...stops: number[]): ExpressionSpecification =>
    ["interpolate", ["linear"], ["zoom"], ...stops] as ExpressionSpecification;

export const DRAPE_LAYER = "drape";

/** Layers whose tiles are only worth fetching in certain views. */
export const IMAGERY_LAYERS = [
    "underpaint",
    "orbit",
    "region",
    "night",
] as const;

export function isImageryVisible(
    layer: (typeof IMAGERY_LAYERS)[number],
    view: AtlasView
): boolean {
    if (view === "atlas") return false;
    return layer === "night" ? view === "night" : true;
}

/** Everything that differs between Satellite, Atlas and Night. */
export function viewPaint(view: AtlasView): Paint[] {
    const night = view === "night";
    const drawn = view === "atlas";
    const imagery = (max: number, ...stops: number[]) =>
        drawn
            ? 0
            : zoomRamp(...stops.map((s, i) => (i % 2 === 1 ? s * max : s)));
    return [
        // Imagery dissolves between z12 and z13.6: a photograph becoming an engraving
        ["underpaint", "raster-opacity", imagery(1, 12.1, 1, 13.6, 0)],
        ["underpaint", "raster-brightness-max", night ? 0.3 : 0.76],
        ["underpaint", "raster-saturation", night ? -0.55 : -0.12],
        ["orbit", "raster-opacity", imagery(1, 7.6, 1, 8.8, 0)],
        ["orbit", "raster-brightness-max", night ? 0.3 : 0.86],
        ["orbit", "raster-saturation", night ? -0.55 : -0.12],
        ["orbit", "raster-contrast", night ? 0 : 0.08],
        [
            "region",
            "raster-opacity",
            imagery(1, 5.8, 0, 7, 1, 12.1, 1, 13.6, 0),
        ],
        ["region", "raster-brightness-max", night ? 0.3 : 0.73],
        ["region", "raster-saturation", night ? -0.5 : 0.05],
        ["region", "raster-contrast", night ? 0.05 : 0.15],
        [
            "hillshade-relief",
            "hillshade-exaggeration",
            drawn
                ? zoomRamp(2, 0.2, 5, 0.5, 12, 0.42, 15, 0.25)
                : zoomRamp(6, 0, 8, 0.2, 12, 0.22, 14, 0.3),
        ],
        [
            "waterway",
            "line-color",
            drawn ? "#1d2f58" : night ? "#1f3056" : "#3f6290",
        ],
        [
            "waterway",
            "line-opacity",
            drawn
                ? 0.95
                : zoomRamp(3, 0, 4.2, 0.55, 8, 0.45, 12, 0.35, 13.6, 0.95),
        ],
        [
            "road-glow",
            "line-opacity",
            night ? zoomRamp(6, 0, 8, 0.32, 14, 0.4, 17, 0.3) : 0,
        ],
        ["road-high", "line-color", night ? INK.lamp : INK.roadHigh],
        ["road-main", "line-color", night ? "#b98a4c" : INK.roadMain],
        ["road-local", "line-color", night ? "#7a5c36" : INK.roadLocal],
        [
            "building-3d",
            "fill-extrusion-color",
            night ? "#2c251d" : INK.building,
        ],
    ];
}

/** English first; the local name only when it is written differently. */
const NAME_EN: ExpressionSpecification = [
    "coalesce",
    ["get", "name:en"],
    ["get", "name_en"],
    ["get", "name:latin"],
    ["get", "name"],
];
const NAME_LOCAL: ExpressionSpecification = ["get", "name:nonlatin"];
const NAME_BOTH: ExpressionSpecification = [
    "case",
    [
        "all",
        ["has", "name:nonlatin"],
        ["!=", NAME_LOCAL, NAME_EN],
        ["is-supported-script", ["to-string", NAME_LOCAL]],
    ],
    ["format", NAME_EN, {}, "\n", {}, NAME_LOCAL, { "font-scale": 0.86 }],
    ["format", NAME_EN, {}],
];

const REGULAR = ["Noto Sans Regular"];
const ITALIC = ["Noto Sans Italic"];

const isClass = (...names: string[]): ExpressionSpecification => [
    "match",
    ["get", "class"],
    names,
    true,
    false,
];
const NOT_TUNNEL: ExpressionSpecification = [
    "!=",
    ["get", "brunnel"],
    "tunnel",
];
const IS_LINE: ExpressionSpecification = [
    "match",
    ["geometry-type"],
    ["LineString", "MultiLineString"],
    true,
    false,
];

const HIGH = isClass("motorway", "trunk");
const MAIN = isClass("primary", "secondary", "tertiary");
const LOCAL = isClass("minor", "service", "busway");

const roadWidth = (...stops: number[]): ExpressionSpecification =>
    [
        "interpolate",
        ["exponential", 1.5],
        ["zoom"],
        ...stops,
    ] as ExpressionSpecification;
const WIDTH_HIGH = roadWidth(5, 0.5, 8, 1, 12, 2.2, 14, 4.4, 17, 16);
const WIDTH_MAIN = roadWidth(8, 0.4, 12, 1.3, 14, 3, 17, 14);
const WIDTH_LOCAL = roadWidth(12, 0.3, 14, 1.1, 17, 8);

const halo = (width = 1.4) => ({
    "text-halo-color": "rgba(1, 1, 2, 0.86)",
    "text-halo-width": width,
    "text-halo-blur": 0.6,
});

const road = (
    id: string,
    filter: ExpressionSpecification,
    minzoom: number,
    width: ExpressionSpecification,
    color: string,
    opacity: ExpressionSpecification
): LayerSpecification => ({
    id,
    type: "line",
    source: "map",
    "source-layer": "transportation",
    minzoom,
    filter: ["all", IS_LINE, NOT_TUNNEL, filter],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
        "line-color": color,
        "line-width": width,
        "line-opacity": opacity,
    },
});

const settlement = (
    id: string,
    classes: string[],
    minzoom: number,
    maxzoom: number,
    size: ExpressionSpecification,
    extra: { rank?: ExpressionSpecification; color?: string; upper?: boolean }
): LayerSpecification => ({
    id,
    type: "symbol",
    source: "map",
    "source-layer": "place",
    minzoom,
    maxzoom,
    filter: [
        "all",
        isClass(...classes),
        ...(extra.rank
            ? [
                  [
                      "<=",
                      ["coalesce", ["get", "rank"], 99],
                      extra.rank,
                  ] as ExpressionSpecification,
              ]
            : []),
    ],
    layout: {
        "text-field": NAME_BOTH,
        "text-font": REGULAR,
        "text-size": size,
        "text-max-width": 8,
        "text-line-height": 1.25,
        "text-letter-spacing": extra.upper ? 0.14 : 0.03,
        "text-transform": extra.upper ? "uppercase" : "none",
        "text-padding": 6,
        "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
    },
    paint: {
        "text-color": extra.color ?? INK.label,
        "text-opacity": zoomRamp(minzoom, 0, minzoom + 0.8, 1),
        ...halo(),
    },
});

/** The map already letters these itself; a light is enough. */
const LETTERED = new Set([
    "sylhet",
    "chattogram",
    "coxs-bazar",
    "satkhira",
    "pabna",
]);

/** Asif's own places and travels, marked on the map itself. */
const OWN_PLACES: Exclude<GeoJSONSourceSpecification["data"], string> = {
    type: "FeatureCollection",
    features: [
        { kind: "personal", groups: OWN_GROUPS },
        { kind: "travel", groups: TRAVEL_GROUPS },
    ].flatMap(({ kind, groups }) =>
        groups
            .flatMap((group) => group.places)
            .map((place) => ({
                type: "Feature" as const,
                geometry: {
                    type: "Point" as const,
                    coordinates: [place.lon, place.lat],
                },
                properties: {
                    id: place.id,
                    kind,
                    name: LETTERED.has(place.id) ? "" : place.name,
                },
            }))
    ),
};
/** Gold for a life, river blue for travels. */
const ownColor = (
    personal: string,
    travel: string
): ExpressionSpecification => [
    "match",
    ["get", "kind"],
    "travel",
    travel,
    personal,
];

/** Labels a visitor can click to fly there, with the zoom to arrive at. */
export const CLICKABLE_LABELS: Readonly<Record<string, number>> = {
    "label-country": 5.4,
    "label-city": 12.4,
    "label-town": 13,
    "label-village": 14,
    "label-suburb": 14.6,
    "label-peak": 12,
    "own-light": 14,
    "own-place": 14,
};
/** Labels used to name what the camera is looking at. */
export const PLACE_LABELS = [
    "own-place",
    "label-city",
    "label-town",
    "label-village",
    "label-peak",
] as const;

const SKY: SkySpecification = {
    "sky-color": "#02040a",
    "horizon-color": "#24344d",
    "fog-color": "#10151d",
    "sky-horizon-blend": 0.75,
    "horizon-fog-blend": 0.7,
    "fog-ground-blend": 0.82,
    "atmosphere-blend": zoomRamp(0, 0.85, 4, 0.8, 7, 0),
};

const LAYERS: LayerSpecification[] = [
    // ---- The drawn map, lying under the imagery until it dissolves ----
    {
        id: "land",
        type: "background",
        paint: { "background-color": INK.land },
    },
    {
        // Draws nothing; see AtlasEngine.redrawDrape
        id: DRAPE_LAYER,
        type: "background",
        paint: { "background-color": INK.land, "background-opacity": 0 },
    },
    {
        id: "landcover",
        type: "fill",
        source: "map",
        "source-layer": "landcover",
        paint: {
            "fill-color": [
                "match",
                ["get", "class"],
                "wood",
                INK.wood,
                "grass",
                INK.moss,
                "wetland",
                "#17211f",
                "farmland",
                INK.farmland,
                "ice",
                INK.ice,
                "sand",
                INK.sand,
                INK.land,
            ],
            "fill-opacity": 0.85,
            "fill-antialias": false,
        },
    },
    {
        id: "urban",
        type: "fill",
        source: "map",
        "source-layer": "landuse",
        filter: isClass(
            "residential",
            "commercial",
            "industrial",
            "retail",
            "suburb",
            "neighbourhood"
        ),
        paint: { "fill-color": INK.urban, "fill-opacity": 0.8 },
    },
    {
        id: "park",
        type: "fill",
        source: "map",
        "source-layer": "park",
        paint: { "fill-color": INK.moss, "fill-opacity": 0.6 },
    },
    {
        id: "water",
        type: "fill",
        source: "map",
        "source-layer": "water",
        filter: ["!=", ["get", "brunnel"], "tunnel"],
        paint: { "fill-color": INK.water },
    },
    // ---- Photographs ----
    {
        // Coarse and nearly free: keeps the ground from ever looking bare
        // while a flight outruns its sharper tiles
        id: "underpaint",
        type: "raster",
        source: "underpaint",
        maxzoom: 13.6,
        paint: {
            "raster-fade-duration": 200,
            "raster-hue-rotate": 4,
            "raster-opacity-transition": { duration: 900 },
            "raster-brightness-max-transition": { duration: 900 },
            "raster-saturation-transition": { duration: 900 },
        },
    },
    {
        id: "orbit",
        type: "raster",
        source: "orbit",
        maxzoom: 8.8,
        paint: {
            "raster-fade-duration": 500,
            "raster-hue-rotate": 4,
            "raster-opacity-transition": { duration: 900 },
            "raster-brightness-max-transition": { duration: 900 },
            "raster-saturation-transition": { duration: 900 },
        },
    },
    {
        id: "region",
        type: "raster",
        source: "region",
        minzoom: 5.8,
        maxzoom: 13.6,
        paint: {
            "raster-fade-duration": 500,
            "raster-hue-rotate": -9,
            "raster-opacity-transition": { duration: 900 },
            "raster-brightness-max-transition": { duration: 900 },
            "raster-saturation-transition": { duration: 900 },
        },
    },
    {
        id: "hillshade-relief",
        type: "hillshade",
        source: "relief",
        minzoom: 2,
        paint: {
            "hillshade-shadow-color": "#020203",
            "hillshade-highlight-color": "rgba(209, 186, 146, 0.5)",
            "hillshade-accent-color": "#0e0d0b",
            "hillshade-illumination-direction": 320,
        },
    },
    // ---- Lines ----
    {
        id: "waterway",
        type: "line",
        source: "map",
        "source-layer": "waterway",
        minzoom: 3,
        filter: ["!=", ["get", "brunnel"], "tunnel"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
            "line-width": [
                "interpolate",
                ["exponential", 1.4],
                ["zoom"],
                3,
                0.5,
                8,
                1,
                14,
                2.2,
                17,
                6,
            ],
        },
    },
    {
        id: "border-region",
        type: "line",
        source: "map",
        "source-layer": "boundary",
        minzoom: 5,
        filter: [
            "all",
            ["==", ["get", "admin_level"], 4],
            ["!=", ["get", "maritime"], 1],
        ],
        paint: {
            "line-color": INK.border,
            "line-width": 0.6,
            "line-dasharray": [3, 3],
            "line-opacity": zoomRamp(5, 0, 6.5, 0.26, 12, 0.2),
        },
    },
    {
        id: "border-country",
        type: "line",
        source: "map",
        "source-layer": "boundary",
        minzoom: 2,
        filter: [
            "all",
            ["==", ["get", "admin_level"], 2],
            ["!=", ["get", "maritime"], 1],
            ["!=", ["get", "disputed"], 1],
        ],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
            "line-color": INK.border,
            "line-width": zoomRamp(3, 0.6, 8, 1.1, 14, 2),
            "line-opacity": zoomRamp(2.4, 0, 3.6, 0.5, 10, 0.45),
        },
    },
    {
        id: "border-disputed",
        type: "line",
        source: "map",
        "source-layer": "boundary",
        minzoom: 2,
        filter: [
            "all",
            ["<=", ["coalesce", ["get", "admin_level"], 9], 2],
            ["!=", ["get", "maritime"], 1],
            ["==", ["get", "disputed"], 1],
        ],
        paint: {
            "line-color": INK.border,
            "line-width": zoomRamp(3, 0.6, 8, 1.1, 14, 2),
            "line-dasharray": [2, 3],
            "line-opacity": zoomRamp(2.4, 0, 3.6, 0.45, 10, 0.4),
        },
    },
    {
        id: "runway",
        type: "line",
        source: "map",
        "source-layer": "aeroway",
        minzoom: 10.5,
        filter: ["all", IS_LINE, isClass("runway", "taxiway")],
        paint: {
            "line-color": "#4a4236",
            "line-width": [
                "interpolate",
                ["exponential", 1.6],
                ["zoom"],
                11,
                ["match", ["get", "class"], "runway", 2, 0.4],
                17,
                ["match", ["get", "class"], "runway", 44, 10],
            ],
            "line-opacity": zoomRamp(10.5, 0, 11.5, 0.7),
        },
    },
    {
        id: "road-glow",
        type: "line",
        source: "map",
        "source-layer": "transportation",
        minzoom: 6,
        filter: ["all", IS_LINE, NOT_TUNNEL, ["any", HIGH, MAIN]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
            "line-color": INK.lamp,
            "line-width": roadWidth(6, 3, 10, 5, 14, 14, 17, 40),
            "line-blur": roadWidth(6, 3, 10, 5, 14, 14, 17, 38),
            "line-opacity-transition": { duration: 900 },
        },
    },
    {
        id: "road-tunnel",
        type: "line",
        source: "map",
        "source-layer": "transportation",
        minzoom: 12,
        filter: [
            "all",
            IS_LINE,
            ["==", ["get", "brunnel"], "tunnel"],
            ["any", HIGH, MAIN],
        ],
        paint: {
            "line-color": INK.roadMain,
            "line-width": WIDTH_MAIN,
            "line-dasharray": [1.2, 1],
            "line-opacity": zoomRamp(12, 0, 13, 0.32),
        },
    },
    road(
        "path",
        isClass("path", "track"),
        14.2,
        roadWidth(14, 0.5, 17, 1.8),
        INK.roadLocal,
        zoomRamp(14.2, 0, 15.2, 0.7)
    ),
    road(
        "road-local",
        LOCAL,
        11.6,
        WIDTH_LOCAL,
        INK.roadLocal,
        zoomRamp(11.6, 0, 13, 0.9)
    ),
    {
        id: "road-casing",
        type: "line",
        source: "map",
        "source-layer": "transportation",
        minzoom: 11,
        filter: ["all", IS_LINE, NOT_TUNNEL, ["any", HIGH, MAIN]],
        layout: { "line-join": "round" },
        paint: {
            "line-color": INK.casing,
            "line-width": roadWidth(11, 2.6, 14, 7, 17, 24),
            "line-opacity": zoomRamp(11, 0, 13, 0.75),
        },
    },
    road(
        "road-main",
        MAIN,
        7.5,
        WIDTH_MAIN,
        INK.roadMain,
        zoomRamp(7.5, 0, 9.5, 0.72, 13, 1)
    ),
    road(
        "road-high",
        HIGH,
        4.6,
        WIDTH_HIGH,
        INK.roadHigh,
        zoomRamp(4.8, 0, 6.8, 0.62, 13, 1)
    ),
    {
        id: "rail",
        type: "line",
        source: "map",
        "source-layer": "transportation",
        minzoom: 11,
        filter: ["all", IS_LINE, NOT_TUNNEL, isClass("rail", "transit")],
        paint: {
            "line-color": INK.labelMeta,
            "line-width": roadWidth(11, 0.5, 17, 2),
            "line-dasharray": [5, 2],
            "line-opacity": zoomRamp(11, 0, 12.5, 0.5),
        },
    },
    {
        id: "bridge",
        type: "line",
        source: "map",
        "source-layer": "transportation",
        minzoom: 12.5,
        filter: [
            "all",
            IS_LINE,
            ["==", ["get", "brunnel"], "bridge"],
            ["any", HIGH, MAIN, LOCAL],
        ],
        paint: {
            "line-color": "#dec89e",
            "line-width": 0.8,
            "line-gap-width": [
                "interpolate",
                ["exponential", 1.5],
                ["zoom"],
                13,
                ["match", ["get", "class"], ["motorway", "trunk"], 3.4, 1.9],
                17,
                ["match", ["get", "class"], ["motorway", "trunk"], 16, 14],
            ],
            "line-opacity": zoomRamp(12.5, 0, 14, 0.5),
        },
    },
    {
        id: "building-3d",
        type: "fill-extrusion",
        source: "map",
        "source-layer": "building",
        minzoom: 14,
        filter: ["!", ["has", "hide_3d"]],
        paint: {
            "fill-extrusion-height": [
                "interpolate",
                ["linear"],
                ["zoom"],
                14.2,
                0,
                15.4,
                ["coalesce", ["get", "render_height"], 5],
            ],
            "fill-extrusion-base": [
                "interpolate",
                ["linear"],
                ["zoom"],
                14.2,
                0,
                15.4,
                ["coalesce", ["get", "render_min_height"], 0],
            ],
            "fill-extrusion-vertical-gradient": true,
            "fill-extrusion-opacity": zoomRamp(14, 0, 15.2, 0.94),
        },
    },
    // ---- The line drawn between departure and arrival ----
    {
        id: "voyage-line",
        type: "line",
        source: "voyage",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
            "line-color": INK.roadHigh,
            "line-width": 1.4,
            "line-opacity": 0,
            "line-opacity-transition": { duration: 900 },
        },
    },
    // ---- Names ----
    {
        id: "label-water-line",
        type: "symbol",
        source: "map",
        "source-layer": "waterway",
        minzoom: 9,
        filter: ["all", IS_LINE, ["has", "name"]],
        layout: {
            "symbol-placement": "line",
            "symbol-spacing": 420,
            "text-field": NAME_EN,
            "text-font": ITALIC,
            "text-size": zoomRamp(9, 10.5, 15, 13),
            "text-letter-spacing": 0.14,
        },
        paint: {
            "text-color": INK.labelWater,
            "text-opacity": zoomRamp(9, 0, 10, 0.85),
            ...halo(1.2),
        },
    },
    {
        id: "label-lake",
        type: "symbol",
        source: "map",
        "source-layer": "water_name",
        minzoom: 4,
        filter: ["!=", ["get", "class"], "ocean"],
        layout: {
            "text-field": NAME_EN,
            "text-font": ITALIC,
            "text-size": zoomRamp(4, 10, 12, 13),
            "text-letter-spacing": 0.12,
            "text-max-width": 7,
        },
        paint: {
            "text-color": INK.labelWater,
            "text-opacity": zoomRamp(4, 0, 5, 0.85),
            ...halo(1.2),
        },
    },
    {
        id: "label-ocean",
        type: "symbol",
        source: "map",
        "source-layer": "water_name",
        maxzoom: 7,
        filter: ["==", ["get", "class"], "ocean"],
        layout: {
            "text-field": NAME_EN,
            "text-font": ITALIC,
            "text-size": zoomRamp(0, 9.5, 3, 13, 6, 16),
            "text-letter-spacing": 0.28,
            "text-max-width": 7,
        },
        paint: {
            "text-color": INK.labelWater,
            "text-opacity": zoomRamp(0.8, 0, 1.6, 0.55, 5, 0.7, 7, 0),
            ...halo(1),
        },
    },
    {
        id: "label-peak",
        type: "symbol",
        source: "map",
        "source-layer": "mountain_peak",
        minzoom: 7,
        filter: [
            "all",
            isClass("peak", "volcano"),
            ["has", "ele"],
            ["has", "name"],
            [
                "<=",
                ["get", "rank"],
                ["step", ["zoom"], 1, 11.5, 2, 12.5, 4, 13.5, 12],
            ],
        ],
        layout: {
            "text-field": [
                "format",
                "▲\n",
                { "font-scale": 0.62 },
                NAME_EN,
                {},
                "\n",
                {},
                [
                    "concat",
                    ["number-format", ["to-number", ["get", "ele"]], {}],
                    " m",
                ],
                { "font-scale": 0.86 },
            ],
            "text-font": ITALIC,
            "text-size": zoomRamp(7, 11, 12, 14),
            "text-max-width": 9,
            "text-line-height": 1.2,
            "text-padding": 8,
            "symbol-sort-key": ["-", 0, ["to-number", ["get", "ele"], 0]],
        },
        paint: {
            "text-color": "#dec89e",
            "text-opacity": zoomRamp(7, 0, 8, 1),
            ...halo(1.5),
        },
    },
    {
        id: "label-street",
        type: "symbol",
        source: "map",
        "source-layer": "transportation_name",
        minzoom: 13,
        filter: [
            "all",
            IS_LINE,
            ["any", HIGH, MAIN, ["all", LOCAL, [">=", ["zoom"], 15]]],
        ],
        layout: {
            "symbol-placement": "line",
            "symbol-spacing": 360,
            "text-field": NAME_EN,
            "text-font": REGULAR,
            "text-size": zoomRamp(13, 10, 17, 13),
            "text-letter-spacing": 0.04,
        },
        paint: {
            "text-color": INK.labelSoft,
            "text-opacity": zoomRamp(13, 0, 14, 0.95),
            ...halo(),
        },
    },
    settlement(
        "label-suburb",
        ["suburb", "quarter", "neighbourhood"],
        11.6,
        17.1,
        zoomRamp(12, 10.5, 16, 13.5),
        {
            color: INK.labelSoft,
            upper: true,
            rank: ["step", ["zoom"], 12, 13, 20, 14, 99],
        }
    ),
    settlement(
        "label-village",
        ["village", "hamlet"],
        10.6,
        16,
        zoomRamp(10, 10.5, 15, 13.5),
        {
            color: INK.labelSoft,
            rank: ["step", ["zoom"], 9, 12, 14, 13, 99],
        }
    ),
    settlement("label-town", ["town"], 8, 15.5, zoomRamp(8, 10.5, 14, 16), {
        color: INK.labelSoft,
        rank: ["step", ["zoom"], 9, 9, 12, 10, 99],
    }),
    settlement(
        "label-city",
        ["city"],
        4,
        14.5,
        [
            "interpolate",
            ["linear"],
            ["zoom"],
            4,
            [
                "interpolate",
                ["linear"],
                ["coalesce", ["get", "rank"], 10],
                1,
                12.5,
                6,
                10.5,
            ],
            12,
            [
                "interpolate",
                ["linear"],
                ["coalesce", ["get", "rank"], 10],
                1,
                23,
                10,
                15,
            ],
        ],
        { rank: ["step", ["zoom"], 3, 5, 5, 6, 7, 7, 10, 8, 99] }
    ),
    {
        id: "label-state",
        type: "symbol",
        source: "map",
        "source-layer": "place",
        minzoom: 5,
        maxzoom: 8.5,
        filter: [
            "all",
            isClass("state", "province"),
            ["<=", ["get", "rank"], 3],
        ],
        layout: {
            "text-field": NAME_EN,
            "text-font": REGULAR,
            "text-size": 10,
            "text-letter-spacing": 0.2,
            "text-transform": "uppercase",
            "text-max-width": 8,
        },
        paint: {
            "text-color": INK.labelMeta,
            "text-opacity": zoomRamp(5, 0, 6, 0.7, 7.6, 0.7, 8.5, 0),
            ...halo(1.1),
        },
    },
    {
        id: "label-country",
        type: "symbol",
        source: "map",
        "source-layer": "place",
        minzoom: 2.4,
        maxzoom: 7,
        filter: [
            "all",
            ["==", ["get", "class"], "country"],
            ["<=", ["get", "rank"], ["step", ["zoom"], 1, 3, 3, 4, 5, 5, 9]],
        ],
        layout: {
            "text-field": NAME_BOTH,
            "text-font": REGULAR,
            "text-size": [
                "interpolate",
                ["linear"],
                ["zoom"],
                3,
                ["match", ["get", "rank"], 1, 13.5, 2, 12, 10.5],
                6,
                ["match", ["get", "rank"], 1, 20, 2, 17, 14],
            ],
            "text-letter-spacing": 0.1,
            "text-max-width": 7,
            "symbol-sort-key": ["get", "rank"],
        },
        paint: {
            "text-color": INK.label,
            "text-opacity": zoomRamp(2.4, 0, 3.2, 0.95, 6, 0.9, 7, 0),
            ...halo(),
        },
    },
    {
        id: "label-continent",
        type: "symbol",
        source: "map",
        "source-layer": "place",
        maxzoom: 3.4,
        filter: [
            "all",
            ["==", ["get", "class"], "continent"],
            // OpenStreetMap also names landmasses; one name per place is enough
            [
                "match",
                ["coalesce", ["get", "name:en"], ["get", "name"]],
                ["Eurasia", "Afro-Eurasia", "Americas", "America"],
                false,
                true,
            ],
        ],
        layout: {
            "text-field": NAME_EN,
            "text-font": REGULAR,
            "text-size": zoomRamp(0, 9.5, 3, 14),
            "text-letter-spacing": 0.3,
            "text-transform": "uppercase",
            "text-max-width": 8,
        },
        paint: {
            "text-color": INK.label,
            "text-opacity": zoomRamp(0.8, 0, 1.6, 0.5, 2.6, 0.5, 3.3, 0),
            ...halo(1),
        },
    },
    {
        id: "own-light",
        type: "circle",
        source: "own",
        minzoom: 5,
        paint: {
            "circle-radius": zoomRamp(5, 1.8, 12, 4),
            "circle-color": ownColor("#f0d9a6", "#a9cbe6"),
            "circle-blur": 0.2,
            "circle-stroke-color": ownColor(
                "rgba(240, 217, 166, 0.3)",
                "rgba(169, 203, 230, 0.3)"
            ),
            "circle-stroke-width": zoomRamp(5, 2, 12, 6),
            "circle-opacity": zoomRamp(5, 0, 6, 1),
            "circle-stroke-opacity": zoomRamp(5, 0, 6, 1),
        },
    },
    {
        id: "own-place",
        type: "symbol",
        source: "own",
        minzoom: 8.5,
        layout: {
            "text-field": ["get", "name"],
            "text-font": REGULAR,
            "text-size": zoomRamp(8.5, 11.5, 15, 14.5),
            "text-max-width": 11,
            // The school shares its village's point: one above, one below
            "text-variable-anchor": ["top", "bottom", "left", "right"],
            "text-radial-offset": 0.9,
        },
        paint: {
            "text-color": ownColor("#f0d9a6", "#bcd6ea"),
            "text-opacity": zoomRamp(8.5, 0, 9.2, 1),
            ...halo(1.5),
        },
    },
];

/** Added to the map only once a visitor switches Night on. */
export const NIGHT_LAYER: LayerSpecification = {
    id: "night",
    type: "raster",
    source: "night",
    maxzoom: 9.4,
    paint: {
        "raster-fade-duration": 500,
        "raster-opacity": zoomRamp(0, 1, 7.2, 1, 9.4, 0),
        "raster-opacity-transition": { duration: 900 },
        "raster-brightness-max": 0.95,
        "raster-contrast": 0.12,
        "raster-saturation": -0.05,
    },
};

export function rasterSource(id: "orbit" | "region" | "night") {
    const { url, minzoom, maxzoom, tileSize } = ATLAS_SOURCES[id];
    return {
        type: "raster" as const,
        tiles: [url],
        minzoom,
        maxzoom,
        tileSize,
    };
}

export function buildAtlasStyle(view: AtlasView): StyleSpecification {
    const dem = {
        type: "raster-dem" as const,
        tiles: [ATLAS_SOURCES.terrain.url],
        encoding: "terrarium" as const,
        tileSize: ATLAS_SOURCES.terrain.tileSize,
        maxzoom: ATLAS_SOURCES.terrain.maxzoom,
    };
    const paint = viewPaint(view);
    return {
        version: 8,
        projection: { type: "globe" },
        glyphs: GLYPHS_URL,
        sky: SKY,
        light: {
            anchor: "viewport",
            // Low sun from the upper right, as on the drawn Earth
            position: [1.3, 135, 33],
            color: "#ecd9b4",
            intensity: 0.42,
        },
        transition: { duration: 600, delay: 0 },
        sources: {
            underpaint: { ...rasterSource("orbit"), maxzoom: 3 },
            orbit: rasterSource("orbit"),
            region: rasterSource("region"),
            // Relief shading and 3D terrain sample heights differently, so
            // MapLibre asks for one source each. Tiles are shared by the cache.
            relief: dem,
            terrain: dem,
            map: { type: "vector", url: ATLAS_SOURCES.map.url },
            own: { type: "geojson", data: OWN_PLACES },
            voyage: {
                type: "geojson",
                data: { type: "FeatureCollection", features: [] },
            },
        },
        layers: LAYERS.map((layer) => {
            const own = Object.fromEntries(
                paint
                    .filter(([id]) => id === layer.id)
                    .map(([, property, value]) => [property, value])
            );
            const hidden =
                IMAGERY_LAYERS.some((id) => id === layer.id) &&
                view === "atlas";
            return {
                ...layer,
                paint: { ...layer.paint, ...own },
                ...(hidden ? { layout: { visibility: "none" } } : {}),
            } as LayerSpecification;
        }),
    };
}
