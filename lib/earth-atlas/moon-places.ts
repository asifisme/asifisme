import type { AtlasPlace, AtlasPlaceGroup } from "@/lib/earth-atlas/places";

/**
 * Coordinates from the IAU / USGS gazetteer and, like the facts, checked
 * against Wikipedia on 2026-12-26. Apollo coordinates are where each lander
 * stands in the photographs drawn here, up to 110 m from the surveyed values
 * because the mosaics themselves are that far off.
 */
export const MOON_PLACE_GROUPS: readonly AtlasPlaceGroup[] = [
    {
        title: "Where people walked",
        places: [
            {
                id: "apollo-11",
                name: "Apollo 11",
                region: "Sea of Tranquillity",
                sentence:
                    "Tranquility Base, where people first stood on the Moon in July 1969.",
                lat: 0.6745,
                lon: 23.4732,
                camera: { zoom: 15.8, pitch: 30, bearing: 0 },
            },
            {
                id: "apollo-12",
                name: "Apollo 12",
                region: "Ocean of Storms",
                sentence:
                    "Conrad and Bean landed within walking distance of the older Surveyor 3 probe.",
                lat: -3.0093,
                lon: -23.4211,
                camera: { zoom: 15.6, pitch: 30, bearing: 0 },
            },
            {
                id: "apollo-14",
                name: "Apollo 14",
                region: "Fra Mauro",
                sentence:
                    "The first landing in the lunar highlands, in February 1971.",
                lat: -3.6462,
                lon: -17.4715,
                camera: { zoom: 15.4, pitch: 34, bearing: 60 },
            },
            {
                id: "apollo-15",
                name: "Apollo 15",
                region: "Hadley Rille",
                sentence:
                    "The first drive on the Moon, beside a winding channel at the foot of the Apennines.",
                lat: 26.1327,
                lon: 3.6334,
                camera: { zoom: 10.8, pitch: 62, bearing: 165 },
            },
            {
                id: "apollo-16",
                name: "Apollo 16",
                region: "Descartes Highlands",
                sentence:
                    "The fifth landing, in April 1972, with a rover and an extended stay.",
                lat: -8.9716,
                lon: 15.5013,
                camera: { zoom: 15.2, pitch: 34, bearing: 0 },
            },
            {
                id: "apollo-17",
                name: "Apollo 17",
                region: "Taurus-Littrow",
                sentence:
                    "The most recent place people walked on the Moon, in December 1972.",
                lat: 20.1896,
                lon: 30.7727,
                camera: { zoom: 10.5, pitch: 62, bearing: 250 },
            },
        ],
    },
    {
        title: "Robots",
        places: [
            {
                id: "luna-9",
                name: "Luna 9",
                region: "Ocean of Storms",
                sentence:
                    "The first soft landing on the Moon, and the first pictures from its surface, in 1966.",
                lat: 7.03,
                lon: -64.33,
                camera: { zoom: 8.4, pitch: 40, bearing: 0 },
            },
            {
                id: "chandrayaan-3",
                name: "Chandrayaan-3",
                region: "Statio Shiv Shakti",
                sentence:
                    "India's lander Vikram and rover Pragyan touched down here in August 2023.",
                lat: -69.373,
                lon: 32.319,
                camera: { zoom: 8, pitch: 46, bearing: 0 },
            },
            {
                id: "change-3",
                name: "Chang'e 3",
                region: "Guang Han Gong",
                sentence:
                    "The landing place of China's first lunar rover, in December 2013.",
                lat: 44.1184,
                lon: -19.5123,
                camera: { zoom: 8.6, pitch: 44, bearing: 0 },
            },
            {
                id: "change-4",
                name: "Chang'e 4",
                region: "Von Kármán, far side",
                sentence:
                    "The first spacecraft to land softly on the far side, on 3 January 2019.",
                lat: -45.45,
                lon: 177.6,
                camera: { zoom: 8, pitch: 46, bearing: 0 },
            },
            {
                id: "change-5",
                name: "Chang'e 5",
                region: "Near Mons Rümker",
                sentence:
                    "China's first lunar samples were gathered here in December 2020.",
                lat: 43.06,
                lon: -51.92,
                camera: { zoom: 8, pitch: 48, bearing: 220 },
            },
            {
                id: "change-6",
                name: "Chang'e 6",
                region: "Apollo basin, far side",
                sentence:
                    "The first samples ever brought home from the far side came from here.",
                lat: -41.63,
                lon: -153.98,
                camera: { zoom: 7.6, pitch: 46, bearing: 0 },
            },
            {
                id: "slim",
                name: "SLIM",
                region: "Near Theophilus",
                sentence:
                    "Japan's precision lander, nicknamed the Moon Sniper, came down here in January 2024.",
                lat: -13.316,
                lon: 25.251,
                camera: { zoom: 8.8, pitch: 46, bearing: 330 },
            },
            {
                id: "blue-ghost",
                name: "Blue Ghost",
                region: "Mare Crisium",
                sentence:
                    "The first fully successful commercial landing, on 2 March 2025.",
                lat: 18.56,
                lon: 61.81,
                camera: { zoom: 8, pitch: 46, bearing: 0 },
            },
        ],
    },
    {
        title: "Craters",
        folded: true,
        places: [
            {
                id: "tycho",
                name: "Tycho",
                region: "Southern highlands",
                sentence:
                    "One of the brightest craters, 85 kilometres wide and about 108 million years old.",
                lat: -43.31,
                lon: -11.36,
                camera: { zoom: 7.4, pitch: 58, bearing: 20 },
            },
            {
                id: "copernicus",
                name: "Copernicus",
                region: "Oceanus Procellarum",
                sentence:
                    "Terraced walls and central peaks, in a crater 96 kilometres across.",
                lat: 9.62,
                lon: -20.08,
                camera: { zoom: 7.2, pitch: 58, bearing: -20 },
            },
            {
                id: "kepler",
                name: "Kepler",
                region: "Oceanus Procellarum",
                sentence:
                    "A young crater at the centre of a great system of bright rays.",
                lat: 8.12,
                lon: -38.01,
                camera: { zoom: 8.2, pitch: 52, bearing: 20 },
            },
            {
                id: "aristarchus",
                name: "Aristarchus",
                region: "Oceanus Procellarum",
                sentence:
                    "The brightest large formation on the Moon, visible to the naked eye.",
                lat: 23.73,
                lon: -47.49,
                camera: { zoom: 8, pitch: 56, bearing: -30 },
            },
            {
                id: "plato",
                name: "Plato",
                region: "Montes Alpes",
                sentence:
                    "A dark floor of old lava, 101 kilometres wide, on the shore of Mare Imbrium.",
                lat: 51.62,
                lon: -9.38,
                camera: { zoom: 7, pitch: 54, bearing: 0 },
            },
            {
                id: "clavius",
                name: "Clavius",
                region: "Southern highlands",
                sentence:
                    "The largest crater on the visible near side, 231 kilometres across.",
                lat: -58.62,
                lon: -14.73,
                camera: { zoom: 6, pitch: 48, bearing: 0 },
            },
            {
                id: "theophilus",
                name: "Theophilus",
                region: "Mare Nectaris",
                sentence:
                    "A deep crater that cuts into its older neighbour, Cyrillus.",
                lat: -11.45,
                lon: 26.28,
                camera: { zoom: 7.1, pitch: 58, bearing: 30 },
            },
            {
                id: "gassendi",
                name: "Gassendi",
                region: "Mare Humorum",
                sentence:
                    "A walled plain on the northern edge of Mare Humorum.",
                lat: -17.55,
                lon: -39.96,
                camera: { zoom: 7, pitch: 52, bearing: 0 },
            },
            {
                id: "messier",
                name: "Messier",
                region: "Mare Fecunditatis",
                sentence:
                    "A young crater that is truly oblong, not only by perspective.",
                lat: -1.9,
                lon: 47.65,
                camera: { zoom: 9.4, pitch: 50, bearing: 0 },
            },
        ],
    },
    {
        title: "Seas of lava",
        folded: true,
        places: [
            {
                id: "tranquillitatis",
                name: "Mare Tranquillitatis",
                region: "The Sea of Tranquillity",
                sentence:
                    "A basalt plain 876 kilometres across, and home to Tranquility Base.",
                lat: 8.35,
                lon: 30.83,
                camera: { zoom: 4.3, pitch: 20, bearing: 0 },
            },
            {
                id: "serenitatis",
                name: "Mare Serenitatis",
                region: "The Sea of Serenity",
                sentence:
                    "A lava plain 674 kilometres across, just east of Mare Imbrium.",
                lat: 27.29,
                lon: 18.36,
                camera: { zoom: 4.7, pitch: 24, bearing: 0 },
            },
            {
                id: "imbrium",
                name: "Mare Imbrium",
                region: "The Sea of Showers",
                sentence:
                    "Lava that filled a giant impact basin about 3.9 billion years old.",
                lat: 34.72,
                lon: -14.91,
                camera: { zoom: 4, pitch: 20, bearing: 0 },
            },
            {
                id: "crisium",
                name: "Mare Crisium",
                region: "The Sea of Crises",
                sentence:
                    "A sea of its own, ringed by highlands near the eastern edge of the near side.",
                lat: 16.18,
                lon: 59.1,
                camera: { zoom: 5, pitch: 34, bearing: 0 },
            },
            {
                id: "procellarum",
                name: "Oceanus Procellarum",
                region: "The Ocean of Storms",
                sentence:
                    "The only lunar plain called an ocean, more than 2,500 kilometres long.",
                lat: 18.4,
                lon: -57.4,
                camera: { zoom: 3.3, pitch: 0, bearing: 0 },
            },
            {
                id: "sinus-iridum",
                name: "Sinus Iridum",
                region: "The Bay of Rainbows",
                sentence:
                    "A half-circle of mountains opening onto Mare Imbrium.",
                lat: 45.01,
                lon: -31.67,
                camera: { zoom: 6, pitch: 50, bearing: 0 },
            },
        ],
    },
    {
        title: "Mountains and valleys",
        folded: true,
        places: [
            {
                id: "apenninus",
                name: "Montes Apenninus",
                region: "Edge of Mare Imbrium",
                sentence:
                    "A mountain range about 3.9 billion years old, named after Italy's Apennines.",
                lat: 20,
                lon: -3,
                camera: { zoom: 6, pitch: 60, bearing: 30 },
            },
            {
                id: "vallis-alpes",
                name: "Vallis Alpes",
                region: "The Alpine Valley",
                sentence:
                    "A valley 166 kilometres long, cut straight through the lunar Alps.",
                lat: 49.21,
                lon: 3.63,
                camera: { zoom: 7.4, pitch: 54, bearing: -30 },
            },
            {
                id: "rima-hadley",
                name: "Rima Hadley",
                region: "Hadley Rille",
                sentence:
                    "A winding channel at the foot of Mons Hadley, visited by Apollo 15.",
                lat: 25.95,
                lon: 3.4,
                camera: { zoom: 9.9, pitch: 58, bearing: 30 },
            },
            {
                id: "schroters-valley",
                name: "Schröter's Valley",
                region: "Aristarchus Plateau",
                sentence:
                    "A sinuous valley that crosses the high ground beside Aristarchus.",
                lat: 26.16,
                lon: -51.58,
                camera: { zoom: 7.4, pitch: 50, bearing: 20 },
            },
            {
                id: "rupes-recta",
                name: "Rupes Recta",
                region: "The Straight Wall",
                sentence:
                    "A straight fault about 116 kilometres long, the Moon's best-known cliff.",
                lat: -21.67,
                lon: -7.7,
                camera: { zoom: 8, pitch: 46, bearing: 0 },
            },
            {
                id: "reiner-gamma",
                name: "Reiner Gamma",
                region: "Oceanus Procellarum",
                sentence:
                    "A bright swirl that casts no shadow: a mark on the ground, not a hill.",
                lat: 7.39,
                lon: -58.96,
                camera: { zoom: 8, pitch: 20, bearing: 0 },
            },
            {
                id: "mons-rumker",
                name: "Mons Rümker",
                region: "Oceanus Procellarum",
                sentence:
                    "A volcanic mound 70 kilometres wide that carries 22 lunar domes.",
                lat: 40.8,
                lon: -58.1,
                camera: { zoom: 8, pitch: 56, bearing: 0 },
            },
        ],
    },
    {
        title: "The far side",
        folded: true,
        places: [
            {
                id: "orientale",
                name: "Mare Orientale",
                region: "The western edge",
                sentence:
                    "Rings of mountains around a dark centre, like a target's bullseye.",
                lat: -19.4,
                lon: -92.8,
                camera: { zoom: 4.3, pitch: 20, bearing: 0 },
            },
            {
                id: "tsiolkovskiy",
                name: "Tsiolkovskiy",
                region: "Far side",
                sentence:
                    "A floor of dark lava, rare on this side, named after a pioneer of spaceflight.",
                lat: -20.38,
                lon: 128.97,
                camera: { zoom: 6, pitch: 52, bearing: 0 },
            },
            {
                id: "daedalus",
                name: "Daedalus",
                region: "Far side",
                sentence:
                    "A crater 94 kilometres wide, near the point farthest from the Earth.",
                lat: -5.83,
                lon: 179.4,
                camera: { zoom: 7, pitch: 54, bearing: 0 },
            },
            {
                id: "moscoviense",
                name: "Mare Moscoviense",
                region: "The Sea of Moscow",
                sentence: "One of the very few seas on the far side.",
                lat: 27.28,
                lon: 148.12,
                camera: { zoom: 5.6, pitch: 44, bearing: 0 },
            },
            {
                id: "hertzsprung",
                name: "Hertzsprung",
                region: "Far side",
                sentence:
                    "An enormous basin, larger than several of the near side's seas.",
                lat: 1.37,
                lon: -128.66,
                camera: { zoom: 4.9, pitch: 24, bearing: 0 },
            },
            {
                id: "apollo-basin",
                name: "Apollo",
                region: "Far side",
                sentence:
                    "A basin 524 kilometres wide, named to honour the Apollo missions.",
                lat: -35.69,
                lon: -151.48,
                camera: { zoom: 5, pitch: 30, bearing: 0 },
            },
            {
                id: "schrodinger",
                name: "Schrödinger",
                region: "Near the south pole",
                sentence:
                    "An impact basin 316 kilometres wide with a ring of peaks inside.",
                lat: -74.73,
                lon: 132.93,
                camera: { zoom: 4.6, pitch: 40, bearing: 0 },
            },
        ],
    },
];

/** The first steps, the brightest crater, the last steps, and the far side. */
export const MOON_VOYAGE: readonly AtlasPlace[] = [
    "apollo-11",
    "tycho",
    "apollo-17",
    "tsiolkovskiy",
].map((id) =>
    MOON_PLACE_GROUPS.flatMap((group) => group.places).find(
        (place) => place.id === id
    )!
);

export const LANDING_GROUPS = MOON_PLACE_GROUPS.slice(0, 2);
