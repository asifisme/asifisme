/**
 * The story told in the background: four crewed flights that repeat in order.
 * Every time is in seconds of screen time, measured from the countdown.
 */

export type MissionKind = "landing" | "orbit" | "station" | "comet";

/** The moments the flight path is built around. */
export const T = {
    liftoff: 3,
    boosters: 8.4,
    orbit: 13,
    tli: 27,
    upperStage: 30,
    entry: 113,
    chutes: 119,
    splash: 126,
    end: 131,
} as const;

export interface MissionStage {
    title: string;
    text: string;
    at: number;
    /** Hours after liftoff, as a real flight of this kind would take. */
    hours: number;
    /** Distance from Earth when the stage begins, in kilometres. */
    km: number;
}

export interface CrewMember {
    name: string;
    /** Only for the family crew. */
    age?: string;
    job: string;
}

export interface MissionStory {
    kind: MissionKind;
    title: string;
    /** One line for the list of missions. */
    about: string;
    crew: readonly CrewMember[];
    stages: readonly MissionStage[];
}

const MOON_KM = 384_400;

/** What differs between flights in the parts that every flight shares. */
interface SharedTexts {
    countdown: string;
    orbit?: string;
    toMoon?: string;
    home?: string;
    splash?: string;
}

const departure = (texts: SharedTexts): MissionStage[] => [
    {
        title: "Countdown",
        text: texts.countdown,
        at: 0,
        hours: 0,
        km: 0,
    },
    {
        title: "Liftoff",
        text: "The rocket climbs through the air and drops its empty boosters.",
        at: T.liftoff,
        hours: 0,
        km: 0,
    },
    {
        title: "Earth orbit",
        text:
            texts.orbit ??
            "The crew circles the Earth and checks every system.",
        at: T.orbit,
        hours: 0.2,
        km: 190,
    },
    {
        title: "To the Moon",
        text:
            texts.toMoon ?? "One long burn, then a quiet flight of three days.",
        at: T.tli,
        hours: 2.7,
        km: 320,
    },
];

const arrival = (
    texts: SharedTexts,
    homeAt: number,
    hours: number,
    km: number
): MissionStage[] => [
    {
        title: "Going home",
        text:
            texts.home ??
            "The engine fires one last time. The Earth grows in the window.",
        at: homeAt,
        hours,
        km,
    },
    {
        title: "Re-entry",
        text: "The capsule hits the air at 11 km a second. Its shield glows.",
        at: T.entry,
        hours: hours + 58,
        km: 122,
    },
    {
        title: "Splashdown",
        text:
            texts.splash ??
            "Three parachutes open, and the crew lands softly in the sea.",
        at: T.chutes,
        hours: hours + 58.2,
        km: 7,
    },
];

const family: SharedTexts = {
    countdown:
        "Tazeem, Zayan, Sabit, and baby Rossda are in their seats. The engines start.",
    orbit: "Everyone floats! The crew circles the Earth and looks for Bangladesh.",
    toMoon: "One long burn, then three quiet days. Rossda sleeps all the way.",
    home: "All four are together again. Zayan fires the engine for home.",
    splash: "Three parachutes open. Tazeem, Zayan, Sabit, and Rossda are home.",
};

const apollo8: SharedTexts = {
    countdown:
        "December 1968. Borman, Lovell, and Anders wait on top of the rocket.",
    toMoon: "For the first time, people leave the Earth behind.",
    home: "On Christmas Day, the engine fires and brings them home.",
};

const station: SharedTexts = {
    countdown: "Four people wait on top of the rocket. The engines start.",
};

