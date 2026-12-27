import type { MetadataRoute } from "next";
import { SITE_UPDATED } from "@/lib/seo";
import { SERVICES, serviceHref } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";
import { getAllEssays } from "@/lib/thoughts";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = siteConfig.canonicalBaseUrl;
    const ogImage = `${baseUrl}/og-image.png`;
    const portraitImage = `${baseUrl}${siteConfig.portraitPath}`;
    const essays = getAllEssays();
    const updated = new Date(`${SITE_UPDATED}T00:00:00Z`);

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: `${baseUrl}/`,
            lastModified: updated,
            changeFrequency: "weekly",
            priority: 1.0,
            images: [ogImage],
        },
        {
            url: `${baseUrl}/about/`,
            lastModified: updated,
            changeFrequency: "monthly",
            priority: 0.95,
            images: [portraitImage, ogImage],
        },
        {
            url: `${baseUrl}/work/`,
            lastModified: updated,
            changeFrequency: "monthly",
            priority: 0.95,
            images: [ogImage],
        },
        ...["/services/", ...SERVICES.map(({ slug }) => serviceHref(slug))].map(
            (path) => ({
                url: `${baseUrl}${path}`,
                lastModified: updated,
                changeFrequency: "monthly" as const,
                priority: 0.95,
                images: [ogImage],
            })
        ),
        {
            url: `${baseUrl}/thoughts/`,
            lastModified: updated,
            changeFrequency: "weekly",
            priority: 0.9,
            images: [ogImage],
        },
        {
            url: `${baseUrl}/resume/`,
            lastModified: updated,
            changeFrequency: "monthly",
            priority: 0.85,
        },
        {
            url: `${baseUrl}/archive/`,
            lastModified: updated,
            changeFrequency: "monthly",
            priority: 0.7,
        },
    ];

    const essayRoutes: MetadataRoute.Sitemap = essays.map((essay) => ({
        url: `${baseUrl}/thoughts/${essay.slug}/`,
        lastModified: new Date(`${essay.date}T00:00:00Z`),
        changeFrequency: "monthly",
        priority: 0.8,
        images: [ogImage],
    }));

    return [...staticRoutes, ...essayRoutes];
}
