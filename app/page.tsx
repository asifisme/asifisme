import type { Metadata } from "next";
import Link from "next/link";
import { JourneyFooterNote } from "@/components/JourneyFooterNote";
import { JsonLd } from "@/components/JsonLd";
import { TableOfContents } from "@/components/TableOfContents";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getOgImageUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

const homeTitle = `${siteConfig.name} — Tech Founder, Full-Stack Engineer & Systems Architect`;
const ogImageUrl = getOgImageUrl();

export const metadata: Metadata = {
    title: {
        absolute: homeTitle,
    },
    description: siteConfig.description,
    alternates: {
        canonical: `${siteConfig.canonicalBaseUrl}/`,
    },
    openGraph: {
        type: "profile",
        locale: "en_US",
        url: `${siteConfig.canonicalBaseUrl}/`,
        siteName: siteConfig.name,
        title: homeTitle,
        description: siteConfig.description,
        images: [
            {
                url: ogImageUrl,
                width: 1200,
                height: 630,
                alt: homeTitle,
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: homeTitle,
        description: siteConfig.description,
        images: [ogImageUrl],
    },
};

const homeProfileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteConfig.canonicalBaseUrl}/#profilepage`,
    url: `${siteConfig.canonicalBaseUrl}/`,
    name: homeTitle,
    description: siteConfig.description,
    dateModified: "2026-12-24",
    mainEntity: {
        "@id": `${siteConfig.canonicalBaseUrl}/#person`,
    },
};

export default function HomePage() {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center px-5 pt-20 pb-28 sm:px-6 sm:pt-20 sm:pb-28">
            <JsonLd data={homeProfileJsonLd} />

            <header className="flex flex-col items-center text-center">
                <h1 className="signature-name inline-block px-2 font-serif text-[clamp(3rem,9.5vw,4.95rem)] leading-[1.06] font-normal italic tracking-[0.02em] text-[var(--ink)] sm:px-4">
                    {siteConfig.name}
                </h1>
                {/* Delicate tapered ink rule beneath italic title */}
                <svg
                    aria-hidden="true"
                    viewBox="0 0 280 12"
                    fill="none"
                    className="mt-1.5 h-2.5 w-[min(56vw,210px)] text-[var(--ink)] opacity-70 sm:mt-2 sm:w-[240px]"
                >
                    <path
                        d="M6 7C78 4.2 198 4.2 274 7"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        className="signature-flourish-path"
                    />
                </svg>
                <p className="mt-3 font-serif text-base font-medium tracking-[0.04em] sm:mt-3.5 sm:text-xl">
                    {siteConfig.subtitle}
                </p>

                {/* Direct verifiable identity & social proof strip */}
                <nav
                    aria-label="Direct profiles and contact"
                    className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-serif text-xs tracking-[0.11em] uppercase text-[var(--ink-muted)] sm:mt-4 sm:gap-x-3 sm:text-[0.82rem]"
                >
                    <a
                        href="https://github.com/asifisme"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[32px] items-center transition-colors duration-200 hover:text-[var(--ink-bright)] hover:underline hover:decoration-1 hover:underline-offset-4 sm:min-h-0"
                    >
                        GitHub
                    </a>
                    <span aria-hidden="true" className="opacity-45">
                        ·
                    </span>
                    <a
                        href="https://www.linkedin.com/in/asifisme"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[32px] items-center transition-colors duration-200 hover:text-[var(--ink-bright)] hover:underline hover:decoration-1 hover:underline-offset-4 sm:min-h-0"
                    >
                        LinkedIn
                    </a>
                    <span aria-hidden="true" className="opacity-45">
                        ·
                    </span>
                    <a
                        href="https://cloudsnow.ca"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[32px] items-center transition-colors duration-200 hover:text-[var(--ink-bright)] hover:underline hover:decoration-1 hover:underline-offset-4 sm:min-h-0"
                    >
                        CloudSnow
                    </a>
                    <span aria-hidden="true" className="opacity-45">
                        ·
                    </span>
                    <a
                        href="https://www.leetcode.com/asifisme"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[32px] items-center transition-colors duration-200 hover:text-[var(--ink-bright)] hover:underline hover:decoration-1 hover:underline-offset-4 sm:min-h-0"
                    >
                        LeetCode
                    </a>
                    <span aria-hidden="true" className="opacity-45">
                        ·
                    </span>
                    <a
                        href={`mailto:${siteConfig.email}`}
                        className="inline-flex min-h-[32px] items-center transition-colors duration-200 hover:text-[var(--ink-bright)] hover:underline hover:decoration-1 hover:underline-offset-4 sm:min-h-0"
                    >
                        Email
                    </a>
                </nav>
            </header>

            <TableOfContents />

            <footer className="mt-10 flex w-full flex-col items-center gap-3 sm:mt-16">
                <Link
                    href="/archive/"
                    title="Portfolio editions and archive"
                    className="font-serif text-sm tracking-[0.08em] text-[var(--ink)] transition-colors duration-200 hover:text-[var(--ink-bright)] hover:underline hover:decoration-1 hover:underline-offset-4"
                >
                    {siteConfig.edition}
                </Link>
                <ThemeToggle />
                <JourneyFooterNote variant="home" />
            </footer>
        </main>
    );
}
