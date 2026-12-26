import {
    currentResidence,
    familyLocations,
    higherSecondaryEducation,
    secondaryEducation,
    universityEducation,
    type HomePlace,
    type Schooling,
} from "@/lib/background-data";
import { clampCamera, type AtlasCamera } from "@/lib/earth-atlas/view";

export interface AtlasPlace {
    id: string;
    name: string;
    /** For tight spots such as the voyage bar. */
    short?: string;
    region: string;
    /** One factual sentence. */
    sentence: string;
    /** The subject itself; the camera may look from beside it. */
    lat: number;
    lon: number;
    camera: { zoom: number; pitch: number; bearing: number };
    /** Labelled facts shown under the sentence. */
    details?: readonly { label: string; value: string }[];
}

export interface AtlasPlaceGroup {
    title: string;
    places: readonly AtlasPlace[];
    /** Starts folded in the drawer. */
    folded?: boolean;
}

type Spot = Pick<AtlasPlace, "lat" | "lon" | "camera" | "sentence">;

/**
 * Where each record sits. Institutions from OpenStreetMap, villages from
 * GeoNames (good to about a kilometre), all looked up on 2026-12-26.
 */
const SPOTS: Record<string, Spot> = {
    just: {
        sentence:
            "The public university where Asif studied Finance and Banking, established in 2007.",
        lat: 23.2333,
        lon: 89.1256,
        camera: { zoom: 16, pitch: 52, bearing: 18 },
    },
    "titumir-college": {
        sentence: "Where Asif began his university studies, in Accounting.",
        lat: 23.78164,
        lon: 90.40396,
        camera: { zoom: 16, pitch: 52, bearing: -20 },
    },
    "maheshpur-college": {
        sentence: "Where Asif completed his higher secondary education.",
        lat: 23.36095,
        lon: 88.91334,
        camera: { zoom: 15.4, pitch: 48, bearing: 14 },
    },
    // No open map marks the school itself, so it stands at its village
    "habaspur-school": {
        sentence:
            "Asif's secondary school, shown here at the village of Habaspur.",
        lat: 23.30417,
        lon: 88.91081,
        camera: { zoom: 14.2, pitch: 46, bearing: -12 },
    },
    habaspur: {
        sentence: "The village where Asif grew up and went to school.",
        lat: 23.30417,
        lon: 88.91081,
        camera: { zoom: 13.4, pitch: 44, bearing: 0 },
    },
    makapur: {
        sentence: "The village where Asif was born.",
        lat: 23.24267,
        lon: 88.95074,
        camera: { zoom: 13.6, pitch: 44, bearing: 10 },
    },
    // The neighbourhood as a whole, never an address
    uttara: {
        sentence: "The part of Dhaka where Asif lives now.",
        lat: 23.8693,
        lon: 90.3927,
        camera: { zoom: 13.2, pitch: 46, bearing: -14 },
    },
};

const SHORT_NAMES: Record<string, string> = {
    just: "JUST, Jashore",
    "titumir-college": "Titumir College",
    "maheshpur-college": "Maheshpur College",
};

const schoolPlace = (school: Schooling): AtlasPlace => ({
    id: school.id,
    name: school.institution,
    ...(SHORT_NAMES[school.id] && { short: SHORT_NAMES[school.id] }),
    region: school.location,
    details: [
        { label: "Qualification", value: school.qualification },
        ...(school.department
            ? [{ label: "Department", value: school.department }]
            : []),
        school.field,
        ...(school.session
            ? [{ label: "Session", value: school.session }]
            : []),
        { label: "Studied", value: school.period },
        ...(school.completion
            ? [{ label: "Completed", value: school.completion }]
            : []),
        { label: "Location", value: school.location },
    ],
    ...SPOTS[school.id],
});

const homePlace = (home: HomePlace): AtlasPlace => ({
    id: home.id,
    name: home.name,
    region: home.story,
    details: [
        { label: "Story", value: home.story },
        ...(home.role === "Current residence"
            ? []
            : [{ label: "Family", value: home.role }]),
        ...home.address,
    ],
    ...SPOTS[home.id],
});

/** Where Asif lives now comes first. School and family never mix. */
export const OWN_GROUPS: readonly AtlasPlaceGroup[] = [
    { title: "Current Residence", places: [homePlace(currentResidence)] },
    {
        title: "Family Locations & Hometown",
        places: familyLocations.map(homePlace),
    },
    {
        title: "Secondary Education",
        places: secondaryEducation.map(schoolPlace),
    },
    {
        title: "Higher Secondary Education",
        places: higherSecondaryEducation.map(schoolPlace),
    },
    {
        title: "University Education",
        places: [...universityEducation].reverse().map(schoolPlace),
    },
];

