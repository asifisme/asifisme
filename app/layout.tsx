import "./globals.css";
import type { Metadata, Viewport } from "next";
import { EB_Garamond, JetBrains_Mono, Metamorphous } from "next/font/google";
import { AmbientAudioPlayer } from "@/components/AmbientAudioPlayer";
import { AmbientAudioProvider } from "@/components/AmbientAudioProvider";
import { FloatingChapterDock } from "@/components/FloatingChapterDock";
import { JourneyTracker } from "@/components/JourneyTracker";
import { JsonLd } from "@/components/JsonLd";
import { PaperTexture } from "@/components/PaperTexture";
import { ThemeProvider } from "@/components/ThemeProvider";
import { siteConfig } from "@/lib/site-config";
import { withBasePath } from "@/lib/utils";

const metamorphous = Metamorphous({
    weight: "400",
    subsets: ["latin"],
    variable: "--font-display",
    display: "swap",
});

const ebGaramond = EB_Garamond({
    weight: ["400", "500", "600", "700"],
    style: ["normal", "italic"],
    subsets: ["latin"],
    variable: "--font-serif",
    display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
    weight: ["400", "500"],
    subsets: ["latin"],
    variable: "--font-mono",
    display: "swap",
});

const ogImageUrl = `${siteConfig.canonicalBaseUrl}/og-image.png`;

export const metadata: Metadata = {
    metadataBase: new URL(siteConfig.siteUrl),
    title: {
        default: `${siteConfig.name} — ${siteConfig.subtitle}`,
        template: `%s — ${siteConfig.name}`,
    },
    description: siteConfig.description,
    keywords: [
        "Asif Faisal",
        "asifisme",
        "Full-Stack Software Developer",
        "Backend Engineer",
        "System Design",
        "CloudSnow",
        "Django",
        "Django REST Framework",
        "FastAPI",
        "PostgreSQL",
        "Rust",
        "Go",
        "Next.js",
        "Multi-Tenant SaaS",
        "Financial Technology",
        "Dhaka Bangladesh",
    ],
    authors: [{ name: siteConfig.name, url: siteConfig.canonicalBaseUrl }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    category: "Technology",
    referrer: "origin-when-cross-origin",
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
        },
    },
    alternates: {
        canonical: `${siteConfig.canonicalBaseUrl}/`,
        types: {
            "application/rss+xml": withBasePath("/feed.xml"),
        },
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        url: `${siteConfig.canonicalBaseUrl}/`,
        siteName: siteConfig.name,
        title: `${siteConfig.name} — ${siteConfig.subtitle}`,
        description: siteConfig.description,
        images: [
            {
                url: ogImageUrl,
                width: 1200,
                height: 630,
                alt: `${siteConfig.name} — ${siteConfig.subtitle}`,
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: `${siteConfig.name} — ${siteConfig.subtitle}`,
        description: siteConfig.description,
        images: [ogImageUrl],
    },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: "#010102",
};

const globalJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Person",
            "@id": `${siteConfig.canonicalBaseUrl}/#person`,
            name: siteConfig.name,
            jobTitle: siteConfig.subtitle,
            description: siteConfig.headline,
            url: `${siteConfig.canonicalBaseUrl}/`,
            image: `${siteConfig.canonicalBaseUrl}${siteConfig.portraitPath}`,
            email: `mailto:${siteConfig.email}`,
            address: {
                "@type": "PostalAddress",
                addressLocality: "Uttara, Dhaka",
                addressCountry: "BD",
            },
            worksFor: {
                "@type": "Organization",
                name: "CloudSnow",
                url: "https://cloudsnow.ca",
            },
            alumniOf: {
                "@type": "CollegeOrUniversity",
                name: "Jashore University of Science and Technology",
            },
            sameAs: siteConfig.socials.map((s) => s.href),
            knowsAbout: [
                "Backend Engineering",
                "System Design",
                "Distributed Systems",
                "Python",
                "Django",
                "FastAPI",
                "Rust",
                "Go",
                "PostgreSQL",
                "Multi-Tenant SaaS",
                "Financial Technology",
            ],
        },
        {
            "@type": "WebSite",
            "@id": `${siteConfig.canonicalBaseUrl}/#website`,
            name: `${siteConfig.name} — ${siteConfig.subtitle}`,
            url: `${siteConfig.canonicalBaseUrl}/`,
            description: siteConfig.description,
            inLanguage: "en",
            author: {
                "@id": `${siteConfig.canonicalBaseUrl}/#person`,
            },
        },
    ],
};

const themeInitScript = `
(function () {
  document.documentElement.dataset.theme = "dark";
  document.documentElement.style.colorScheme = "dark";
})();
`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            data-theme="dark"
            suppressHydrationWarning
            className={`${metamorphous.variable} ${ebGaramond.variable} ${jetbrainsMono.variable}`}
        >
            <head>
                <script
                    dangerouslySetInnerHTML={{ __html: themeInitScript }}
                />
                <JsonLd data={globalJsonLd} />
            </head>
            <body className="relative min-h-dvh overflow-x-hidden antialiased">
                <PaperTexture />
                <ThemeProvider>
                    <AmbientAudioProvider>
                        <JourneyTracker />
                        <AmbientAudioPlayer />
                        <FloatingChapterDock />
                        <div className="relative z-10 min-h-dvh">
                            {children}
                        </div>
                    </AmbientAudioProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
