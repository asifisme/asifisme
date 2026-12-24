import type { Metadata } from "next";
import { ChapterLayout } from "@/components/ChapterLayout";
import { JsonLd } from "@/components/JsonLd";
import { ThoughtsTimeline } from "@/components/ThoughtsTimeline";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { getAllEssays, getEssaysGroupedByYear } from "@/lib/thoughts";
import { withBasePath } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
    title: "Thoughts — AI Agents, Backend Engineering & System Design Essays",
    description:
        "In-depth AI agents, backend architecture, and system design essays by Asif Faisal covering typed AI agent tool contracts, distributed rate limiting, PostgreSQL Row-Level Security, Rust Axum/Tokio microservices, double-entry financial ledgers, and zero-downtime deployments.",
    path: "/thoughts/",
    keywords: [
        "Production AI Agents Architecture",
        "Backend Engineering Blog",
        "System Design Essays",
        "Distributed Rate Limiting Redis Lua",
        "PostgreSQL Multi-Tenant RLS",
        "Rust Axum Tokio Microservices",
        "Double-Entry Financial Ledger Architecture",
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
            description:
                "Backend engineering and distributed system design essays by Asif Faisal.",
            author: { "@id": `${siteConfig.canonicalBaseUrl}/#person` },
            blogPost: essays.map((essay) => ({
                "@type": "TechArticle",
                headline: essay.title,
                description: essay.summary,
                datePublished: essay.date,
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

            <ThoughtsTimeline groups={groups} />

            <p className="mt-16 text-center font-serif text-base italic text-[var(--ink-muted)] sm:mt-20">
                Subscribe to new notes via{" "}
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
