import type { Metadata } from "next";
import Link from "next/link";
import { HireMe } from "@/components/HireMe";
import { JourneyFooterNote } from "@/components/JourneyFooterNote";
import { JsonLd } from "@/components/JsonLd";
import { Portrait } from "@/components/Portrait";
import { TableOfContents } from "@/components/TableOfContents";
import { getOgImageUrl, SITE_UPDATED, toDateTime } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

const homeTitle = siteConfig.homeTitle;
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
    dateModified: toDateTime(SITE_UPDATED),
    mainEntity: {
        "@id": `${siteConfig.canonicalBaseUrl}/#person`,
    },
};

export default function HomePage() {
    return (
        <main className="short:pt-[5.5rem] mx-auto flex min-h-dvh w-full max-w-[43.75rem] flex-col items-center justify-center px-5 pt-16 pb-28 sm:px-6 sm:pt-20 xl:max-w-[50rem] 2xl:max-w-[55rem]">
            <JsonLd data={homeProfileJsonLd} />

            <header className="short:flex-row short:gap-7 short:text-left flex w-full flex-col items-center text-center lg:flex-row lg:gap-9 lg:text-left xl:gap-12">
                <Portrait className="short:w-[11rem] w-[10.75rem] shrink-0 sm:w-[13.125rem] lg:w-[15.625rem] xl:w-[19.375rem]" />

                <div className="short:items-start flex flex-col items-center lg:items-start">
                    <h1 className="signature-name short:text-[2.9rem] mt-1 font-serif text-[clamp(3rem,9.5vw,4.6rem)] leading-[1.06] font-normal tracking-[0.01em] whitespace-nowrap text-[var(--foreground)] italic lg:text-[3.9rem] xl:text-[4.7rem]">
                        {siteConfig.name}
                    </h1>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 280 12"
                        fill="none"
                        className="short:hidden mt-1 h-2.5 w-[13.125rem] text-[var(--primary)] opacity-60 xl:w-[16.25rem]"
                    >
                        <path
                            d="M6 7C78 4.2 198 4.2 274 7"
                            stroke="currentColor"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                            className="signature-flourish-path"
                        />
                    </svg>
                    <p className="short:mt-1 mt-3 font-serif text-[1.12rem] font-medium text-[var(--foreground)] sm:text-[1.3rem]">
                        {siteConfig.subtitle}
                    </p>
                    <p className="short:mt-0.5 short:max-w-[42ch] short:text-[1.08rem] short:leading-normal mt-2 max-w-[36ch] font-serif text-[1.08rem] leading-relaxed text-[var(--ink)] sm:text-[1.2rem]">
                        Co-Founder of{" "}
                        <a
                            href="https://cloudsnow.ca"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="editorial-link"
                        >
                            CloudSnow
                        </a>
                        . I build{" "}
                        <Link
                            href="/services/ai-agent-development/"
                            className="editorial-link"
                        >
                            AI agents
                        </Link>
                        ,{" "}
                        <Link
                            href="/services/saas-development/"
                            className="editorial-link"
                        >
                            SaaS platforms
                        </Link>
                        , and{" "}
                        <Link
                            href="/services/finance-software-development/"
                            className="editorial-link"
                        >
                            finance systems
                        </Link>{" "}
                        that businesses use every day.
                    </p>
                    <div className="short:mt-3 short:justify-start mt-5 flex flex-wrap justify-center gap-3 lg:justify-start">
                        <HireMe />
                        <Link href="/work/" className="action">
                            See my work
                        </Link>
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
