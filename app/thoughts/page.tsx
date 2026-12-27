import type { Metadata } from "next";
import { ChapterLayout } from "@/components/ChapterLayout";
import { JsonLd } from "@/components/JsonLd";
import { ThoughtsTimeline } from "@/components/ThoughtsTimeline";
import {
    buildBreadcrumbJsonLd,
    buildPageMetadata,
    toDateTime,
} from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { getAllEssays, getEssaysGroupedByYear } from "@/lib/thoughts";
import { withBasePath } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
    title: "Thoughts",
    fullTitle: "Notes on AI Agents, SaaS, and Finance Software — Asif Faisal",
    description:
        "Short, simple notes by Asif Faisal on AI agents, SaaS, databases, and finance software.",
    path: "/thoughts/",
    keywords: [
        "AI agents",
        "SaaS",
        "PostgreSQL",
        "Django",
        "Rust",
        "Accounting software",
    ],
});

export default function ThoughtsPage() {
    const groups = getEssaysGroupedByYear();
    const essays = getAllEssays();

    const thoughtsJsonLd = [
        buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Thoughts", path: "/thoughts/" },
        ]),
        {
            "@context": "https://schema.org",
            "@type": "Blog",
            url: `${siteConfig.canonicalBaseUrl}/thoughts/`,
            name: `Thoughts — ${siteConfig.name}`,
            description: "Short notes on building software by Asif Faisal.",
            author: { "@id": `${siteConfig.canonicalBaseUrl}/#person` },
            blogPost: essays.map((essay) => ({
                "@type": "BlogPosting",
                headline: essay.title,
                description: essay.summary,
                datePublished: toDateTime(essay.date),
                url: `${siteConfig.canonicalBaseUrl}/thoughts/${essay.slug}/`,
                author: { "@id": `${siteConfig.canonicalBaseUrl}/#person` },
            })),
        },
    ];

    return (
        <ChapterLayout
            roman="III"
            title="THOUGHTS"
            chapterSlug="thoughts"
            wide
            prev={{ label: "Work", roman: "II", href: "/work/" }}
            next={{ label: "Archive", roman: "IV", href: "/archive/" }}
        >
            <JsonLd data={thoughtsJsonLd} />

            <p className="mb-12 text-center text-[1.15rem] leading-[1.7] sm:mb-14 sm:text-[1.22rem]">
                Short notes on what I learned while building real software.
            </p>

            <ThoughtsTimeline groups={groups} />

            <p className="mt-16 text-center font-serif text-base text-[var(--ink-muted)] italic sm:mt-20">
                Get new notes by{" "}
                <a
                    href={withBasePath("/feed.xml")}
                    className="editorial-link not-italic"
                >
                    RSS
                </a>
                .
            </p>
        </ChapterLayout>
    );
}
