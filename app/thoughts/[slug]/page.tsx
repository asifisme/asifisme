import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChapterBackButton } from "@/components/ChapterBackButton";
import { EssayContent } from "@/components/EssayContent";
import { HireCallout } from "@/components/HireCallout";
import { JsonLd } from "@/components/JsonLd";
import { ThemeToggle } from "@/components/ThemeToggle";
import { toDateTime } from "@/lib/seo";
import { getServiceForNote } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";
import {
    getAdjacentEssays,
    getAllEssaySlugs,
    getEssayBySlug,
} from "@/lib/thoughts";
import { formatEditorialDate } from "@/lib/utils";

interface EssayPageProps {
    params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
    return getAllEssaySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
    params,
}: EssayPageProps): Promise<Metadata> {
    const { slug } = await params;
    const essay = getEssayBySlug(slug);

    if (!essay) {
        return {
            title: "Essay Not Found",
        };
    }

    const canonicalUrl = `${siteConfig.canonicalBaseUrl}/thoughts/${essay.slug}/`;
    const ogImageUrl = `${siteConfig.canonicalBaseUrl}/og-image.png`;
    const searchTitle = `${essay.seoTitle ?? essay.title} — ${siteConfig.name}`;

    return {
        title: { absolute: searchTitle },
        description: essay.summary,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            type: "article",
            url: canonicalUrl,
            title: essay.title,
            description: essay.summary,
            publishedTime: toDateTime(essay.date),
            authors: [siteConfig.name],
            images: [
                {
                    url: ogImageUrl,
                    width: 1200,
                    height: 630,
                    alt: essay.title,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: essay.title,
            description: essay.summary,
            images: [ogImageUrl],
        },
    };
}

export default async function EssayDetailPage({ params }: EssayPageProps) {
    const { slug } = await params;
    const essay = getEssayBySlug(slug);

    if (!essay) {
        notFound();
    }

    const { prev, next } = getAdjacentEssays(slug);
    const essayUrl = `${siteConfig.canonicalBaseUrl}/thoughts/${essay.slug}/`;
    const articleJsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BlogPosting",
                headline: essay.title,
                description: essay.summary,
                datePublished: toDateTime(essay.date),
                dateModified: toDateTime(essay.date),
                inLanguage: "en",
                mainEntityOfPage: {
                    "@type": "WebPage",
                    "@id": essayUrl,
                },
                image: `${siteConfig.canonicalBaseUrl}/og-image.png`,
                author: {
                    "@type": "Person",
                    "@id": `${siteConfig.canonicalBaseUrl}/#person`,
                    name: siteConfig.name,
                    url: `${siteConfig.canonicalBaseUrl}/`,
                },
                publisher: {
                    "@type": "Person",
                    name: siteConfig.name,
                    url: `${siteConfig.canonicalBaseUrl}/`,
                },
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    {
                        "@type": "ListItem",
                        position: 1,
                        name: "Home",
                        item: `${siteConfig.canonicalBaseUrl}/`,
                    },
                    {
                        "@type": "ListItem",
                        position: 2,
                        name: "Thoughts",
                        item: `${siteConfig.canonicalBaseUrl}/thoughts/`,
                    },
                    {
                        "@type": "ListItem",
                        position: 3,
                        name: essay.title,
                        item: essayUrl,
                    },
                ],
            },
        ],
    };

    return (
        <div className="flex min-h-dvh flex-col">
            <JsonLd data={articleJsonLd} />
            <ChapterBackButton href="/thoughts/" label="Thoughts" />

            <main className="mx-auto w-full max-w-[41.75rem] flex-1 px-5 pt-20 sm:px-6 sm:pt-16">
                <article>
                    <header className="mt-2 mb-10 text-center sm:mt-6 sm:mb-14">
                        <p className="mb-3 font-serif text-xs tracking-[0.15em] text-[var(--ink-muted)] uppercase sm:mb-4 sm:text-sm">
                            III · Thoughts
                        </p>
                        <h1 className="font-serif text-[1.75rem] leading-[1.24] font-medium sm:text-4xl sm:leading-[1.2]">
                            {essay.title}
                        </h1>
                        <p className="mt-4 font-serif text-sm text-[var(--ink-muted)] italic sm:text-base">
                            <time dateTime={essay.date}>
                                {formatEditorialDate(essay.date)}
                            </time>
                            <span aria-hidden="true"> · </span>
                            <span>{essay.readingTime}</span>
                        </p>
                        <div
                            aria-hidden="true"
                            className="mx-auto mt-8 h-px w-16 bg-[var(--rule)]"
                        />
                    </header>

                    <EssayContent blocks={essay.blocks} />
                </article>
                <HireCallout service={getServiceForNote(essay.slug)} />
            </main>

            {/* Bottom essay navigation */}
            <footer className="no-print mx-auto mt-16 w-full max-w-[41.75rem] px-5 pb-28 sm:mt-24 sm:px-6 sm:pb-28">
                <nav
                    aria-label="Essay navigation"
                    className="border-t border-[var(--rule)] pt-8"
                >
                    {(prev || next) && (
                        <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                {prev && (
                                    <Link
                                        href={`/thoughts/${prev.slug}/`}
                                        className="group block"
                                    >
                                        <span className="block font-serif text-xs tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                                            ← Older Note
                                        </span>
                                        <span className="editorial-link mt-1.5 inline font-serif text-base leading-snug sm:text-lg">
                                            {prev.title}
                                        </span>
                                    </Link>
                                )}
                            </div>
                            <div className="sm:text-right">
                                {next && (
                                    <Link
                                        href={`/thoughts/${next.slug}/`}
                                        className="group block"
                                    >
                                        <span className="block font-serif text-xs tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                                            Newer Note →
                                        </span>
                                        <span className="editorial-link mt-1.5 inline font-serif text-base leading-snug sm:text-lg">
                                            {next.title}
                                        </span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col items-center gap-2.5 text-center">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/thoughts/"
                                className="tap editorial-link font-serif text-sm tracking-[0.12em] uppercase"
                            >
                                All Thoughts
                            </Link>
                            <span
                                aria-hidden="true"
                                className="text-[var(--ink-muted)]"
                            >
                                ·
                            </span>
                            <Link
                                href="/"
                                className="tap editorial-link font-serif text-sm tracking-[0.12em] uppercase"
                            >
                                Contents
                            </Link>
                        </div>
                        <div className="flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
                            <Link
                                href="/archive/"
                                className="tap px-2 font-serif tracking-[0.08em] transition-colors hover:text-[var(--ink-bright)]"
                            >
                                {siteConfig.edition}
                            </Link>
                            <span aria-hidden="true">·</span>
                            <ThemeToggle className="h-7 w-7" />
                        </div>
                    </div>
                </nav>
            </footer>
        </div>
    );
}
