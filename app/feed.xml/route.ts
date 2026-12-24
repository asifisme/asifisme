import { siteConfig } from "@/lib/site-config";
import { getAllEssays } from "@/lib/thoughts";

export const dynamic = "force-static";

function escapeXml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

export function GET(): Response {
    const baseUrl = siteConfig.canonicalBaseUrl;
    const feedUrl = `${baseUrl}/feed.xml`;
    const thoughtsUrl = `${baseUrl}/thoughts/`;
    const essays = getAllEssays();

    const lastBuildDate =
        essays.length > 0
            ? new Date(`${essays[0].date}T00:00:00Z`).toUTCString()
            : new Date("2026-01-01T00:00:00Z").toUTCString();

    const itemsXml = essays
        .map((essay) => {
            const essayUrl = `${baseUrl}/thoughts/${essay.slug}/`;
            const pubDate = new Date(`${essay.date}T00:00:00Z`).toUTCString();

            return [
                "    <item>",
                `      <title>${escapeXml(essay.title)}</title>`,
                `      <link>${escapeXml(essayUrl)}</link>`,
                `      <guid isPermaLink="true">${escapeXml(essayUrl)}</guid>`,
                `      <pubDate>${pubDate}</pubDate>`,
                `      <description>${escapeXml(essay.summary)}</description>`,
                "    </item>",
            ].join("\n");
        })
        .join("\n");

    const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "  <channel>",
        `    <title>${escapeXml(`${siteConfig.name} — Thoughts`)}</title>`,
        `    <link>${escapeXml(thoughtsUrl)}</link>`,
        `    <description>${escapeXml(siteConfig.description)}</description>`,
        "    <language>en-us</language>",
        `    <lastBuildDate>${lastBuildDate}</lastBuildDate>`,
        `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
        itemsXml,
        "  </channel>",
        "</rss>",
        "",
    ].join("\n");

    return new Response(xml, {
        headers: {
            "Content-Type": "application/xml; charset=utf-8",
        },
    });
}
