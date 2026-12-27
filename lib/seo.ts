import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

export interface PageSeoInput {
    title: string;
    /** Used as it is, without the name added at the end. */
    fullTitle?: string;
    description: string;
    path: string; // e.g. "/about/"
    keywords?: string[];
    ogType?: "website" | "profile" | "article";
}

/** The day the pages last changed in a way a reader would notice. */
export const SITE_UPDATED = "2026-12-27";

/** Google wants a time and a zone with every date; this is midnight in Dhaka. */
export const toDateTime = (day: string): string => `${day}T00:00:00+06:00`;

export function getOgImageUrl(): string {
    return `${siteConfig.canonicalBaseUrl}/og-image.png`;
}

/**
 * Generates consistent, search-engine and social-card complete Next.js Metadata
 * (canonical URL, OpenGraph, Twitter summary_large_image, and page keywords).
 */
export function buildPageMetadata({
    title,
    fullTitle = `${title} — ${siteConfig.name}`,
    description,
    path,
    keywords,
    ogType = "website",
}: PageSeoInput): Metadata {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${siteConfig.canonicalBaseUrl}${normalizedPath}`;
    const ogImageUrl = getOgImageUrl();

    return {
        title: { absolute: fullTitle },
        description,
        ...(keywords && keywords.length > 0 ? { keywords } : {}),
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            type: ogType,
            locale: "en_US",
            url: canonicalUrl,
            siteName: siteConfig.name,
            title: fullTitle,
            description,
            images: [
                {
                    url: ogImageUrl,
                    width: 1200,
                    height: 630,
                    alt: `${fullTitle} — ${siteConfig.subtitle}`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: fullTitle,
            description,
            images: [ogImageUrl],
        },
    };
}

export interface BreadcrumbNode {
    name: string;
    path: string;
}

/**
 * Generates Schema.org BreadcrumbList JSON-LD for clean SERP breadcrumb trails.
 */
export function buildBreadcrumbJsonLd(items: readonly BreadcrumbNode[]) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: item.name,
            item: `${siteConfig.canonicalBaseUrl}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
        })),
    };
}
