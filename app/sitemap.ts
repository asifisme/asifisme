import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { getAllEssays } from "@/lib/thoughts";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = siteConfig.canonicalBaseUrl;
    const ogImage = `${baseUrl}/og-image.png`;
    const portraitImage = `${baseUrl}${siteConfig.portraitPath}`;
    const essays = getAllEssays();
    const latestEssayDate =
        essays.length > 0
            ? new Date(`${essays[0].date}T00:00:00Z`)
            : new Date("2026-01-01T00:00:00Z");

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: `${baseUrl}/`,
            lastModified: latestEssayDate,
            changeFrequency: "weekly",
            priority: 1.0,
            images: [ogImage],
        },
        {
            url: `${baseUrl}/about/`,
            lastModified: latestEssayDate,
            changeFrequency: "monthly",
            priority: 0.95,
            images: [portraitImage, ogImage],
        },
        {
            url: `${baseUrl}/work/`,
            lastModified: latestEssayDate,
            changeFrequency: "monthly",
            priority: 0.95,
            images: [ogImage],
        },
        {
            url: `${baseUrl}/thoughts/`,
            lastModified: latestEssayDate,
            changeFrequency: "weekly",
            priority: 0.9,
            images: [ogImage],
        },
        {
            url: `${baseUrl}/resume/`,
            lastModified: latestEssayDate,
            changeFrequency: "monthly",
            priority: 0.85,
        },
        {
            url: `${baseUrl}/archive/`,
            lastModified: latestEssayDate,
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
