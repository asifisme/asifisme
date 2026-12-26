import type { Metadata } from "next";
import Link from "next/link";
import { ChapterLayout } from "@/components/ChapterLayout";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { JsonLd } from "@/components/JsonLd";
import { Portrait } from "@/components/Portrait";
import {
    LabelledRows,
    OutsideLink,
    PageSection,
} from "@/components/PageSection";
import {
    certifications,
    education,
    keyFacts,
    selectedWork,
    services,
    skillGroups,
    workshops,
} from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
    title: "About",
    description:
        "Meet Asif Faisal: Co-Founder of CloudSnow, full-stack programmer, and Finance and Banking graduate, based in Uttara, Dhaka.",
    path: "/about/",
    ogType: "profile",
    keywords: [
        "About Asif Faisal",
        "CloudSnow Co-Founder",
        "AI Agents Developer",
        "Full-Stack Programmer Bangladesh",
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
            <section
                aria-label="Biography"
                className="grid items-center gap-x-9 gap-y-5 text-[1.15rem] leading-[1.68] sm:grid-cols-[15.625rem_1fr] short:grid-cols-[10rem_1fr] short:items-start sm:text-[1.2rem]"
            >
                <Portrait className="mx-auto w-[13.125rem] sm:w-full" />
                <div className="space-y-4">
                    <p className="text-[1.35rem] leading-[1.45] text-[var(--foreground)] sm:text-[1.5rem]">
                        I&apos;m Asif, a full-stack programmer and{" "}
                        <span className="whitespace-nowrap">Co-Founder</span> of{" "}
                        <OutsideLink href="https://cloudsnow.ca">
                            CloudSnow
                        </OutsideLink>
                        , a software company based in Canada.
                    </p>
                    <p>
                        I studied Finance and Banking before I became a
                        programmer, so I understand both the code and the
                        business behind it.
                    </p>
                    <p>
                        I work from Uttara, Dhaka, with clients in Bangladesh
                        and abroad.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-1">
                        <a
                            href={`mailto:${siteConfig.email}`}
                            className="action is-main"
                        >
                            Email me
                        </a>
                        <Link href="/work/" className="action">
                            See my work
                        </Link>
                    </div>
                </div>
            </section>

            <dl
                aria-label="Key facts"
                className="mt-10 grid grid-cols-3 gap-x-4 border-y border-[var(--rule)] py-7 text-center sm:mt-12"
            >
                {keyFacts.map((fact) => (
                    <div
                        key={fact.label}
                        className="flex flex-col-reverse justify-end"
                    >
                        <dt className="mx-auto mt-1.5 max-w-[19ch] text-[0.98rem] leading-snug text-[var(--ink)]">
                            {fact.label}
                        </dt>
                        <dd className="font-serif text-[2.2rem] leading-none text-[var(--foreground)] sm:text-[2.9rem]">
                            {fact.value}
                        </dd>
                    </div>
                ))}
            </dl>

            <div className="mt-12">
                <PageSection id="services-heading" title="What I Do" first>
                    <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-3">
                        {services.map((service) => (
                            <div key={service.label}>
                                <dt className="font-serif text-[1.25rem] text-[var(--foreground)]">
                                    {service.label}
                                </dt>
                                <dd className="mt-1 text-[1.06rem] leading-[1.55]">
                                    {service.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </PageSection>
            </div>

            <PageSection id="projects-heading" title="Recent Projects">
                <ul className="space-y-4 text-[1.08rem] leading-[1.5] sm:text-[1.14rem]">
                    {selectedWork
                        .filter((project) => project.featured)
                        .slice(0, 4)
                        .map((project) => (
                            <li key={project.id}>
                                <span className="text-[var(--foreground)]">
                                    {project.title}
                                </span>
                                <span className="mt-0.5 block text-[0.98rem] text-[var(--ink-muted)]">
                                    {project.context}
                                </span>
                            </li>
                        ))}
                </ul>
                <p className="mt-6 text-[1.08rem]">
                    <Link href="/work/" className="editorial-link">
                        Read about each project
                    </Link>
                </p>
            </PageSection>

            <PageSection id="skills-heading" title="Skills">
                <LabelledRows
                    items={skillGroups.map((group) => ({
                        label: group.category,
                        value: group.items.join(", "),
                    }))}
                />
            </PageSection>

            <PageSection id="education-heading" title="Education">
                <div className="space-y-6 text-[1.08rem] leading-[1.6] sm:text-[1.14rem]">
                    {education.map((item) => (
                        <div key={item.institution}>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="font-serif font-medium text-[var(--foreground)]">
                                    {item.degree}
                                </h3>
                                <span className="font-serif text-sm text-[var(--ink-muted)]">
                                    {item.period}
                                </span>
                            </div>
                            <p>{item.institution}</p>
                            {item.note && (
                                <p className="text-[0.98rem] text-[var(--ink-muted)]">
                                    {item.note}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </PageSection>

            <PageSection id="teaching-heading" title="Teaching">
                {workshops.map((workshop) => (
                    <div
                        key={workshop.title}
                        className="text-[1.08rem] leading-[1.6] sm:text-[1.14rem]"
                    >
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <h3 className="font-serif font-medium text-[var(--foreground)]">
                                {workshop.title}
                            </h3>
                            <span className="font-serif text-sm text-[var(--ink-muted)]">
                                {workshop.period}
                            </span>
                        </div>
                        <p>{workshop.summary}</p>
                    </div>
                ))}
            </PageSection>

            <PageSection id="certificates-heading" title="Certificates">
                <ul className="space-y-4 text-[1.08rem] leading-[1.5] sm:text-[1.14rem]">
                    {certifications.map((cert) => (
                        <li key={cert.title}>
                            {cert.href ? (
                                <OutsideLink href={cert.href}>
                                    {cert.title}
                                </OutsideLink>
                            ) : (
                                <span className="text-[var(--foreground)]">
                                    {cert.title}
                                </span>
                            )}
                            <span className="mt-0.5 block text-[0.98rem] text-[var(--ink-muted)]">
                                {cert.issuer}
                            </span>
                        </li>
                    ))}
                </ul>
            </PageSection>

            <PageSection id="contact-heading" title="Contact">
                <p className="text-[1.15rem] leading-[1.7] sm:text-[1.22rem]">
                    Have a project or an idea? I would like to hear about it.
                </p>
                <div className="mt-5 mb-8 flex flex-wrap gap-3">
                    <a
                        href={`mailto:${siteConfig.email}`}
                        className="action is-main"
                    >
                        Email me
                    </a>
                    <Link href="/resume/" className="action">
                        See my resume
                    </Link>
                </div>
                <ul className="space-y-3.5 text-[1.05rem] sm:text-[1.12rem]">
                    <li className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="shrink-0 font-serif text-xs tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                            Based in
                        </span>
                        <span
                            aria-hidden="true"
                            className="toc-leader hidden opacity-45 sm:inline-block"
                        />
                        <span>{siteConfig.location}</span>
                    </li>
                    <li className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="shrink-0 font-serif text-xs tracking-[0.14em] text-[var(--ink-muted)] uppercase">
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
                            <span className="shrink-0 font-serif text-xs tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                                {social.label}
                            </span>
                            <span
                                aria-hidden="true"
                                className="toc-leader hidden opacity-45 sm:inline-block"
                            />
                            <OutsideLink href={social.href}>
                                {social.display}
                            </OutsideLink>
                        </li>
                    ))}
                </ul>
            </PageSection>
        </ChapterLayout>
    );
}
