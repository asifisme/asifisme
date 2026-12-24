import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { getAllEssays } from "@/lib/thoughts";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = siteConfig.canonicalBaseUrl;
    const essays = getAllEssays();
    const latestEssayDate =
        essays.length > 0
            ? new Date(`${essays[0].date}T00:00:00Z`)
            : new Date("2026-01-01T00:00:00Z");

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: `${baseUrl}/`,
            lastModified: latestEssayDate,
            changeFrequency: "monthly",
            priority: 1,
        },
        {
            url: `${baseUrl}/about/`,
            lastModified: latestEssayDate,
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/work/`,
            lastModified: latestEssayDate,
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/thoughts/`,
            lastModified: latestEssayDate,
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/archive/`,
            lastModified: latestEssayDate,
            changeFrequency: "yearly",
            priority: 0.6,
        },
        {
            url: `${baseUrl}/resume/`,
            lastModified: latestEssayDate,
            changeFrequency: "monthly",
            priority: 0.8,
        },
    ];

    const essayRoutes: MetadataRoute.Sitemap = essays.map((essay) => ({
        url: `${baseUrl}/thoughts/${essay.slug}/`,
        lastModified: new Date(`${essay.date}T00:00:00Z`),
        changeFrequency: "yearly",
        priority: 0.7,
    }));

    return [...staticRoutes, ...essayRoutes];
}
