import type { Metadata } from "next";
import { ChapterLayout } from "@/components/ChapterLayout";
import { JsonLd } from "@/components/JsonLd";
import { PrintResumeButton } from "@/components/PrintResumeButton";
import {
    certifications,
    education,
    experiences,
    resumeSummary,
    selectedWork,
    skillGroups,
    workshops,
} from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
    title: "Resume (CV) — AI Agents, Full-Stack Engineer & CloudSnow Co-Founder",
    description:
        "Curriculum vitae of Asif Faisal — Co-Founder of CloudSnow and Full-Stack / Backend & AI Agents Engineer specializing in Python, Django, FastAPI, Rust, Go, Next.js, agentic workflows, multi-tenant SaaS, and financial platforms.",
    path: "/resume/",
    ogType: "profile",
    keywords: [
        "Asif Faisal Resume",
        "Asif Faisal CV",
        "AI Agents Engineer Resume",
        "Full-Stack Software Developer Resume",
        "Backend Engineer CV Python Django Rust",
    ],
});

const resumeBreadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resume", path: "/resume/" },
]);

export default function ResumePage() {
    return (
        <ChapterLayout
            roman="V"
            title="RESUME"
            chapterSlug="resume"
            wide
            hideChapterHeaderOnPrint
            prev={{ label: "Archive", roman: "IV", href: "/archive/" }}
        >
            <JsonLd data={resumeBreadcrumbJsonLd} />
            {/* On-screen print utility row */}
            <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--rule)] py-4">
                <p className="font-serif text-sm italic text-[var(--ink-muted)]">
                    Formatted for crisp A4 black-on-white printing via your
                    browser&apos;s Print dialog.
                </p>
                <PrintResumeButton />
            </div>

            <article className="resume-sheet space-y-9 print:space-y-4">
                {/* CV Masthead */}
                <header className="border-b border-[var(--rule)] pb-6 print:pb-3">
                    <h2 className="font-display text-3xl leading-tight tracking-[0.06em] uppercase sm:text-4xl print:font-serif print:text-2xl print:font-bold print:tracking-[0.04em]">
                        {siteConfig.name}
                    </h2>
                    <p className="mt-1.5 font-serif text-lg font-medium sm:text-xl print:mt-0.5 print:text-sm">
                        {siteConfig.subtitle} · {siteConfig.availability}
                    </p>
                    <p className="mt-2 break-words font-serif text-sm text-[var(--ink-muted)] sm:text-base print:mt-1 print:text-[9.5pt]">
                        <span>{siteConfig.location}</span>
                        <span aria-hidden="true"> · </span>
                        <a
                            href={`mailto:${siteConfig.email}`}
                            className="editorial-link print:no-underline"
                        >
                            {siteConfig.email}
                        </a>
                        <span aria-hidden="true"> · </span>
                        <a
                            href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}
                            className="editorial-link print:no-underline"
                        >
                            {siteConfig.phone}
                        </a>
                    </p>
                    <p className="mt-1 font-serif text-sm text-[var(--ink-muted)] print:text-[9.5pt]">
                        {siteConfig.socials.map((social, idx) => (
                            <span key={social.label}>
                                {idx > 0 && <span aria-hidden="true"> · </span>}
                                <a
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="editorial-link print:no-underline"
                                >
                                    {social.display}
                                </a>
                            </span>
                        ))}
                    </p>
                </header>

                {/* Summary */}
                <section aria-labelledby="cv-summary">
                    <h3
                        id="cv-summary"
                        className="mb-3 font-serif text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)] print:mb-1.5 print:border-b print:border-[#cccccc] print:pb-0.5 print:text-[9pt] print:font-semibold"
                    >
                        Summary
                    </h3>
                    <p className="text-[1.08rem] leading-[1.72] print:text-[10pt] print:leading-[1.45]">
                        {resumeSummary}
                    </p>
                </section>

                {/* Experience */}
                <section
                    aria-labelledby="cv-experience"
                    className="border-t border-[var(--rule)] pt-7 print:border-t-0 print:pt-1"
                >
                    <h3
                        id="cv-experience"
                        className="mb-5 font-serif text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)] print:mb-2 print:border-b print:border-[#cccccc] print:pb-0.5 print:text-[9pt] print:font-semibold"
                    >
                        Experience
                    </h3>

                    <div className="space-y-8 print:space-y-3.5">
                        {experiences.map((exp) => (
                            <div key={exp.id} className="print-avoid-break">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                                    <h4 className="font-serif text-[1.22rem] leading-snug font-medium print:text-[11pt] print:font-bold">
                                        {exp.role}{" "}
                                        <span className="font-normal text-[var(--ink-muted)]">
                                            — {exp.company}
                                        </span>
                                    </h4>
                                    <span className="font-serif text-sm text-[var(--ink-muted)] print:text-[9.5pt]">
                                        {exp.period}
                                    </span>
                                </div>
                                <p className="mb-2.5 font-serif text-sm italic text-[var(--ink-muted)] print:mb-1 print:text-[9.5pt]">
                                    {exp.location}
                                </p>
                                <ul className="space-y-1.5 text-[1.02rem] leading-[1.64] print:space-y-0.5 print:text-[9.5pt] print:leading-[1.4]">
                                    {exp.highlights.map((bullet) => (
                                        <li
                                            key={bullet}
                                            className="flex gap-2.5"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="select-none text-[var(--ink-muted)]"
                                            >
                                                —
                                            </span>
                                            <span>{bullet}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Selected Systems */}
                <section
                    aria-labelledby="cv-projects"
                    className="border-t border-[var(--rule)] pt-7 print:border-t-0 print:pt-1"
                >
                    <h3
                        id="cv-projects"
                        className="mb-5 font-serif text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)] print:mb-2 print:border-b print:border-[#cccccc] print:pb-0.5 print:text-[9pt] print:font-semibold"
                    >
                        Selected Systems
                    </h3>

                    <div className="space-y-5 print:space-y-2">
                        {selectedWork
                            .filter((project) => project.resumeFeatured)
                            .map((project) => (
                                <div
                                    key={project.id}
                                    className="print-avoid-break"
                                >
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                                        <h4 className="font-serif text-[1.12rem] font-medium print:text-[10.5pt] print:font-bold">
                                            {project.title}
                                        </h4>
                                        <span className="font-serif text-xs text-[var(--ink-muted)] print:text-[9pt]">
                                            {project.stack
                                                .slice(0, 5)
                                                .join(" · ")}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-[1rem] leading-[1.62] print:mt-0.5 print:text-[9.5pt] print:leading-[1.4]">
                                        {project.impact} {project.summary}
                                    </p>
                                </div>
                            ))}
                    </div>
                </section>

                {/* Technical Skills */}
                <section
                    aria-labelledby="cv-skills"
                    className="print-avoid-break border-t border-[var(--rule)] pt-7 print:border-t-0 print:pt-1"
                >
                    <h3
                        id="cv-skills"
                        className="mb-4 font-serif text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)] print:mb-2 print:border-b print:border-[#cccccc] print:pb-0.5 print:text-[9pt] print:font-semibold"
                    >
                        Technical Skills
                    </h3>

                    <dl className="space-y-2.5 text-[1.02rem] leading-[1.6] print:space-y-1 print:text-[9.5pt] print:leading-[1.4]">
                        {skillGroups.map((group) => (
                            <div
                                key={group.category}
                                className="grid grid-cols-1 gap-0.5 sm:grid-cols-[165px_1fr] sm:gap-4 print:grid-cols-[135px_1fr]"
                            >
                                <dt className="font-serif font-medium italic">
                                    {group.category}
                                </dt>
                                <dd>{group.items.join(", ")}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                {/* Education, Teaching & Certifications */}
                <section
                    aria-labelledby="cv-education"
                    className="print-avoid-break border-t border-[var(--rule)] pt-7 print:border-t-0 print:pt-1"
                >
                    <h3
                        id="cv-education"
                        className="mb-4 font-serif text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)] print:mb-2 print:border-b print:border-[#cccccc] print:pb-0.5 print:text-[9pt] print:font-semibold"
                    >
                        Education, Teaching &amp; Certifications
                    </h3>

                    <div className="space-y-4 print:space-y-2">
                        {education.map((item) => (
                            <div key={item.institution}>
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                                    <h4 className="font-serif text-[1.12rem] font-medium print:text-[10.5pt] print:font-bold">
                                        {item.degree}
                                    </h4>
                                    <span className="font-serif text-sm text-[var(--ink-muted)] print:text-[9.5pt]">
                                        {item.period}
                                    </span>
                                </div>
                                <p className="font-serif text-base italic text-[var(--ink-muted)] print:text-[9.5pt]">
                                    {item.institution} · {item.location}
                                </p>
                            </div>
                        ))}

                        {workshops.map((workshop) => (
                            <div key={workshop.title}>
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                                    <h4 className="font-serif text-[1.08rem] font-medium print:text-[10pt] print:font-bold">
                                        {workshop.title}
                                    </h4>
                                    <span className="font-serif text-sm text-[var(--ink-muted)] print:text-[9.5pt]">
                                        {workshop.period}
                                    </span>
                                </div>
                                <p className="font-serif text-sm italic text-[var(--ink-muted)] print:text-[9.5pt]">
                                    {workshop.organization} ·{" "}
                                    {workshop.location}
                                </p>
                                <p className="mt-0.5 text-[0.98rem] leading-[1.58] print:text-[9.5pt] print:leading-[1.38]">
                                    {workshop.summary}
                                </p>
                            </div>
                        ))}

                        <ul className="space-y-1.5 pt-1 text-[1rem] leading-[1.6] print:space-y-0.5 print:text-[9.5pt] print:leading-[1.4]">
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
                                                className="editorial-link font-medium print:no-underline"
                                            >
                                                {cert.title}
                                            </a>
                                        ) : (
                                            <span className="font-medium">
                                                {cert.title}
                                            </span>
                                        )}
                                        <span className="text-[var(--ink-muted)]">
                                            {" "}
                                            · {cert.issuer}
                                            {cert.period
                                                ? ` (${cert.period})`
                                                : ""}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            </article>
        </ChapterLayout>
    );
}
