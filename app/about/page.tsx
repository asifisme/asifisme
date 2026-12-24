import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChapterLayout } from "@/components/ChapterLayout";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { JsonLd } from "@/components/JsonLd";
import {
    certifications,
    education,
    interests,
    skillGroups,
    workshops,
} from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import portraitImg from "@/public/asif.jpeg";

export const metadata: Metadata = buildPageMetadata({
    title: "About — Tech Founder, AI Agents & Full-Stack Engineer",
    description:
        "Meet Asif Faisal — Co-Founder of CloudSnow, Full-Stack & AI Agents Software Engineer, and Finance & Banking graduate building agentic workflows, SaaS platforms, and financial systems.",
    path: "/about/",
    ogType: "profile",
    keywords: [
        "About Asif Faisal",
        "CloudSnow Co-Founder",
        "AI Agents Developer",
        "Finance and Banking Software Engineer",
        "JUST Alumni Developer",
        "Full-Stack Engineer Bangladesh",
    ],
});

const aboutJsonLd = [
    buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "About", path: "/about/" },
    ]),
    {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: `${siteConfig.canonicalBaseUrl}/about/`,
        name: `About ${siteConfig.name}`,
        mainEntity: {
            "@id": `${siteConfig.canonicalBaseUrl}/#person`,
        },
    },
];

