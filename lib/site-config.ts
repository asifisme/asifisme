export const THEME_STORAGE_KEY = "asifisme-theme";

export interface ChapterItem {
    slug: string;
    label: string;
    roman: string;
    href: string;
    description: string;
    isStaticFile?: boolean;
}

export interface SocialLink {
    label: string;
    display: string;
    href: string;
    external: boolean;
}

const rawSiteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://asifisme.site"
).replace(/\/+$/, "");

const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(
    /\/+$/,
    ""
);

export const siteConfig = {
    name: "Asif Faisal",
    firstName: "ASIF",
    lastName: "FAISAL",
    subtitle: "Programmer & Entrepreneur",
    headline:
        "Co-Founder of CloudSnow and full-stack developer. I build AI agents, SaaS platforms, and finance systems that businesses use every day.",
    description:
        "Full-stack developer in Dhaka and Co-Founder of CloudSnow. I build AI agents, SaaS platforms, and finance software for clients in Bangladesh and abroad.",
    /** The title of Home in search results and share cards. */
    homeTitle: "Asif Faisal — Full-Stack Developer for AI Agents and SaaS",
    edition: "v. I",
    editionYear: "2026",
    location: "Uttara, Dhaka, Bangladesh",
    availability: "Co-Founder of CloudSnow",
    email: "f.asif.official@gmail.com",
    phone: "+88 01516 373037",
    portraitPath: "/asif.jpeg",
    repoUrl: "https://github.com/asifisme/asifisme",
    siteUrl: rawSiteUrl,
    basePath: rawBasePath,
    canonicalBaseUrl: `${rawSiteUrl}${rawBasePath}`,
    socials: [
        {
            label: "Company",
            display: "cloudsnow.ca",
            href: "https://cloudsnow.ca",
            external: true,
        },
        {
            label: "GitHub",
            display: "github.com/asifisme",
            href: "https://github.com/asifisme",
            external: true,
        },
        {
            label: "LinkedIn",
            display: "linkedin.com/in/asifisme",
            href: "https://www.linkedin.com/in/asifisme",
            external: true,
        },
        {
            label: "LeetCode",
            display: "leetcode.com/asifisme",
            href: "https://www.leetcode.com/asifisme",
            external: true,
        },
    ] satisfies SocialLink[],
} as const;

export const CHAPTERS: readonly ChapterItem[] = [
    {
        slug: "about",
        label: "ABOUT",
        roman: "I",
        href: "/about/",
        description: "Who I am, what I do, and how to reach me.",
    },
    {
        slug: "work",
        label: "WORK",
        roman: "II",
        href: "/work/",
        description: "Where I have worked and what I have built.",
    },
    {
        slug: "thoughts",
        label: "THOUGHTS",
        roman: "III",
        href: "/thoughts/",
        description: "Short notes on building software.",
    },
    {
        slug: "archive",
        label: "ARCHIVE",
        roman: "IV",
        href: "/archive/",
        description: "My journey, experiments, and how this site is made.",
    },
    {
        slug: "resume",
        label: "RESUME",
        roman: "V",
        href: "/resume/",
        description: "My resume, ready to print.",
    },
] as const;
