import type { Metadata } from "next";
import { ChapterLayout } from "@/components/ChapterLayout";
import { JsonLd } from "@/components/JsonLd";
import {
    LabelledRows,
    OutsideLink,
    PageSection,
} from "@/components/PageSection";
import {
    colophonItems,
    milestones,
    systemExperiments,
} from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
    title: "Archive",
    description:
        "The journey of Asif Faisal so far, small experiments, and how this website is made.",
    path: "/archive/",
    keywords: ["Asif Faisal Journey", "Milestones", "Experiments"],
});

const archiveBreadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Archive", path: "/archive/" },
]);

export default function ArchivePage() {
    return (
        <ChapterLayout
            roman="IV"
            title="ARCHIVE"
            chapterSlug="archive"
            prev={{ label: "Thoughts", roman: "III", href: "/thoughts/" }}
            next={{ label: "Resume", roman: "V", href: "/resume/" }}
        >
            <JsonLd data={archiveBreadcrumbJsonLd} />
            <PageSection id="journey-heading" title="My Journey" first>
                <ol className="space-y-6 text-[1.08rem] leading-[1.6] sm:text-[1.14rem]">
                    {milestones.map((entry) => (
                        <li
                            key={entry.title}
                            className="grid grid-cols-1 gap-0.5 sm:grid-cols-[72px_1fr] sm:items-baseline sm:gap-5"
                        >
                            <time
                                dateTime={entry.year}
                                className="font-serif text-sm tracking-[0.06em] text-[var(--ink-muted)]"
                            >
                                {entry.year}
                            </time>
                            <div>
                                <h3 className="font-serif font-medium text-[var(--foreground)]">
                                    {entry.title}
                                </h3>
                                <p>{entry.detail}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </PageSection>

            <PageSection id="experiments-heading" title="Small Experiments">
                <LabelledRows
                    items={systemExperiments.map((item) => ({
                        label: item.title,
                        value: item.summary,
                    }))}
                />
            </PageSection>

            <PageSection id="site-heading" title="About This Website">
                <LabelledRows items={colophonItems} />
                <p className="mt-8 text-[1.04rem] text-[var(--ink-muted)]">
                    Version {siteConfig.edition.replace(/^v\. /, "")},{" "}
                    {siteConfig.editionYear}. The code is open on{" "}
                    <OutsideLink href={siteConfig.repoUrl}>GitHub</OutsideLink>.
                </p>
            </PageSection>
        </ChapterLayout>
    );
}
