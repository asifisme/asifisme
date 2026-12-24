import type { Metadata } from "next";
import { ChapterLayout } from "@/components/ChapterLayout";
import { ThoughtsTimeline } from "@/components/ThoughtsTimeline";
import { siteConfig } from "@/lib/site-config";
import { getEssaysGroupedByYear } from "@/lib/thoughts";
import { withBasePath } from "@/lib/utils";

export const metadata: Metadata = {
    title: "Thoughts",
    description:
        "Backend engineering and system design notes by Asif Faisal covering distributed rate limiting, multi-tenant PostgreSQL RLS, Rust microservices, double-entry financial ledgers, and zero-downtime deployments.",
    alternates: {
        canonical: `${siteConfig.canonicalBaseUrl}/thoughts/`,
    },
};

export default function ThoughtsPage() {
    const groups = getEssaysGroupedByYear();

    return (
        <ChapterLayout
            roman="III"
            title="THOUGHTS"
            chapterSlug="thoughts"
            wide
            prev={{ label: "Work", roman: "II", href: "/work/" }}
            next={{ label: "Archive", roman: "IV", href: "/archive/" }}
        >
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
