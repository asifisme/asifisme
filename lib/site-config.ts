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
    process.env.NEXT_PUBLIC_SITE_URL || "https://asifisme.github.io"
).replace(/\/+$/, "");

const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(
    /\/+$/,
    "",
);

export const siteConfig = {
    name: "Asif Faisal",
    firstName: "ASIF",
    lastName: "FAISAL",
    subtitle: "Programmer & Entrepreneur",
    headline:
        "Full-Stack Programmer, Co-Founder of CloudSnow & Finance and Banking Graduate — building production AI agents, SaaS platforms, business automation, and financial technology.",
    description:
        "Personal portfolio, engineering work, and technical essays of Asif Faisal — Programmer, Entrepreneur, and Co-Founder of CloudSnow (cloudsnow.ca) specializing in AI agents, multi-tenant SaaS platforms, business automation, and financial systems.",
    edition: "v. I",
    editionYear: "2026",
    location: "Uttara, Dhaka, Bangladesh",
    availability: "Co-Founder @ CloudSnow · Open to Collaborations",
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
        description: "Background, craft, teaching, education, and correspondence.",
    },
    {
        slug: "work",
        label: "WORK",
        roman: "II",
        href: "/work/",
        description: "Ventures, selected engineering systems, and career chronicle.",
    },
    {
        slug: "thoughts",
        label: "THOUGHTS",
        roman: "III",
        href: "/thoughts/",
        description: "Notes and essays on backend architecture and finance.",
    },
    {
        slug: "archive",
        label: "ARCHIVE",
        roman: "IV",
        href: "/archive/",
        description: "Portfolio editions, technical colophon, and milestones.",
    },
    {
        slug: "resume",
        label: "RESUME",
        roman: "V",
        href: "/resume/",
        description: "Print-ready professional resume.",
    },
] as const;
