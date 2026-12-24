export const JOURNEY_STORAGE_KEY = "asifisme-journey";

export interface JourneyChapter {
    slug: string;
    roman: string;
    label: string;
    href: string;
    closingReflection: string;
}

export const JOURNEY_CHAPTERS: readonly JourneyChapter[] = [
    {
        slug: "about",
        roman: "I",
        label: "About",
        href: "/about/",
        closingReflection:
            "Now that we've met, step into the systems and ventures I've built.",
    },
    {
        slug: "work",
        roman: "II",
        label: "Work",
        href: "/work/",
        closingReflection:
            "Behind every production system are architectural tradeoffs written down in Thoughts.",
    },
    {
        slug: "thoughts",
        roman: "III",
        label: "Thoughts",
        href: "/thoughts/",
        closingReflection:
            "Thank you for reading deeply—explore the Archive or Resume next.",
    },
    {
        slug: "archive",
        roman: "IV",
        label: "Archive",
        href: "/archive/",
        closingReflection:
            "One final leaf remains—view the print-ready Resume ahead.",
    },
    {
        slug: "resume",
        roman: "V",
        label: "Resume",
        href: "/resume/",
        closingReflection:
            "Thank you for completing the journey—my inbox is always open.",
    },
] as const;

const VALID_SLUGS = new Set(JOURNEY_CHAPTERS.map((c) => c.slug));
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

const EMPTY_SNAPSHOT: readonly string[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedList: readonly string[] = EMPTY_SNAPSHOT;

function notify() {
    for (const listener of listeners) {
        listener();
    }
}

export function resolveChapterSlugFromPathname(
    pathname: string | null,
): string | null {
    if (!pathname) return null;
    let normalized = pathname;
    if (BASE_PATH && normalized.startsWith(BASE_PATH)) {
        normalized = normalized.slice(BASE_PATH.length) || "/";
    }
    const firstSegment = normalized.replace(/^\/+/, "").split("/")[0] || "";
    return VALID_SLUGS.has(firstSegment) ? firstSegment : null;
}

export function isHomePathname(pathname: string | null): boolean {
    if (!pathname) return false;
    let normalized = pathname;
    if (BASE_PATH && normalized.startsWith(BASE_PATH)) {
        normalized = normalized.slice(BASE_PATH.length) || "/";
    }
    return normalized.replace(/^\/+|\/+$/g, "") === "";
}

export function getJourneyServerSnapshot(): readonly string[] {
    return EMPTY_SNAPSHOT;
}

export function getJourneySnapshot(): readonly string[] {
    if (typeof window === "undefined") return EMPTY_SNAPSHOT;
    try {
        const raw = window.localStorage.getItem(JOURNEY_STORAGE_KEY);
        if (raw === cachedRaw) {
            return cachedList;
        }
        cachedRaw = raw;
        if (!raw) {
            cachedList = EMPTY_SNAPSHOT;
            return cachedList;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            cachedList = EMPTY_SNAPSHOT;
            return cachedList;
        }
        const valid = parsed.filter(
            (item): item is string =>
                typeof item === "string" && VALID_SLUGS.has(item),
        );
        cachedList = valid.length > 0 ? valid : EMPTY_SNAPSHOT;
        return cachedList;
    } catch {
        return EMPTY_SNAPSHOT;
    }
}

export function markChapterVisited(slug: string): void {
    if (typeof window === "undefined" || !VALID_SLUGS.has(slug)) return;
    const current = getJourneySnapshot();
    if (current.includes(slug)) return;

    const next = [...current, slug];
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedList = next;

    try {
        window.localStorage.setItem(JOURNEY_STORAGE_KEY, serialized);
    } catch {
        // Ignore private browsing storage restrictions.
    }
    notify();
}

export function subscribeJourney(callback: () => void): () => void {
    listeners.add(callback);

    const handleStorage = (event: StorageEvent) => {
        if (event.key !== JOURNEY_STORAGE_KEY) return;
        cachedRaw = null;
        callback();
    };

    if (typeof window !== "undefined") {
        window.addEventListener("storage", handleStorage);
    }

    return () => {
        listeners.delete(callback);
        if (typeof window !== "undefined") {
            window.removeEventListener("storage", handleStorage);
        }
    };
}

export function getGreetingServerSnapshot(): string {
    return "Welcome, traveler";
}

export function getGreetingSnapshot(): string {
    if (typeof window === "undefined") return "Welcome, traveler";
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good morning, traveler";
    if (hour >= 12 && hour < 17) return "Good afternoon, traveler";
    if (hour >= 17 && hour < 22) return "Good evening, traveler";
    return "Quiet night, traveler";
}

export function subscribeGreeting(): () => void {
    return () => {};
}

export function getChapterReflection(slug?: string): string | null {
    if (!slug) return null;
    const found = JOURNEY_CHAPTERS.find((chapter) => chapter.slug === slug);
    return found ? found.closingReflection : null;
}
