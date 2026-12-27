import type { Metadata } from "next";
import Link from "next/link";
import { ChapterLayout } from "@/components/ChapterLayout";
import { HireCallout } from "@/components/HireCallout";
import { JsonLd } from "@/components/JsonLd";
import { OutsideLink, PageSection } from "@/components/PageSection";
import { activeProjects, experiences, selectedWork } from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
    title: "Work",
    fullTitle: "Projects by Asif Faisal — AI, SaaS, Healthcare, Finance",
    description:
        "Real projects by Asif Faisal: AI agents, online store and school platforms, a government portal, a healthcare app, and accounting systems.",
    path: "/work/",
    keywords: [
        "Asif Faisal Projects",
        "CloudSnow",
        "AI Agents",
        "SaaS Developer",
        "Accounting Software",
    ],
});

const workJsonLd = [
    buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Work", path: "/work/" },
    ]),
    {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        url: `${siteConfig.canonicalBaseUrl}/work/`,
        name: `Work — ${siteConfig.name}`,
        description: "Software projects built by Asif Faisal.",
        author: { "@id": `${siteConfig.canonicalBaseUrl}/#person` },
        mainEntity: {
            "@type": "ItemList",
            itemListElement: selectedWork.map((project, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                    "@type": "CreativeWork",
                    name: project.title,
                    description: project.summary,
                    keywords: project.stack.join(", "),
                    author: { "@id": `${siteConfig.canonicalBaseUrl}/#person` },
                    ...(project.href ? { url: project.href } : {}),
                },
            })),
        },
    },
];

const mainProjects = selectedWork.filter((project) => project.featured);
const otherProjects = selectedWork.filter((project) => !project.featured);

export default function WorkPage() {
    return (
        <ChapterLayout
            roman="II"
            title="WORK"
            chapterSlug="work"
            prev={{ label: "About", roman: "I", href: "/about/" }}
            next={{ label: "Thoughts", roman: "III", href: "/thoughts/" }}
        >
            <JsonLd data={workJsonLd} />
            <p className="mb-12 text-[1.15rem] leading-[1.72] sm:text-[1.22rem]">
                I have built software for healthcare, government, education,
                telecom, online stores, and finance. See{" "}
                <Link href="/services/" className="editorial-link">
                    what I can build for you
                </Link>
                .
            </p>

            <PageSection id="projects-heading" title="Main Projects" first>
                <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
                    {mainProjects.map((project) => (
                        <article key={project.id} className="py-7">
                            <h3 className="font-serif text-[1.32rem] leading-snug font-medium text-[var(--foreground)] sm:text-[1.46rem]">
                                {project.title}
                            </h3>
                            <p className="mt-1 font-serif text-sm tracking-[0.03em] text-[var(--ink-muted)]">
                                {project.context} · {project.period}
                            </p>
                            <p className="mt-3 text-[1.08rem] leading-[1.68] sm:text-[1.14rem]">
                                {project.summary}
                            </p>
                            <p className="mt-3 font-serif text-sm tracking-[0.03em] text-[var(--ink-muted)]">
                                {project.stack.join(" · ")}
                            </p>
                            {(project.href || project.essayHref) && (
                                <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2 font-serif text-base">
                                    {project.href && (
                                        <OutsideLink href={project.href}>
                                            {project.hrefLabel || project.href}{" "}
                                            <span aria-hidden="true">↗</span>
                                        </OutsideLink>
                                    )}
                                    {project.essayHref && (
                                        <Link
                                            href={project.essayHref}
                                            className="editorial-link"
                                            aria-label={`Read my notes about ${project.title}`}
                                        >
                                            Read my notes
                                        </Link>
                                    )}
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            </PageSection>

            <PageSection id="experience-heading" title="Experience">
                <div className="space-y-11">
                    {experiences.map((exp) => (
                        <article key={exp.id}>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif text-[1.28rem] leading-snug font-medium text-[var(--foreground)] sm:text-[1.4rem]">
                                    {exp.role},{" "}
                                    {exp.companyUrl ? (
                                        <OutsideLink href={exp.companyUrl}>
                                            {exp.company}
                                        </OutsideLink>
                                    ) : (
                                        exp.company
                                    )}
                                </h3>
                                <span className="font-serif text-sm text-[var(--ink-muted)]">
                                    {exp.period}
                                </span>
                            </div>
                            <p className="mt-0.5 font-serif text-sm text-[var(--ink-muted)]">
                                {exp.location}
                            </p>
                            <p className="mt-3 text-[1.08rem] leading-[1.65] sm:text-[1.14rem]">
                                {exp.summary}
                            </p>
                            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[1.04rem] leading-[1.6] marker:text-[var(--ink-muted)] sm:text-[1.08rem]">
                                {exp.highlights.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            </PageSection>

            <PageSection id="now-building-heading" title="Now Building">
                <CompactProjects items={activeProjects} />
            </PageSection>

            <PageSection id="more-projects-heading" title="More Projects">
                <CompactProjects items={otherProjects} />
            </PageSection>

            <HireCallout />

            <p className="mt-14 border-t border-[var(--rule)] pt-8 text-center font-serif text-base text-[var(--ink-muted)] sm:text-lg">
                Some client work is private. You can see my public code on{" "}
                <OutsideLink href="https://github.com/asifisme">
                    GitHub
                </OutsideLink>
                .
            </p>
        </ChapterLayout>
    );
}

function CompactProjects({
    items,
}: {
    items: readonly {
        id: string;
        title: string;
        context: string;
        summary: string;
        essayHref?: string;
    }[];
}) {
    return (
        <ul className="space-y-5">
            {items.map((item) => (
                <li
                    key={item.id}
                    className="grid grid-cols-1 gap-1 sm:grid-cols-[210px_1fr] sm:gap-6"
                >
                    <div>
                        <h3 className="font-serif text-[1.12rem] leading-snug font-medium text-[var(--foreground)] sm:text-[1.16rem]">
                            {item.title}
                        </h3>
                        <p className="font-serif text-sm text-[var(--ink-muted)]">
                            {item.context}
                        </p>
                    </div>
                    <p className="text-[1.06rem] leading-[1.6] sm:text-[1.1rem]">
                        {item.summary}
                        {item.essayHref && (
                            <>
                                {" "}
                                <Link
                                    href={item.essayHref}
                                    className="editorial-link whitespace-nowrap"
                                    aria-label={`Read my notes about ${item.title}`}
                                >
                                    Read my notes
                                </Link>
                            </>
                        )}
                    </p>
                </li>
            ))}
        </ul>
    );
}