/** Must agree with `lib/profile-data.ts` and `lib/site-config.ts`. */
const WORK_GROUP: AtlasPlaceGroup = {
    title: "Work",
    places: [
        {
            id: "dhaka",
            name: "Dhaka",
            region: "Bangladesh",
            sentence:
                "Full-stack work at Exoveon Ltd., in a city laced with rivers.",
            lat: 23.86,
            lon: 90.39,
            camera: { zoom: 12.4, pitch: 48, bearing: -14 },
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
};

/** Asif's travel list. */
export const TRAVEL_GROUPS: readonly AtlasPlaceGroup[] = [
    {
        title: "Cities, Regions & Tourist Destinations",
        places: [
            {
                id: "sylhet",
                name: "Sylhet",
                region: "Bangladesh",
                sentence:
                    "A northeastern city on the Surma River, known for its tea plantations.",
                lat: 24.9,
                lon: 91.8667,
                camera: { zoom: 12.2, pitch: 46, bearing: 14 },
                details: [
                    { label: "Kind", value: "City" },
                    { label: "Division", value: "Sylhet" },
                    { label: "River", value: "Surma" },
                    { label: "Known for", value: "Tea plantations" },
                ],
            },
            {
                id: "chattogram",
                name: "Chattogram",
                region: "Bangladesh",
                sentence:
                    "The country's second-largest city and its main seaport, on the Karnaphuli River.",
                lat: 22.313,
                lon: 91.8,
                camera: { zoom: 12, pitch: 50, bearing: 30 },
                details: [
                    { label: "Kind", value: "Port city" },
                    { label: "Division", value: "Chattogram" },
                    { label: "River", value: "Karnaphuli" },
                    { label: "Known for", value: "The country's main seaport" },
                ],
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
                details: [
                    { label: "Kind", value: "Beach town" },
                    { label: "District", value: "Cox's Bazar" },
                    { label: "Division", value: "Chattogram" },
                    {
                        label: "Known for",
                        value: "About 120 km of natural sand beach",
                    },
                ],
            },
            {
                id: "satkhira",
                name: "Satkhira",
                region: "Khulna Division, Bangladesh",
                sentence:
                    "A southwestern town whose district reaches down into the Sundarbans mangroves.",
                lat: 22.7188,
                lon: 89.0713,
                camera: { zoom: 12.6, pitch: 44, bearing: -10 },
                details: [
                    { label: "Kind", value: "Town" },
                    { label: "District", value: "Satkhira" },
                    { label: "Division", value: "Khulna" },
                    { label: "People", value: "About 138,000" },
                    { label: "Known for", value: "The Sundarbans" },
                ],
            },
            {
                id: "sixty-dome-mosque",
                name: "Sixty Dome Mosque (Shat Gombuj Mosque)",
                short: "Sixty Dome Mosque",
                region: "Bagerhat, Bangladesh",
                sentence:
                    "The country's largest mosque from the Bengal Sultanate, built by Khan Jahan Ali.",
                lat: 22.6744,
                lon: 89.7419,
                camera: { zoom: 15.8, pitch: 50, bearing: 12 },
                details: [
                    { label: "Kind", value: "Historic mosque" },
                    { label: "District", value: "Bagerhat" },
                    { label: "Division", value: "Khulna" },
                    { label: "Built by", value: "Khan Jahan Ali" },
                    {
                        label: "Known for",
                        value: "UNESCO World Heritage, 1985",
                    },
                ],
            },
            {
                id: "pabna",
                name: "Pabna",
                region: "Rajshahi Division, Bangladesh",
                sentence:
                    "A city near the Padma River, and home to Edward College, one of the country's oldest.",
                lat: 24.0078,
                lon: 89.2389,
                camera: { zoom: 12.8, pitch: 44, bearing: 16 },
                details: [
                    { label: "Kind", value: "City" },
                    { label: "District", value: "Pabna" },
                    { label: "Division", value: "Rajshahi" },
                    { label: "River", value: "Padma" },
                    { label: "People", value: "About 176,000 (2022)" },
                ],
            },
        ],
    },
    {
        title: "Jashore & Surrounding Attractions",
        places: [
            {
                id: "beel-harina",
                name: "Cafe Beel Harina",
                region: "Kazipur, Jashore",
                sentence:
                    "An open-air restaurant on platforms beside and over the water of Harina Beel.",
                lat: 23.1204,
                lon: 89.2259,
                camera: { zoom: 15.2, pitch: 46, bearing: 0 },
                details: [
                    { label: "Kind", value: "Waterside restaurant" },
                    { label: "Area", value: "Kazipur, Jashore Sadar" },
                    { label: "District", value: "Jashore" },
                    { label: "Known for", value: "Sitting out over the beel" },
                ],
            },
            {
                id: "boat-club",
                name: "Jashore Boat Club",
                region: "Jashore Cantonment",
                sentence:
                    "A lakeside club beside the cantonment and the airport, with boat rides on the water.",
                lat: 23.1939,
                lon: 89.1474,
                camera: { zoom: 14.8, pitch: 46, bearing: 20 },
                details: [
                    { label: "Kind", value: "Boat club" },
                    {
                        label: "Area",
                        value: "Jashore Cantonment, by the airport",
                    },
                    { label: "District", value: "Jashore" },
                    { label: "Known for", value: "Boat rides and sculpture" },
                ],
            },
            {
                id: "binodia-park",
                name: "Binodia Family Park",
                region: "Jashore Cantonment",
                sentence:
                    "A family park in the cantonment, about five kilometres from the city.",
                lat: 23.2024,
                lon: 89.1783,
                camera: { zoom: 15.8, pitch: 48, bearing: -16 },
                details: [
                    { label: "Kind", value: "Family park" },
                    { label: "Area", value: "Shantala, Jashore Cantonment" },
                    { label: "District", value: "Jashore" },
                    { label: "Opened", value: "1998" },
                    {
                        label: "Known for",
                        value: "Mini zoo and children's park",
                    },
                ],
            },
            {
                id: "rajganj",
                name: "Rajganj",
                region: "Manirampur, Jashore",
                sentence:
                    "Known for the floating bridge that villagers built across Jhapa Baor, an oxbow lake.",
                lat: 22.9826,
                lon: 89.1584,
                camera: { zoom: 14.6, pitch: 48, bearing: 24 },
                details: [
                    { label: "Kind", value: "Floating bridge and oxbow lake" },
                    { label: "Upazila", value: "Manirampur" },
                    { label: "District", value: "Jashore" },
                    { label: "Length", value: "About 1,300 feet" },
                    { label: "Known for", value: "A bridge resting on drums" },
                ],
            },
            {
                id: "jess-garden",
                name: "Jess Garden Park",
                region: "Bahadurpur, Jashore",
                sentence:
                    "A garden park of about twelve acres on the edge of the city.",
                lat: 23.1981,
                lon: 89.2111,
                camera: { zoom: 15.6, pitch: 46, bearing: 10 },
                details: [
                    { label: "Kind", value: "Garden park" },
                    { label: "Area", value: "Bahadurpur, Jashore Sadar" },
                    { label: "District", value: "Jashore" },
                    { label: "Founded", value: "1992" },
                    { label: "Known for", value: "Gardens and picnics" },
                ],
            },
        ],
    },
];

/**
 * Coordinates and facts checked against Wikipedia and Wikidata on 2026-12-26.
 */
const WORLD_GROUPS: readonly AtlasPlaceGroup[] = [
    {
        title: "Cities of Bangladesh",
        folded: true,
        places: [
            {
                id: "jhenaidah",
                name: "Jhenaidah",
                region: "Bangladesh",
                sentence:
                    "A city of about 140,000 people in the southwest, and the seat of Jhenaidah District.",
                lat: 23.545,
                lon: 89.172,
                camera: { zoom: 12.3, pitch: 46, bearing: 12 },
            },
            {
                id: "jashore",
                name: "Jashore",
                region: "Bangladesh",
                sentence:
                    "Home to the first flight training school of the Bangladesh Air Force.",
                lat: 23.167,
                lon: 89.209,
                camera: { zoom: 12.4, pitch: 46, bearing: -16 },
            },
            {
                id: "khulna",
                name: "Khulna",
                region: "Bangladesh",
                sentence:
                    "The largest city of Khulna Division, which takes in ten districts of the southwest.",
                lat: 22.83,
                lon: 89.55,
                camera: { zoom: 12, pitch: 46, bearing: 20 },
            },
            {
                id: "kushtia",
                name: "Kushtia",
                region: "Bangladesh",
                sentence:
                    "A city on the Gorai River, known for the mausoleum of Lalon Shah.",
                lat: 23.9088,
                lon: 89.1221,
                camera: { zoom: 12.2, pitch: 44, bearing: -20 },
            },
            {
                id: "rajshahi",
                name: "Rajshahi",
                region: "Bangladesh",
                sentence:
                    "The largest city of North Bengal, on the north bank of the Padma River.",
                lat: 24.3745,
                lon: 88.6042,
                camera: { zoom: 12.1, pitch: 48, bearing: 24 },
            },
            {
                id: "rangpur",
                name: "Rangpur",
                region: "Bangladesh",
                sentence:
                    "The centre of Rangpur Division, on the Ghaghat River and near the Teesta.",
                lat: 25.749,
                lon: 89.247,
                camera: { zoom: 12.1, pitch: 44, bearing: 0 },
            },
            {
                id: "barishal",
                name: "Barishal",
                region: "Bangladesh",
                sentence:
                    "One of the country's oldest river ports, on the banks of the Kirtankhola.",
                lat: 22.7,
                lon: 90.3667,
                camera: { zoom: 12.1, pitch: 46, bearing: -24 },
            },
        ],
    },
    {
        title: "Airports of Bangladesh",
        folded: true,
        places: [
            {
                id: "dhaka-airport",
                name: "Dhaka Airport",
                region: "Dhaka, Bangladesh",
                sentence:
                    "Hazrat Shahjalal International Airport at Kurmitola, the country's largest and busiest.",
                lat: 23.8428,
                lon: 90.4006,
                camera: { zoom: 12.8, pitch: 46, bearing: -34 },
            },
            {
                id: "jashore-airport",
                name: "Jashore Airport",
                region: "Jashore, Bangladesh",
                sentence:
                    "A domestic airport that shares its runway with the Bangladesh Air Force.",
                lat: 23.1836,
                lon: 89.1608,
                camera: { zoom: 12.7, pitch: 44, bearing: 10 },
            },
            {
                id: "chattogram-airport",
                name: "Shah Amanat International Airport",
                region: "Chattogram, Bangladesh",
                sentence:
                    "The country's second-largest international airport, serving Chattogram.",
                lat: 22.2497,
                lon: 91.8133,
                camera: { zoom: 12.6, pitch: 48, bearing: -30 },
            },
            {
                id: "sylhet-airport",
                name: "Osmani International Airport",
                region: "Sylhet, Bangladesh",
                sentence:
                    "The third-largest airport in Bangladesh, after Dhaka and Chattogram.",
                lat: 24.9633,
                lon: 91.8669,
                camera: { zoom: 12.7, pitch: 46, bearing: 20 },
            },
        ],
    },
    {
        title: "Landmarks of Bangladesh",
        folded: true,
        places: [
            {
                id: "parliament",
                name: "Jatiya Sangsad Bhaban",
                region: "Dhaka, Bangladesh",
                sentence:
                    "The national parliament, designed by the architect Louis Kahn.",
                lat: 23.7622,
                lon: 90.3786,
                camera: { zoom: 15.1, pitch: 54, bearing: 0 },
            },
            {
                id: "lalbagh-fort",
                name: "Lalbagh Fort",
                region: "Dhaka, Bangladesh",
                sentence:
                    "A historic Mughal fort in the old city, first called Fort Aurangabad.",
                lat: 23.7189,
                lon: 90.3881,
                camera: { zoom: 15.4, pitch: 54, bearing: 16 },
            },
            {
                id: "university-of-dhaka",
                name: "University of Dhaka",
                region: "Dhaka, Bangladesh",
                sentence:
                    "Established in 1921, the oldest active university in Bangladesh.",
                lat: 23.7331,
                lon: 90.3911,
                camera: { zoom: 14.8, pitch: 52, bearing: -18 },
            },
            {
                id: "hatirjheel",
                name: "Hatirjheel",
                region: "Dhaka, Bangladesh",
                sentence:
                    "A lakefront whose Bengali name recalls the elephants once bathed here.",
                lat: 23.7496,
                lon: 90.3968,
                camera: { zoom: 14.5, pitch: 50, bearing: 70 },
            },
            {
                id: "martyrs-memorial",
                name: "National Martyrs' Memorial",
                region: "Savar, Bangladesh",
                sentence:
                    "Built in memory of those who died in the Liberation War of 1971.",
                lat: 23.9112,
                lon: 90.2548,
                camera: { zoom: 14.9, pitch: 50, bearing: 0 },
            },
            {
                id: "padma-bridge",
                name: "Padma Bridge",
                region: "Munshiganj and Shariatpur, Bangladesh",
                sentence:
                    "A two-level road and rail bridge joining the southwest to the rest of the country.",
                lat: 23.4443,
                lon: 90.261,
                camera: { zoom: 12.2, pitch: 52, bearing: -30 },
            },
            {
                id: "jamuna-bridge",
                name: "Jamuna Bridge",
                region: "Sirajganj and Tangail, Bangladesh",
                sentence:
                    "A 4.8-kilometre crossing of the Jamuna, opened to traffic in June 1998.",
                lat: 24.3986,
                lon: 89.7783,
                camera: { zoom: 12.2, pitch: 50, bearing: 24 },
            },
            {
                id: "hardinge-bridge",
                name: "Hardinge Bridge",
                region: "Pabna and Kushtia, Bangladesh",
                sentence:
                    "A 1.8-kilometre steel railway bridge over the Padma, named after a Viceroy of India.",
                lat: 24.0678,
                lon: 89.0292,
                camera: { zoom: 12.7, pitch: 50, bearing: -24 },
            },
            {
                id: "paharpur",
                name: "Somapura Mahavihara",
                region: "Paharpur, Bangladesh",
                sentence:
                    "Among the best-known Buddhist monasteries of the Indian subcontinent.",
                lat: 25.0311,
                lon: 88.9769,
                camera: { zoom: 15.7, pitch: 48, bearing: 0 },
            },
        ],
    },
    {
        title: "Nature in Bangladesh",
        folded: true,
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
                id: "saint-martins",
                name: "Saint Martin's Island",
                region: "Bangladesh",
                sentence:
                    "A small coral island about 9 kilometres south of the mainland's tip.",
                lat: 20.6131,
                lon: 92.3267,
                camera: { zoom: 12.4, pitch: 44, bearing: 0 },
            },
            {
                id: "kuakata",
                name: "Kuakata",
                region: "Bangladesh",
                sentence:
                    "A southern beach where the sun both rises and sets over the Bay of Bengal.",
                lat: 21.8211,
                lon: 90.1214,
                camera: { zoom: 11.8, pitch: 50, bearing: -10 },
            },
            {
                id: "kaptai-lake",
                name: "Kaptai Lake",
                region: "Rangamati, Bangladesh",
                sentence:
                    "The country's largest man-made lake, held behind a dam on the Karnaphuli River.",
                lat: 22.65,
                lon: 92.2,
                camera: { zoom: 10.7, pitch: 50, bearing: 20 },
            },
            {
                id: "sreemangal",
                name: "Sreemangal",
                region: "Moulvibazar, Bangladesh",
                sentence:
                    "Often called the tea capital of Bangladesh, for the fields that surround it.",
                lat: 24.3083,
                lon: 91.7333,
                camera: { zoom: 11.8, pitch: 50, bearing: 24 },
            },
            {
                id: "tanguar-haor",
                name: "Tanguar Haor",
                region: "Sunamganj, Bangladesh",
                sentence:
                    "A wetland of about 100 square kilometres below the Meghalaya hills.",
                lat: 25.15,
                lon: 91.0667,
                camera: { zoom: 11.2, pitch: 60, bearing: 0 },
            },
        ],
    },
    {
        title: "Mountains",
        folded: true,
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
                id: "k2",
                name: "K2",
                region: "Karakoram",
                sentence:
                    "The second-highest mountain on Earth, 8,611 metres above sea level.",
                lat: 35.8825,
                lon: 76.5133,
                camera: { zoom: 11.7, pitch: 66, bearing: -12 },
            },
            {
                id: "kangchenjunga",
                name: "Kangchenjunga",
                region: "Nepal and India",
                sentence:
                    "The third-highest mountain in the world, at 8,586 metres.",
                lat: 27.7025,
                lon: 88.1467,
                camera: { zoom: 11.6, pitch: 66, bearing: 8 },
            },
            {
                id: "mont-blanc",
                name: "Mont Blanc",
                region: "France and Italy",
                sentence:
                    "The summit of the Alps, close to 4,806 metres above sea level.",
                lat: 45.8328,
                lon: 6.865,
                camera: { zoom: 11.8, pitch: 66, bearing: 150 },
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
            {
                id: "kilimanjaro",
                name: "Mount Kilimanjaro",
                region: "Tanzania",
                sentence:
                    "Africa's highest mountain, a dormant volcano standing alone at 5,895 metres.",
                lat: -3.0758,
                lon: 37.3533,
                camera: { zoom: 11, pitch: 64, bearing: 20 },
            },
            {
                id: "denali",
                name: "Denali",
                region: "Alaska, United States",
                sentence:
                    "North America's highest peak, 5,500 metres above the plateaus around it.",
                lat: 63.0692,
                lon: -151.0064,
                camera: { zoom: 11, pitch: 66, bearing: 160 },
            },
            {
                id: "aconcagua",
                name: "Aconcagua",
                region: "Argentina",
                sentence: "The highest mountain outside Asia, at 6,967 metres.",
                lat: -32.6531,
                lon: -70.0117,
                camera: { zoom: 11.5, pitch: 66, bearing: 190 },
            },
        ],
    },
    {
        title: "Water",
        folded: true,
        places: [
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
            {
                id: "niagara-falls",
                name: "Niagara Falls",
                region: "Canada and United States",
                sentence:
                    "Three waterfalls at the southern end of the Niagara Gorge.",
                lat: 43.0799,
                lon: -79.0747,
                camera: { zoom: 12.8, pitch: 56, bearing: 190 },
            },
            {
                id: "victoria-falls",
                name: "Victoria Falls",
                region: "Zambia and Zimbabwe",
                sentence:
                    "The Zambezi River drops here along a front 1,708 metres wide.",
                lat: -17.9244,
                lon: 25.8567,
                camera: { zoom: 12.6, pitch: 54, bearing: 20 },
            },
            {
                id: "great-barrier-reef",
                name: "Great Barrier Reef",
                region: "Queensland, Australia",
                sentence:
                    "The world's largest coral reef system, stretching for over 2,300 kilometres.",
                lat: -16.43,
                lon: 145.74,
                camera: { zoom: 11.2, pitch: 36, bearing: -24 },
            },
            {
                id: "suez-canal",
                name: "Suez Canal",
                region: "Egypt",
                sentence:
                    "Opened in 1869, a sea-level waterway between the Mediterranean and the Red Sea.",
                lat: 30.705,
                lon: 32.3442,
                camera: { zoom: 10.6, pitch: 46, bearing: 0 },
            },
            {
                id: "panama-canal",
                name: "Panama Canal",
                region: "Panama",
                sentence:
                    "An 82-kilometre waterway between the Atlantic and Pacific oceans.",
                lat: 9.12,
                lon: -79.75,
                camera: { zoom: 10.4, pitch: 50, bearing: -40 },
            },
            {
                id: "venice",
                name: "Venice",
                region: "Italy",
                sentence:
                    "A city on 126 islands, with 472 bridges between parts of it.",
                lat: 45.4375,
                lon: 12.3358,
                camera: { zoom: 12.6, pitch: 50, bearing: 0 },
            },
        ],
    },
    {
        title: "Land",
        folded: true,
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
            {
                id: "uluru",
                name: "Uluru",
                region: "Northern Territory, Australia",
                sentence: "A great sandstone monolith, sacred to the Aṉangu.",
                lat: -25.345,
                lon: 131.0361,
                camera: { zoom: 12.6, pitch: 60, bearing: 20 },
            },
            {
                id: "richat",
                name: "Richat Structure",
                region: "Mauritania",
                sentence:
                    "A ringed landform in the Sahara, often called the Eye of Africa.",
                lat: 21.1147,
                lon: -11.3943,
                camera: { zoom: 10, pitch: 40, bearing: 0 },
            },
        ],
    },
    {
        title: "Monuments",
        folded: true,
        places: [
            {
                id: "great-pyramid",
                name: "Great Pyramid of Giza",
                region: "Egypt",
                sentence:
                    "The oldest of the Seven Wonders of the Ancient World, and the only one largely intact.",
                lat: 29.9792,
                lon: 31.1342,
                camera: { zoom: 14.6, pitch: 46, bearing: 0 },
            },
            {
                id: "petra",
                name: "Petra",
                region: "Jordan",
                sentence: "An ancient city cut into rose-coloured sandstone.",
                lat: 30.3286,
                lon: 35.4419,
                camera: { zoom: 12.8, pitch: 60, bearing: 60 },
            },
            {
                id: "taj-mahal",
                name: "Taj Mahal",
                region: "Agra, India",
                sentence:
                    "A white marble mausoleum on the Yamuna, commissioned by Shah Jahan in 1631.",
                lat: 27.175,
                lon: 78.0419,
                camera: { zoom: 15, pitch: 52, bearing: 0 },
            },
            {
                id: "angkor-wat",
                name: "Angkor Wat",
                region: "Siem Reap, Cambodia",
                sentence:
                    "The largest religious complex in the world, built in the 12th century.",
                lat: 13.4125,
                lon: 103.8667,
                camera: { zoom: 12.8, pitch: 48, bearing: 90 },
            },
            {
                id: "mecca",
                name: "Masjid al-Haram",
                region: "Mecca, Saudi Arabia",
                sentence:
                    "The holiest mosque in Islam, in a narrow valley of the Hejaz.",
                lat: 21.4225,
                lon: 39.8261,
                camera: { zoom: 15.6, pitch: 50, bearing: 180 },
            },
            {
                id: "medina",
                name: "The Prophet's Mosque",
                region: "Medina, Saudi Arabia",
                sentence:
                    "The second-holiest site in Islam, at the heart of the city of Medina.",
                lat: 24.4683,
                lon: 39.6108,
                camera: { zoom: 15.6, pitch: 52, bearing: 0 },
            },
        ],
    },
    {
        title: "Cities",
        folded: true,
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
            {
                id: "kolkata",
                name: "Kolkata",
                region: "India",
                sentence:
                    "The capital of West Bengal, on the eastern bank of the Hooghly River.",
                lat: 22.5675,
                lon: 88.37,
                camera: { zoom: 12.2, pitch: 48, bearing: -10 },
            },
            {
                id: "dubai",
                name: "Palm Jumeirah",
                region: "Dubai, United Arab Emirates",
                sentence:
                    "An archipelago of artificial islands in the shape of a palm.",
                lat: 25.1181,
                lon: 55.1333,
                camera: { zoom: 12.7, pitch: 46, bearing: -45 },
            },
            {
                id: "singapore",
                name: "Singapore",
                region: "Singapore",
                sentence:
                    "An island city-state about one degree of latitude north of the equator.",
                lat: 1.2833,
                lon: 103.85,
                camera: { zoom: 15.2, pitch: 58, bearing: -30 },
            },
            {
                id: "hong-kong",
                name: "Hong Kong",
                region: "China",
                sentence:
                    "Hong Kong Island, Kowloon and the New Territories, home to 7.5 million people.",
                lat: 22.29,
                lon: 114.17,
                camera: { zoom: 12.7, pitch: 60, bearing: 20 },
            },
            {
                id: "london",
                name: "London",
                region: "United Kingdom",
                sentence:
                    "A major settlement on the Thames for nearly 2,000 years.",
                lat: 51.5072,
                lon: -0.1275,
                camera: { zoom: 14.9, pitch: 56, bearing: 40 },
            },
            {
                id: "paris",
                name: "Paris",
                region: "France",
                sentence:
                    "The Eiffel Tower was the centrepiece of the World's Fair held here in 1889.",
                lat: 48.8582,
                lon: 2.2945,
                camera: { zoom: 15.3, pitch: 58, bearing: 125 },
            },
            {
                id: "toronto",
                name: "Toronto",
                region: "Ontario, Canada",
                sentence:
                    "The CN Tower rises 553.3 metres above the shore of Lake Ontario.",
                lat: 43.6426,
                lon: -79.3871,
                camera: { zoom: 15.3, pitch: 62, bearing: -20 },
            },
            {
                id: "rio",
                name: "Rio de Janeiro",
                region: "Brazil",
                sentence:
                    "Brazil's second-largest city, and the one most visited from abroad.",
                lat: -22.94,
                lon: -43.18,
                camera: { zoom: 12.3, pitch: 62, bearing: -20 },
            },
            {
                id: "sydney",
                name: "Sydney",
                region: "Australia",
                sentence:
                    "The Opera House stands on the harbour foreshore, a design by Jørn Utzon.",
                lat: -33.8568,
                lon: 151.2151,
                camera: { zoom: 14.4, pitch: 56, bearing: 190 },
            },
        ],
    },
    {
        title: "Space",
        folded: true,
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
            {
                id: "starbase",
                name: "Starbase",
                region: "Texas, United States",
                sentence:
                    "The main testing and production site for Starship launch vehicles.",
                lat: 25.997,
                lon: -97.157,
                camera: { zoom: 12.6, pitch: 50, bearing: -20 },
            },
            {
                id: "kourou",
                name: "Guiana Space Centre",
                region: "French Guiana",
                sentence:
                    "Europe's spaceport, chosen for its place close to the equator.",
                lat: 5.169,
                lon: -52.6903,
                camera: { zoom: 11.6, pitch: 48, bearing: -30 },
            },
            {
                id: "sriharikota",
                name: "Satish Dhawan Space Centre",
                region: "Sriharikota, India",
                sentence:
                    "The primary spaceport of ISRO, on an island off India's east coast.",
                lat: 13.72,
                lon: 80.23,
                camera: { zoom: 11.4, pitch: 48, bearing: -10 },
            },
            {
                id: "tanegashima",
                name: "Tanegashima Space Center",
                region: "Japan",
                sentence:
                    "Japan's primary spaceport, at the southeastern tip of its island.",
                lat: 30.4,
                lon: 130.97,
                camera: { zoom: 14.2, pitch: 52, bearing: -30 },
            },
        ],
    },
];

