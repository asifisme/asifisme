import { clampCamera, type AtlasCamera } from "@/lib/earth-atlas/view";

export interface AtlasPlace {
    id: string;
    name: string;
    region: string;
    /** One factual sentence. */
    sentence: string;
    /** The subject itself; the camera may look from beside it. */
    lat: number;
    lon: number;
    camera: { zoom: number; pitch: number; bearing: number };
}

export interface AtlasPlaceGroup {
    title: string;
    places: readonly AtlasPlace[];
}

/**
 * Coordinates and facts checked against Wikipedia on 2026-12-26. The first
 * group must agree with `lib/profile-data.ts` and `lib/site-config.ts`.
 */
export const PLACE_GROUPS: readonly AtlasPlaceGroup[] = [
    {
        title: "Asif's world",
        places: [
            {
                // The neighbourhood as a whole, never an address
                id: "dhaka",
                name: "Dhaka",
                region: "Bangladesh",
                sentence:
                    "Home base, and full-stack work at Exoveon Ltd., in a city laced with rivers.",
                lat: 23.86,
                lon: 90.39,
                camera: { zoom: 12.4, pitch: 48, bearing: -14 },
            },
            {
                id: "jashore",
                name: "Jashore",
                region: "Bangladesh",
                sentence:
                    "Jashore University of Science and Technology, where Asif studied Finance and Banking.",
                lat: 23.2333,
                lon: 89.1256,
                camera: { zoom: 11.9, pitch: 50, bearing: 18 },
            },
            {
                id: "mississauga",
                name: "Mississauga",
                region: "Ontario, Canada",
                sentence:
                    "Home of CloudSnow, co-founded by Asif and managed remotely from Bangladesh.",
                lat: 43.59,
                lon: -79.645,
                camera: { zoom: 11.9, pitch: 56, bearing: -42 },
            },
        ],
    },
    {
        title: "Mountains",
        places: [
            {
                id: "everest",
                name: "Mount Everest",
                region: "Nepal and China",
                sentence:
                    "The highest point on Earth above sea level, measured at 8,848.86 metres in 2020.",
                lat: 27.9883,
                lon: 86.9253,
                camera: { zoom: 11.7, pitch: 66, bearing: 22 },
            },
            {
                id: "matterhorn",
                name: "Matterhorn",
                region: "Switzerland and Italy",
                sentence:
                    "A 4,478-metre pyramid whose four faces look roughly to the four points of the compass.",
                lat: 45.9764,
                lon: 7.6586,
                camera: { zoom: 12.3, pitch: 66, bearing: 205 },
            },
            {
                id: "fuji",
                name: "Mount Fuji",
                region: "Japan",
                sentence:
                    "Japan's highest mountain at 3,776 metres, a volcano that last erupted from 1707 to 1708.",
                lat: 35.3608,
                lon: 138.7275,
                camera: { zoom: 11.6, pitch: 64, bearing: -18 },
            },
        ],
    },
    {
        title: "Water",
        places: [
            {
                id: "sundarbans",
                name: "The Sundarbans",
                region: "Bangladesh and India",
                sentence:
                    "The world's largest mangrove forest, threaded by tidal channels of the Ganges Delta.",
                lat: 21.95,
                lon: 89.18,
                camera: { zoom: 8.9, pitch: 38, bearing: 0 },
            },
            {
                id: "coxs-bazar",
                name: "Cox's Bazar",
                region: "Bangladesh",
                sentence:
                    "Asia's longest natural sea beach, about 120 kilometres of unbroken sand.",
                lat: 21.4143,
                lon: 91.9832,
                camera: { zoom: 10.8, pitch: 56, bearing: -28 },
            },
            {
                id: "nile-cairo",
                name: "The Nile at Cairo",
                region: "Egypt",
                sentence:
                    "The river passes through Africa's largest metropolis, just east of the pyramids of Giza.",
                lat: 30.0444,
                lon: 31.2358,
                camera: { zoom: 11.3, pitch: 46, bearing: 0 },
            },
        ],
    },
    {
        title: "Land",
        places: [
            {
                id: "grand-canyon",
                name: "Grand Canyon",
                region: "Arizona, United States",
                sentence:
                    "The Colorado River cut this canyon 446 kilometres long and up to 1,857 metres deep.",
                lat: 36.1,
                lon: -112.11,
                camera: { zoom: 11.7, pitch: 64, bearing: 32 },
            },
            {
                id: "machu-picchu",
                name: "Machu Picchu",
                region: "Peru",
                sentence:
                    "A 15th-century Inca citadel on a ridge 2,430 metres up, above the Urubamba River.",
                lat: -13.1633,
                lon: -72.5456,
                camera: { zoom: 12.6, pitch: 64, bearing: -30 },
            },
        ],
    },
    {
        title: "Cities",
        places: [
            {
                id: "istanbul",
                name: "Istanbul",
                region: "Türkiye",
                sentence:
                    "One city on two continents, with the Bosphorus running between Europe and Asia.",
                lat: 41.045,
                lon: 29.02,
                camera: { zoom: 11.6, pitch: 52, bearing: 16 },
            },
            {
                id: "tokyo",
                name: "Tokyo",
                region: "Japan",
                sentence:
                    "The Imperial Palace at its heart stands on the site of the old Edo Castle.",
                lat: 35.6824,
                lon: 139.7527,
                camera: { zoom: 14.9, pitch: 58, bearing: 24 },
            },
            {
                id: "new-york",
                name: "New York",
                region: "United States",
                sentence:
                    "Five boroughs around one of the world's largest natural harbours.",
                lat: 40.7075,
                lon: -74.0105,
                camera: { zoom: 15, pitch: 62, bearing: 32 },
            },
        ],
    },
    {
        title: "Space",
        places: [
            {
                id: "cape-canaveral",
                name: "Cape Canaveral",
                region: "Florida, United States",
                sentence:
                    "Apollo 11 left for the Moon from Launch Complex 39A, on the shore beside the cape.",
                lat: 28.6083,
                lon: -80.6044,
                camera: { zoom: 11.9, pitch: 54, bearing: -20 },
            },
            {
                id: "baikonur",
                name: "Baikonur",
                region: "Kazakhstan",
                sentence:
                    "The cosmodrome on the Kazakh Steppe where Gagarin's Start still stands.",
                lat: 45.9203,
                lon: 63.3422,
                camera: { zoom: 11.6, pitch: 50, bearing: 24 },
            },
        ],
    },
];

export const PLACES: readonly AtlasPlace[] = PLACE_GROUPS.flatMap(
    (group) => group.places
);

/** Home, university, company, and what lies beyond. */
export const VOYAGE_STOPS: readonly AtlasPlace[] = [
    "dhaka",
    "jashore",
    "mississauga",
    "everest",
].map((id) => PLACES.find((place) => place.id === id)!);

export function placeCamera(place: AtlasPlace, narrow: boolean): AtlasCamera {
    return clampCamera({
        lat: place.lat,
        lon: place.lon,
        // A phone sees a narrower slice, so it stands a little further back
        zoom: place.camera.zoom - (narrow ? 0.7 : 0),
        pitch: place.camera.pitch,
        bearing: place.camera.bearing,
    });
}

export function nextPlace(place: AtlasPlace): AtlasPlace {
    return PLACES[(PLACES.indexOf(place) + 1) % PLACES.length];
}