export const MISSIONS: readonly MissionStory[] = [
    {
        kind: "landing",
        title: "Apollo 11",
        about: "Our family crew lands on the Moon with the flag of Bangladesh.",
        crew: [
            { name: "Tazeem", age: "12", job: "Commander" },
            { name: "Zayan", age: "7", job: "Flies the ship" },
            { name: "Sabit", age: "4", job: "Moon explorer" },
            { name: "Rossda", age: "4 months", job: "Youngest explorer" },
        ],
        stages: [
            ...departure(family),
            {
                title: "Moon orbit",
                text: "Zayan turns the ship around and brakes. The Moon catches it.",
                at: 47,
                hours: 75.8,
                km: MOON_KM,
            },
            {
                title: "Landing",
                text: "Tazeem, Sabit, and Rossda go down in the lander. Zayan takes care of the ship.",
                at: 60,
                hours: 100.2,
                km: MOON_KM,
            },
            {
                title: "First steps",
                text: "Tazeem steps out with Rossda. Sabit hops in the dust.",
                at: 72,
                hours: 102.8,
                km: MOON_KM,
            },
            {
                title: "Flag of Bangladesh",
                text: "They raise the red and green flag. Zayan sees it from the ship.",
                at: 77.5,
                hours: 104,
                km: MOON_KM,
            },
            {
                title: "Back to Zayan",
                text: "The lander flies up to the ship. The flag stays on the Moon.",
                at: 84,
                hours: 124.4,
                km: MOON_KM,
            },
            ...arrival(family, 94, 135.4, MOON_KM),
        ],
    },
    {
        kind: "orbit",
        title: "Apollo 8",
        about: "In 1968, three people fly around the Moon for the first time.",
        crew: [
            { name: "Frank Borman", job: "Commander" },
            { name: "Jim Lovell", job: "Finds the way" },
            { name: "Bill Anders", job: "Takes the photos" },
        ],
        stages: [
            ...departure(apollo8),
            {
                title: "Moon orbit",
                text: "The ship goes behind the Moon and brakes. All radio is lost.",
                at: 47,
                hours: 69,
                km: MOON_KM,
            },
            {
                title: "Ten times around",
                text: "They see the far side of the Moon, as no one had before.",
                at: 60,
                hours: 71,
                km: MOON_KM,
            },
            {
                title: "Earthrise",
                text: "The Earth rises over the Moon. Anders takes a famous photo.",
                at: 74,
                hours: 75.8,
                km: MOON_KM,
            },
            ...arrival(apollo8, 94, 89, MOON_KM),
        ],
    },
    {
        kind: "station",
        title: "The Station",
        about: "Four people bring food and tools to a station near the Moon.",
        crew: [],
        stages: [
            ...departure(station),
            {
                title: "Moon orbit",
                text: "The ship brakes and starts to follow the Moon station.",
                at: 47,
                hours: 75.8,
                km: MOON_KM,
            },
            {
                title: "Docking",
                text: "Very slowly, the ship moves in and locks on.",
                at: 60,
                hours: 98,
                km: MOON_KM,
            },
            {
                title: "On the station",
                text: "The crew brings food, air, and tools for the next team.",
                at: 69,
                hours: 99,
                km: MOON_KM,
            },
            {
                title: "Goodbye",
                text: "The ship lets go and moves away from the station.",
                at: 84,
                hours: 150,
                km: MOON_KM,
            },
            ...arrival(station, 94, 160, MOON_KM),
        ],
    },
    {
        kind: "comet",
        title: "The Comet",
        about: "Four people fly far past the Moon to meet the comet Dhumketu.",
        crew: [],
        stages: [
            ...departure(station),
            {
                title: "Moon flyby",
                text: "The Moon’s gravity throws the ship out into deep space.",
                at: 46,
                hours: 72,
                km: MOON_KM,
            },
            {
                title: "Deep space",
                text: "Farther from home than anyone has been before.",
                at: 53,
                hours: 80,
                km: 402_000,
            },
            {
                title: "Meeting Dhumketu",
                text: "The ship flies beside the comet and collects its dust.",
                at: 74,
                hours: 240,
                km: 2_100_000,
            },
            ...arrival(station, 86, 260, 2_100_000),
        ],
    },
];

export function getStory(missionNumber: number): MissionStory {
    return MISSIONS[(missionNumber - 1) % MISSIONS.length];
}

export function getStageIndex(story: MissionStory, t: number): number {
    let index = 0;
    while (index + 1 < story.stages.length && story.stages[index + 1].at <= t) {
        index++;
    }
    return index;
}

/** Where a real crew would be at this point of the story. */
export function getFlightLog(
    story: MissionStory,
    t: number
): { day: number; km: number } {
    const index = getStageIndex(story, t);
    const from = story.stages[index];
    const to = story.stages[index + 1];
    const endAt = to?.at ?? T.splash;
    const f = Math.min(1, Math.max(0, (t - from.at) / (endAt - from.at)));
    const hours = from.hours + ((to?.hours ?? from.hours) - from.hours) * f;
    const km = from.km + ((to?.km ?? 0) - from.km) * f;
    return { day: Math.floor(hours / 24) + 1, km };
}