/** A part of the drawer, and one leg of auto travel. */
export interface AtlasChapter {
    title: string;
    line: string;
    groups: readonly AtlasPlaceGroup[];
    /** Where auto travel stops; every place unless given. */
    stops?: readonly AtlasPlace[];
}

/** Asif's story in order: born, schooled, at work, and home again in Dhaka. */
const PERSONAL_STOPS = [
    "makapur",
    "habaspur",
    "habaspur-school",
    "maheshpur-college",
    "titumir-college",
    "just",
    "dhaka",
    "mississauga",
    "uttara",
].flatMap((id) =>
    [...OWN_GROUPS, WORK_GROUP]
        .flatMap(({ places }) => places)
        .filter((place) => place.id === id)
);

export const EARTH_CHAPTERS: readonly AtlasChapter[] = [
    {
        title: "Personal",
        line: "Born, raised, schooled, and at work",
        groups: [...OWN_GROUPS, WORK_GROUP],
        stops: PERSONAL_STOPS,
    },
    {
        title: "Travel",
        line: "Around Bangladesh, and close to Jashore",
        groups: TRAVEL_GROUPS,
    },
    {
        title: "Explore",
        line: "More of Bangladesh, then the wide world",
        groups: WORLD_GROUPS,
    },
];

export const placesOf = ({ groups }: Pick<AtlasChapter, "groups">) =>
    groups.flatMap((group) => group.places);