export default function AboutPage() {
    return (
        <ChapterLayout
            roman="I"
            title="ABOUT"
            chapterSlug="about"
            next={{ label: "Work", roman: "II", href: "/work/" }}
        >
            <JsonLd data={aboutJsonLd} />
            {/* Opening Narrative with Floated Monochrome Portrait & Two-Line Drop Cap */}
            <section
                aria-label="Biography"
                className="flow-root text-[1.15rem] leading-[1.76] sm:text-[1.22rem]"
            >
                <figure className="mx-auto mb-6 aspect-square w-[156px] overflow-hidden rounded-sm border border-[var(--border)] shadow-[0_12px_36px_rgba(0,0,0,0.75)] ring-1 ring-[var(--foreground)]/10 sm:float-left sm:mx-0 sm:mt-1.5 sm:mr-6 sm:mb-2 sm:w-[168px]">
                    <Image
                        src={portraitImg}
                        alt="Portrait of Asif Faisal"
                        width={336}
                        height={336}
                        priority
                        unoptimized
                        className="h-full w-full object-cover object-top grayscale contrast-[1.04] brightness-[0.88]"
                    />
                </figure>

                <p className="drop-cap mb-6">
                    Hey! I&apos;m Asif Faisal, a programmer, entrepreneur, and
                    Finance &amp; Banking graduate from Jashore University of
                    Science and Technology (JUST), based in Uttara, Dhaka,
                    Bangladesh. I build resilient web platforms, distributed
                    backend services, and financial systems designed for
                    clarity, integrity, and lasting value.
                </p>

                <p className="mb-6">
                    Alongside my software engineering career, I co-founded and
                    remotely manage{" "}
                    <a
                        href="https://cloudsnow.ca"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link font-medium"
                    >
                        CloudSnow
                    </a>
                    , a Canada-based software development and technology
                    solutions company focused on AI agents, business automation,
                    SaaS platforms, e-commerce solutions, and digital
                    transformation. Across my{" "}
                    <Link href="/work/" className="editorial-link">
                        production work
                    </Link>{" "}
                    at CloudSnow, Exoveon Ltd., and Miicon Solutions, I have
                    delivered double-entry accounting ledgers, bilingual
                    government leasing portals, healthcare mobile APIs and CRMs,
                    multi-tenant SaaS commerce suites, and telecom analytics
                    workspaces.
                </p>

                <p className="mb-6">
                    A major chapter of my engineering work focuses on{" "}
                    <strong className="font-semibold">
                        AI &amp; AI Agents development
                    </strong>
                    . My path into agentic systems grew directly out of
                    production backend engineering—starting with asynchronous
                    Llama and NLP customer-feedback triage pipelines and
                    evolving into multi-step, tool-calling AI agents and
                    business automation workflows at CloudSnow. Rather than
                    shipping fragile prompt wrappers, I architect AI agents like
                    distributed backend services: enforcing typed JSON-schema
                    tool contracts, bounded state machines, tenant-scoped RAG
                    retrieval, async queue isolation, and confidence-gated
                    human-in-the-loop escalation so autonomous workflows remain
                    auditable and safe around real customer and financial data.
                </p>

                <p className="mb-6">
                    Combining Finance and Banking with systems engineering also
                    keeps me close to teaching and community building. In 2025,
                    I facilitated a two-day{" "}
                    <strong className="font-semibold">
                        FinTech Workshop for 30+ MBA students
                    </strong>{" "}
                    at JUST&apos;s Department of Finance and Banking, exploring
                    digital ledger financial services and technology-driven
                    financial transformation. I am also helping build{" "}
                    <strong className="font-semibold">
                        Startup School JUST
                    </strong>{" "}
                    for my alma mater&apos;s entrepreneurship community.
                </p>

                <p>
                    Day to day, I reach for Python, Django, FastAPI, TypeScript,
                    React, and Next.js while exploring Rust, Go, and MCP agent
                    tooling for performance-sensitive services. You can inspect
                    my code on{" "}
                    <a
                        href="https://github.com/asifisme"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link"
                    >
                        GitHub
                    </a>
                    , connect on{" "}
                    <a
                        href="https://www.linkedin.com/in/asifisme"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link"
                    >
                        LinkedIn
                    </a>
                    , read architectural deep-dives in{" "}
                    <Link href="/thoughts/" className="editorial-link">
                        Thoughts
                    </Link>
                    , or view my print-ready{" "}
                    <Link href="/resume/" className="editorial-link">
                        Resume
                    </Link>
                    .
                </p>
            </section>

            {/* Craft & Tools */}
            <section
                aria-labelledby="tools-craft-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="tools-craft-heading"
                    className="mb-6 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Tools &amp; Craft
                </h2>

                <dl className="space-y-4 text-[1.08rem] leading-[1.68] sm:text-[1.14rem]">
                    {skillGroups.map((group) => (
                        <div
                            key={group.category}
                            className="grid grid-cols-1 gap-1 sm:grid-cols-[170px_1fr] sm:gap-5"
                        >
                            <dt className="font-serif font-medium italic">
                                {group.category}
                            </dt>
                            <dd className="font-serif">
                                {group.items.join(", ")}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>

            {/* Teaching & Workshops */}
            <section
                aria-labelledby="teaching-workshops-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="teaching-workshops-heading"
                    className="mb-6 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Teaching &amp; Workshops
                </h2>

                <div className="space-y-5 text-[1.08rem] leading-[1.68] sm:text-[1.14rem]">
                    {workshops.map((workshop) => (
                        <article key={workshop.title}>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif font-medium">
                                    {workshop.title}
                                </h3>
                                <span className="font-serif text-sm text-[var(--ink-muted)]">
                                    {workshop.period}
                                </span>
                            </div>
                            <p className="font-serif italic text-[var(--ink-muted)]">
                                {workshop.organization} · {workshop.location}
                            </p>
                            <p className="mt-2">{workshop.summary}</p>
                        </article>
                    ))}
                </div>
            </section>

            {/* Education & Credentials */}
            <section
                aria-labelledby="education-credentials-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="education-credentials-heading"
                    className="mb-6 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Education &amp; Certifications
                </h2>

                <div className="space-y-6 text-[1.08rem] leading-[1.68] sm:text-[1.14rem]">
                    {education.map((item) => (
                        <div key={item.institution}>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif font-medium">
                                    {item.degree}
                                </h3>
                                <span className="font-serif text-sm text-[var(--ink-muted)]">
                                    {item.period}
                                </span>
                            </div>
                            <p className="font-serif italic text-[var(--ink-muted)]">
                                {item.institution} · {item.location}
                            </p>
                            {item.note && (
                                <p className="mt-1 text-[0.98rem] text-[var(--ink-muted)]">
                                    {item.note}
                                </p>
                            )}
                        </div>
                    ))}

                    <ul className="space-y-3.5 pt-2">
                        {certifications.map((cert) => (
                            <li key={cert.title} className="flex gap-3">
                                <span
                                    aria-hidden="true"
                                    className="select-none text-[var(--ink-muted)]"
                                >
                                    —
                                </span>
                                <div>
                                    {cert.href ? (
                                        <a
                                            href={cert.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="editorial-link font-medium"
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
                                        {cert.period ? ` (${cert.period})` : ""}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Beyond Code */}
            <section
                aria-labelledby="interests-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="interests-heading"
                    className="mb-6 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Interests
                </h2>

                <dl className="space-y-3.5 text-[1.06rem] leading-[1.68] sm:text-[1.12rem]">
                    {interests.map((interest) => (
                        <div
                            key={interest.title}
                            className="grid grid-cols-1 gap-1 sm:grid-cols-[200px_1fr] sm:gap-5"
                        >
                            <dt className="font-serif font-medium italic">
                                {interest.title}
                            </dt>
                            <dd>{interest.description}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            {/* Correspondence / Elsewhere */}
            <section
                aria-labelledby="elsewhere-heading"
                className="mt-14 border-t border-[var(--rule)] pt-10"
            >
                <h2
                    id="elsewhere-heading"
                    className="mb-6 font-serif text-sm tracking-[0.16em] uppercase text-[var(--ink-muted)]"
                >
                    Elsewhere &amp; Correspondence
                </h2>

                <ul className="space-y-3.5 text-[1.05rem] sm:text-[1.12rem]">
                    <li className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="shrink-0 font-serif text-xs tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                            Email
                        </span>
                        <span
                            aria-hidden="true"
                            className="toc-leader hidden opacity-45 sm:inline-block"
                        />
                        <span className="inline-flex min-w-0 flex-wrap items-baseline">
                            <a
                                href={`mailto:${siteConfig.email}`}
                                className="editorial-link break-all sm:break-normal"
                            >
                                {siteConfig.email}
                            </a>
                            <CopyEmailButton email={siteConfig.email} />
                        </span>
                    </li>

                    {siteConfig.socials.map((social) => (
                        <li
                            key={social.label}
                            className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
                        >
                            <span className="shrink-0 font-serif text-xs tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                                {social.label}
                            </span>
                            <span
                                aria-hidden="true"
                                className="toc-leader hidden opacity-45 sm:inline-block"
                            />
                            <a
                                href={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="editorial-link"
                            >
                                {social.display}
                            </a>
                        </li>
                    ))}
                </ul>
            </section>
        </ChapterLayout>
    );
}
