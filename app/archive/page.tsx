import type { Metadata } from "next";
import Link from "next/link";
import { ChapterLayout } from "@/components/ChapterLayout";
import { JsonLd } from "@/components/JsonLd";
import {
    archiveEditions,
    certifications,
    colophonItems,
    milestones,
    systemExperiments,
} from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { withBasePath } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
    title: "Archive — Editions, Systems Experiments & Milestones",
    description:
        "Portfolio edition archive, technical colophon, systems experiments, and engineering milestones of Asif Faisal.",
    path: "/archive/",
    keywords: [
        "Asif Faisal Archive",
        "Developer Portfolio Colophon",
        "Systems Engineering Experiments",
    ],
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
            <p className="mb-12 text-[1.14rem] leading-[1.76] sm:text-[1.2rem]">
                A ledger of how this corner of the web has evolved—recording
                each portfolio edition, systems experiments, the craft choices
                behind it, and key milestones along the way.
            </p>

            {/* Site Editions */}
            <section aria-labelledby="editions-heading">
                <h2
                    id="editions-heading"
                    className="mb-2 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Site Editions
                </h2>

                <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
                    {archiveEditions.map((edition) => (
                        <article key={edition.version} className="py-7">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif text-[1.32rem] leading-snug font-medium sm:text-[1.45rem]">
                                    <span>{edition.version}</span>
                                    <span
                                        aria-hidden="true"
                                        className="mx-2 text-[var(--ink-muted)]"
                                    >
                                        —
                                    </span>
                                    <span>{edition.title}</span>
                                </h3>
                                <span className="font-serif text-sm text-[var(--ink-muted)]">
                                    {edition.year}
                                    {edition.current ? " · Current" : ""}
                                </span>
                            </div>

                            <p className="mt-3 text-[1.08rem] leading-[1.72] sm:text-[1.14rem]">
                                {edition.summary}
                            </p>

                            <ul className="mt-3.5 space-y-1.5 text-[1.02rem] leading-[1.65] text-[var(--ink-muted)]">
                                {edition.details.map((detail) => (
                                    <li key={detail} className="flex gap-2.5">
                                        <span
                                            aria-hidden="true"
                                            className="select-none"
                                        >
                                            —
                                        </span>
                                        <span>{detail}</span>
                                    </li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            </section>

            {/* Systems & Experiments */}
            <section
                aria-labelledby="experiments-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="experiments-heading"
                    className="mb-2 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Systems &amp; Experiments
                </h2>

                <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
                    {systemExperiments.map((exp) => (
                        <article key={exp.id} className="py-6">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif text-[1.2rem] leading-snug font-medium sm:text-[1.3rem]">
                                    {exp.title}
                                </h3>
                                <span className="font-serif text-sm text-[var(--ink-muted)]">
                                    {exp.period}
                                </span>
                            </div>
                            <p className="mt-2 text-[1.04rem] leading-[1.68] sm:text-[1.1rem]">
                                {exp.summary}
                            </p>
                            <p className="mt-2 font-serif text-sm tracking-[0.03em] text-[var(--ink-muted)]">
                                {exp.stack.join(" · ")}
                            </p>
                        </article>
                    ))}
                </div>
            </section>

            {/* Colophon */}
            <section
                aria-labelledby="colophon-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="colophon-heading"
                    className="mb-6 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Colophon
                </h2>

                <dl className="space-y-4 text-[1.08rem] leading-[1.68] sm:text-[1.14rem]">
                    {colophonItems.map((item) => (
                        <div
                            key={item.label}
                            className="grid grid-cols-1 gap-1 sm:grid-cols-[140px_1fr] sm:gap-5"
                        >
                            <dt className="font-serif font-medium italic">
                                {item.label}
                            </dt>
                            <dd className="font-serif">{item.value}</dd>
                        </div>
                    ))}
                </dl>

                <p className="mt-6 text-[1.04rem] italic text-[var(--ink-muted)]">
                    Backend and system design notes are archived in{" "}
                    <Link href="/thoughts/" className="editorial-link not-italic">
                        Thoughts
                    </Link>{" "}
                    and syndicated via a static{" "}
                    <a
                        href={withBasePath("/feed.xml")}
                        className="editorial-link not-italic"
                    >
                        RSS 2.0 feed
                    </a>
                    .
                </p>
            </section>

            {/* Milestones & Credentials Log */}
            <section
                aria-labelledby="milestones-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="milestones-heading"
                    className="mb-6 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Milestones &amp; Credentials
                </h2>

                <ol className="space-y-5 text-[1.06rem] leading-[1.68] sm:text-[1.12rem]">
                    {milestones.map((entry) => (
                        <li
                            key={`${entry.year}-${entry.title}`}
                            className="grid grid-cols-1 gap-1 sm:grid-cols-[72px_1fr] sm:gap-5"
                        >
                            <time
                                dateTime={entry.year}
                                className="font-serif text-sm tracking-[0.06em] text-[var(--ink-muted)] sm:pt-1"
                            >
                                {entry.year}
                            </time>
                            <div>
                                <p className="font-medium">{entry.title}</p>
                                <p className="text-[0.98rem] text-[var(--ink-muted)]">
                                    {entry.detail}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>

                <div className="mt-8 border-t border-[var(--rule)] pt-6">
                    <h3 className="mb-3 font-serif text-xs tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                        Verified Certificates
                    </h3>
                    <ul className="space-y-2 text-[1.02rem] leading-[1.65]">
                        {certifications.map((cert) => (
                            <li key={cert.title} className="flex gap-2.5">
                                <span
                                    aria-hidden="true"
                                    className="select-none text-[var(--ink-muted)]"
                                >
                                    —
                                </span>
                                <span>
                                    {cert.href ? (
                                        <a
                                            href={cert.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="editorial-link"
                                        >
                                            {cert.title}
                                        </a>
                                    ) : (
                                        cert.title
                                    )}{" "}
                                    <span className="text-[var(--ink-muted)]">
                                        ({cert.issuer})
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </ChapterLayout>
    );
}