/** One stop of auto travel, and where it falls in its chapter. */
export interface TourStop {
    place: AtlasPlace;
    chapter: string;
    number: number;
    of: number;
}

/** Every chapter from the given one on, optionally beginning after a place. */
export function planTour(
    chapters: readonly AtlasChapter[],
    from = 0,
    after?: AtlasPlace
): TourStop[] {
    const stops = chapters.slice(from).flatMap((chapter) => {
        const places = chapter.stops ?? placesOf(chapter);
        return places.map((place, i) => ({
            place,
            chapter: chapter.title,
            number: i + 1,
            of: places.length,
        }));
    });
    return stops.slice(stops.findIndex(({ place }) => place === after) + 1);
}

/** How far above the middle of a phone's screen a detailed place sits. */
const RISE_PX = 185;

export function placeCamera(place: AtlasPlace, narrow: boolean): AtlasCamera {
    const { pitch, bearing } = place.camera;
    // A phone sees a narrower slice, so it stands a little further back
    const zoom = place.camera.zoom - (narrow ? 0.7 : 0);
    let { lat, lon } = place;
    if (narrow && place.details) {
        // The full card fills the lower half: aim nearer, so the place rises
        const tilt = (pitch * Math.PI) / 180;
        const pixels = RISE_PX / (Math.cos(tilt) - 0.15 * Math.sin(tilt));
        const degrees = (pixels * 360) / (512 * 2 ** zoom);
        const turn = (bearing * Math.PI) / 180;
        lat -= degrees * Math.cos(turn) * Math.cos((lat * Math.PI) / 180);
        lon -= degrees * Math.sin(turn);
    }
    return clampCamera({ lat, lon, zoom, pitch, bearing });
}

export function nextPlace(
    place: AtlasPlace,
    chapters: readonly AtlasChapter[]
): AtlasPlace {
    const places = chapters.flatMap(placesOf);
    return places[(places.indexOf(place) + 1) % places.length];
}
