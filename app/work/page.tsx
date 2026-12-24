import type { Metadata } from "next";
import Link from "next/link";
import { ChapterLayout } from "@/components/ChapterLayout";
import { JsonLd } from "@/components/JsonLd";
import {
    activeProjects,
    experiences,
    selectedWork,
    workshops,
} from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
    title: "Work & Ventures — CloudSnow, AI Agents, SaaS & Backend Systems",
    description:
        "Selected engineering portfolio of Asif Faisal: CloudSnow ventures, production AI agents and LLM workflows, multi-tenant SaaS e-commerce, double-entry accounting ledgers, bilingual GovTech portals, Rust microservices, and healthcare APIs.",
    path: "/work/",
    keywords: [
        "Asif Faisal Projects",
        "CloudSnow SaaS Portfolio",
        "AI Agents Production Engineering",
        "Multi-Tenant SaaS Architecture",
        "Double-Entry Accounting Engine",
        "Backend Software Developer Portfolio",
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
        name: `Work & Production Systems — ${siteConfig.name}`,
        description:
            "Production software platforms, SaaS ventures, and distributed backend systems engineered by Asif Faisal.",
        author: { "@id": `${siteConfig.canonicalBaseUrl}/#person` },
        mainEntity: {
            "@type": "ItemList",
            itemListElement: selectedWork.map((project, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                    "@type": "SoftwareApplication",
                    name: project.title,
                    applicationCategory: project.context,
                    operatingSystem: "Web / Cloud",
                    description: project.summary,
                    author: { "@id": `${siteConfig.canonicalBaseUrl}/#person` },
                    ...(project.href ? { url: project.href } : {}),
                },
            })),
        },
    },
];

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
            {/* Opening Epigraph */}
            <p className="mb-12 text-[1.15rem] leading-[1.76] sm:text-[1.22rem]">
                As Co-Founder of{" "}
                <a
                    href="https://cloudsnow.ca"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link font-medium"
                >
                    CloudSnow
                </a>{" "}
                and a full-stack engineer, my work spans production AI agents
                and workflow automation, multi-tenant SaaS platforms, bilingual
                public-sector portals, healthcare mobile APIs and CRMs, telecom
                analytics workspaces, and double-entry financial ledgers.
            </p>

            {/* Selected Shipped Systems */}
            <section aria-labelledby="selected-systems-heading">
                <h2
                    id="selected-systems-heading"
                    className="mb-2 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Selected Systems
                </h2>

                <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
                    {selectedWork.map((project) => (
                        <article key={project.id} className="py-8">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif text-[1.32rem] leading-snug font-medium sm:text-[1.46rem]">
                                    {project.title}
                                </h3>
                                <p className="font-serif text-sm tracking-[0.04em] text-[var(--ink-muted)]">
                                    {project.period} · {project.context}
                                </p>
                            </div>

                            <p className="mt-3 text-[1.08rem] leading-[1.72] sm:text-[1.14rem]">
                                {project.summary}
                            </p>

                            <p className="mt-2.5 text-[1.02rem] leading-[1.65] italic sm:text-[1.08rem]">
                                {project.impact}
                            </p>

                            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                                <p className="font-serif text-sm tracking-[0.03em] text-[var(--ink-muted)]">
                                    {project.stack.join(" · ")}
                                </p>
                                {(project.href || project.essayHref) && (
                                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-serif text-sm">
                                        {project.href && (
                                            <a
                                                href={project.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="editorial-link"
                                            >
                                                {project.hrefLabel ||
                                                    project.href}{" "}
                                                ↗
                                            </a>
                                        )}
                                        {project.href && project.essayHref && (
                                            <span
                                                aria-hidden="true"
                                                className="text-[var(--ink-muted)] opacity-50"
                                            >
                                                ·
                                            </span>
                                        )}
                                        {project.essayHref && (
                                            <Link
                                                href={project.essayHref}
                                                className="editorial-link"
                                            >
                                                {project.essayLabel ||
                                                    "Architecture notes"}
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Currently Building / Active Initiatives */}
            <section
                aria-labelledby="currently-building-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="currently-building-heading"
                    className="mb-2 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Currently Building
                </h2>

                <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
                    {activeProjects.map((project) => (
                        <article key={project.id} className="py-7">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif text-[1.24rem] leading-snug font-medium sm:text-[1.36rem]">
                                    {project.title}
                                </h3>
                                <p className="font-serif text-sm italic text-[var(--ink-muted)]">
                                    {project.status}
                                </p>
                            </div>

                            <p className="mt-1 font-serif text-sm text-[var(--ink-muted)]">
                                {project.context}
                            </p>

                            <p className="mt-2.5 text-[1.06rem] leading-[1.7] sm:text-[1.12rem]">
                                {project.summary}
                            </p>

                            <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                                <p className="font-serif text-sm tracking-[0.03em] text-[var(--ink-muted)]">
                                    {project.stack.join(" · ")}
                                </p>
                                {(project.href || project.essayHref) && (
                                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-serif text-sm">
                                        {project.href && (
                                            <a
                                                href={project.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="editorial-link"
                                            >
                                                {project.hrefLabel ||
                                                    project.href}{" "}
                                                ↗
                                            </a>
                                        )}
                                        {project.href && project.essayHref && (
                                            <span
                                                aria-hidden="true"
                                                className="text-[var(--ink-muted)] opacity-50"
                                            >
                                                ·
                                            </span>
                                        )}
                                        {project.essayHref && (
                                            <Link
                                                href={project.essayHref}
                                                className="editorial-link"
                                            >
                                                {project.essayLabel ||
                                                    "Architecture notes"}
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Career Chronicle */}
            <section
                aria-labelledby="experience-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="experience-heading"
                    className="mb-8 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Career Chronicle
                </h2>

                <div className="space-y-12">
                    {experiences.map((exp) => (
                        <article key={exp.id}>
                            <header className="mb-3">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                    <h3 className="font-serif text-[1.28rem] leading-snug font-medium sm:text-[1.4rem]">
                                        {exp.role}
                                    </h3>
                                    <span className="font-serif text-sm text-[var(--ink-muted)]">
                                        {exp.period}
                                    </span>
                                </div>
                                <p className="font-serif text-base italic text-[var(--ink-muted)]">
                                    {exp.companyUrl ? (
                                        <a
                                            href={exp.companyUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="editorial-link not-italic"
                                        >
                                            {exp.company}
                                        </a>
                                    ) : (
                                        exp.company
                                    )}{" "}
                                    · {exp.location}
                                </p>
                            </header>

                            <p className="mb-4 text-[1.08rem] leading-[1.7] sm:text-[1.14rem]">
                                {exp.summary}
                            </p>

                            <ul className="space-y-2.5 text-[1.04rem] leading-[1.68] sm:text-[1.08rem]">
                                {exp.highlights.map((item) => (
                                    <li key={item} className="flex gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="select-none text-[var(--ink-muted)]"
                                        >
                                            —
                                        </span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            </section>

            {/* Speaking & Workshops */}
            <section
                aria-labelledby="workshops-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="workshops-heading"
                    className="mb-6 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Teaching &amp; Workshops
                </h2>

                <div className="space-y-6">
                    {workshops.map((workshop) => (
                        <article key={workshop.title}>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif text-[1.2rem] font-medium">
                                    {workshop.title}
                                </h3>
                                <span className="font-serif text-sm text-[var(--ink-muted)]">
                                    {workshop.period}
                                </span>
                            </div>
                            <p className="font-serif text-sm italic text-[var(--ink-muted)]">
                                {workshop.organization} · {workshop.location}
                            </p>
                            <p className="mt-2 text-[1.06rem] leading-[1.7]">
                                {workshop.summary}
                            </p>
                        </article>
                    ))}
                </div>
            </section>

            {/* Open Source, Code & Verifiable Proof */}
            <section
                aria-labelledby="verification-code-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="verification-code-heading"
                    className="mb-4 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Open Source &amp; Public Proof
                </h2>
                <p className="text-[1.06rem] leading-[1.74] sm:text-[1.12rem]">
                    Many enterprise platforms above operate under client NDAs;
                    their underlying system designs are documented in{" "}
                    <Link href="/thoughts/" className="editorial-link">
                        Thoughts
                    </Link>
                    . For public code, live deployments, and company work,
                    explore{" "}
                    <a
                        href="https://github.com/asifisme"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link"
                    >
                        github.com/asifisme
                    </a>
                    , this portfolio&apos;s{" "}
                    <a
                        href={siteConfig.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link"
                    >
                        open-source repository
                    </a>
                    ,{" "}
                    <a
                        href="https://cloudsnow.ca"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link"
                    >
                        cloudsnow.ca
                    </a>
                    , and the live{" "}
                    <a
                        href="https://market.zppabna.gov.bd"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link"
                    >
                        Zila Parishad Pabna portal
                    </a>
                    .
                </p>
            </section>

            {/* Printable CV Cross-Reference */}
            <p className="mt-14 border-t border-[var(--rule)] pt-8 text-center font-serif text-base italic text-[var(--ink-muted)] sm:text-lg">
                For a formal, print-ready curriculum vitae, see the{" "}
                <Link href="/resume/" className="editorial-link not-italic">
                    Resume
                </Link>{" "}
                chapter.
            </p>
        </ChapterLayout>
    );
}
