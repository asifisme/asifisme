import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChapterLayout } from "@/components/ChapterLayout";
import { HireCallout } from "@/components/HireCallout";
import { HireMe } from "@/components/HireMe";
import { JsonLd } from "@/components/JsonLd";
import {
    LabelledRows,
    OutsideLink,
    PageSection,
} from "@/components/PageSection";
import { selectedWork } from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { getService, SERVICES, serviceHref } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";
import { getEssayBySlug } from "@/lib/thoughts";

interface ServicePageProps {
    params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
    return SERVICES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
    params,
}: ServicePageProps): Promise<Metadata> {
    const service = getService((await params).slug);
    if (!service) return {};
    return buildPageMetadata({
        title: service.seoTitle,
        description: service.description,
        path: serviceHref(service.slug),
    });
}

export default async function ServicePage({ params }: ServicePageProps) {
    const service = getService((await params).slug);
    if (!service) notFound();

    const path = serviceHref(service.slug);
    const url = `${siteConfig.canonicalBaseUrl}${path}`;
    const projects = selectedWork.filter(({ id }) =>
        service.projects.includes(id)
    );
    const notes = service.notes
        .map(getEssayBySlug)
        .filter((note) => note !== undefined);
    const others = SERVICES.filter(({ slug }) => slug !== service.slug);

    return (
        <ChapterLayout
            title={service.heading}
            longTitle
            topBackHref="/services/"
            topBackLabel="Services"
        >
            <JsonLd
                data={[
                    buildBreadcrumbJsonLd([
                        { name: "Home", path: "/" },
                        { name: "Services", path: "/services/" },
                        { name: service.name, path },
                    ]),
                    {
                        "@context": "https://schema.org",
                        "@type": "Service",
                        "@id": `${url}#service`,
                        name: service.heading,
                        serviceType: service.heading,
                        description: service.description,
                        url,
                        provider: {
                            "@id": `${siteConfig.canonicalBaseUrl}/#person`,
                        },
                        areaServed: ["Bangladesh", "Worldwide"],
                    },
                ]}
            />

            <p className="text-[1.2rem] leading-[1.65] sm:text-[1.3rem]">
                {service.intro}
            </p>
            <div className="mt-6 mb-12 flex flex-wrap gap-3">
                <HireMe />
                <Link href="/work/" className="action">
                    See my work
                </Link>
            </div>

            <PageSection id="builds-heading" title="What I Can Build" first>
                <LabelledRows items={service.builds} />
            </PageSection>

            <PageSection id="projects-heading" title="Projects I Have Built">
                <ul className="space-y-7">
                    {projects.map((project) => (
                        <li key={project.id}>
                            <h3 className="font-serif text-[1.25rem] leading-snug font-medium sm:text-[1.35rem]">
                                {project.title}
                            </h3>
                            <p className="mt-1.5 text-[1.08rem] leading-[1.6] sm:text-[1.14rem]">
                                {project.summary}
                            </p>
                            {project.href && (
                                <p className="mt-2">
                                    <OutsideLink href={project.href}>
                                        {project.hrefLabel ?? project.href}
                                    </OutsideLink>
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            </PageSection>

            <PageSection id="approach-heading" title="How I Keep It Safe">
                <ul className="list-disc space-y-2.5 pl-5 text-[1.08rem] leading-[1.6] marker:text-[var(--ink-muted)] sm:text-[1.14rem]">
                    {service.approach.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            </PageSection>

            <PageSection id="questions-heading" title="Common Questions">
                <dl className="space-y-6 text-[1.08rem] leading-[1.6] sm:text-[1.14rem]">
                    {service.questions.map(({ question, answer }) => (
                        <div key={question}>
                            <dt className="font-medium text-[var(--foreground)]">
                                {question}
                            </dt>
                            <dd className="mt-1">{answer}</dd>
                        </div>
                    ))}
                </dl>
            </PageSection>

            <PageSection id="more-heading" title="Tools and Notes">
                <p className="text-[1.08rem] leading-[1.6] sm:text-[1.14rem]">
                    I use {service.tools.join(", ")}.
                </p>
                <ul className="mt-5 space-y-2.5 text-[1.08rem] leading-[1.5] sm:text-[1.14rem]">
                    {notes.map((note) => (
                        <li key={note.slug}>
                            <Link
                                href={`/thoughts/${note.slug}/`}
                                className="editorial-link"
                            >
                                {note.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </PageSection>

            <HireCallout />

            <nav
                aria-label="Other services"
                className="mt-10 text-[1.08rem] leading-[1.9]"
            >
                Other services:{" "}
                {others.map((other, index) => (
                    <span key={other.slug}>
                        {index > 0 && ", "}
                        <Link
                            href={serviceHref(other.slug)}
                            className="editorial-link"
                        >
                            {other.name}
                        </Link>
                    </span>
                ))}
            </nav>
        </ChapterLayout>
    );
}
