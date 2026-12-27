import type { Metadata } from "next";
import Link from "next/link";
import { ChapterLayout } from "@/components/ChapterLayout";
import { HireMe } from "@/components/HireMe";
import { JsonLd } from "@/components/JsonLd";
import { PageSection } from "@/components/PageSection";
import { ServiceList } from "@/components/ServiceList";
import { keyFacts } from "@/lib/profile-data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { SERVICES, serviceHref } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
    title: "Services",
    fullTitle: "Hire a Full-Stack Developer — AI, SaaS, Finance | Asif Faisal",
    description:
        "Software development services by Asif Faisal: AI agents, SaaS platforms, accounting and finance software, and online stores. Based in Dhaka, working worldwide.",
    path: "/services/",
});

const servicesJsonLd = [
    buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services/" },
    ]),
    {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `Services by ${siteConfig.name}`,
        itemListElement: SERVICES.map((service, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: service.heading,
            url: `${siteConfig.canonicalBaseUrl}${serviceHref(service.slug)}`,
        })),
    },
];

export default function ServicesPage() {
    return (
        <ChapterLayout title="SERVICES">
            <JsonLd data={servicesJsonLd} />
            <p className="mb-12 text-[1.2rem] leading-[1.65] sm:text-[1.3rem]">
                I am a full-stack developer in Dhaka, Bangladesh, and Co-Founder
                of CloudSnow. I build software for clients in Bangladesh and
                abroad.
            </p>
            <PageSection
                id="build-heading"
                title="What I Can Build for You"
                first
            >
                <ServiceList />
            </PageSection>
            <PageSection id="why-heading" title="Why Work with Me">
                <ul className="list-disc space-y-2 pl-5 text-[1.08rem] leading-[1.6] marker:text-[var(--ink-muted)] sm:text-[1.14rem]">
                    <li>
                        I studied Finance and Banking, so I understand your
                        business as well as the code.
                    </li>
                    <li>
                        I build the whole product: database, server, and
                        screens.
                    </li>
                    {keyFacts.slice(0, 2).map(({ label, value }) => (
                        <li key={label}>
                            {value} {label}.
                        </li>
                    ))}
                </ul>
                <p className="mt-5 text-[1.08rem] sm:text-[1.14rem]">
                    <Link href="/work/" className="editorial-link">
                        See my projects
                    </Link>
                </p>
            </PageSection>
            <PageSection id="start-heading" title="Start a Project">
                <p className="mb-5 text-[1.08rem] leading-[1.6] sm:text-[1.14rem]">
                    Tell me what you need on WhatsApp or by email.
                </p>
                <HireMe />
            </PageSection>
        </ChapterLayout>
    );
}
