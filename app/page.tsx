import type { Metadata } from "next";
import Link from "next/link";
import { JourneyFooterNote } from "@/components/JourneyFooterNote";
import { JsonLd } from "@/components/JsonLd";
import { Portrait } from "@/components/Portrait";
import { TableOfContents } from "@/components/TableOfContents";
import { getOgImageUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

const homeTitle = `${siteConfig.name} — Co-Founder of CloudSnow & Full-Stack Programmer`;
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
    dateModified: "2026-12-26",
    mainEntity: {
        "@id": `${siteConfig.canonicalBaseUrl}/#person`,
    },
};

export default function HomePage() {
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-[43.75rem] flex-col items-center justify-center px-5 pt-16 pb-28 sm:px-6 sm:pt-20 short:pt-[5.5rem] xl:max-w-[50rem] 2xl:max-w-[55rem]">
            <JsonLd data={homeProfileJsonLd} />

            <header className="flex w-full flex-col items-center text-center lg:flex-row lg:gap-9 lg:text-left xl:gap-12 short:flex-row short:gap-7 short:text-left">
                <Portrait className="w-[10.75rem] shrink-0 sm:w-[13.125rem] lg:w-[15.625rem] xl:w-[19.375rem] short:w-[11rem]" />

                <div className="flex flex-col items-center lg:items-start short:items-start">
                    <h1 className="signature-name mt-1 font-serif text-[clamp(3rem,9.5vw,4.6rem)] leading-[1.06] font-normal tracking-[0.01em] whitespace-nowrap text-[var(--foreground)] italic lg:text-[3.9rem] xl:text-[4.7rem] short:text-[2.9rem]">
                        {siteConfig.name}
                    </h1>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 280 12"
                        fill="none"
                        className="mt-1 h-2.5 w-[13.125rem] text-[var(--primary)] opacity-60 short:hidden xl:w-[16.25rem]"
                    >
                        <path
                            d="M6 7C78 4.2 198 4.2 274 7"
                            stroke="currentColor"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                            className="signature-flourish-path"
                        />
                    </svg>
                    <p className="mt-3 short:mt-1 font-serif text-[1.12rem] font-medium text-[var(--foreground)] sm:text-[1.3rem]">
                        {siteConfig.subtitle}
                    </p>
                    <p className="mt-2 max-w-[36ch] short:mt-0.5 short:max-w-[42ch] short:text-[1.08rem] short:leading-normal font-serif text-[1.08rem] leading-relaxed text-[var(--ink)] sm:text-[1.2rem]">
                        Co-Founder of{" "}
                        <a
                            href="https://cloudsnow.ca"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="editorial-link"
                        >
                            CloudSnow
                        </a>
                        . I build AI agents, SaaS platforms, and finance systems
                        that businesses use every day.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3 lg:justify-start short:mt-3 short:justify-start">
                        <Link href="/work/" className="action is-main">
                            See my work
                        </Link>
                        <a
                            href={`mailto:${siteConfig.email}`}
                            className="action"
                        >
                            Email me
                        </a>
                    </div>
                </div>
            </header>

            <TableOfContents />

            <footer className="mt-9 w-full text-center lg:mt-10 lg:text-left">
                <JourneyFooterNote variant="home" />
            </footer>
        </main>
    );
}
