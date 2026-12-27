import "./globals.css";
import type { Metadata, Viewport } from "next";
import { EB_Garamond, JetBrains_Mono, Metamorphous } from "next/font/google";
import { AmbientAudioPlayer } from "@/components/AmbientAudioPlayer";
import { AmbientAudioProvider } from "@/components/AmbientAudioProvider";
import { EarthTrigger } from "@/components/earth-atlas/EarthTrigger";
import { FloatingChapterDock } from "@/components/FloatingChapterDock";
import { JourneyTracker } from "@/components/JourneyTracker";
import { JsonLd } from "@/components/JsonLd";
import { MissionControl } from "@/components/MissionControl";
import { PaperTexture } from "@/components/PaperTexture";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SERVICES, serviceHref } from "@/lib/services";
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
const googleVerification =
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

export const metadata: Metadata = {
    metadataBase: new URL(siteConfig.siteUrl),
    title: {
        default: siteConfig.homeTitle,
        template: `%s — ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: `${siteConfig.name} Portfolio`,
    keywords: [
        "Asif Faisal",
        "asifisme",
        "CloudSnow Co-Founder",
        "Full-Stack Developer",
        "AI Agent Developer",
        "SaaS Developer",
        "Backend Developer",
        "Python Django Developer",
        "Next.js TypeScript Developer",
        "FinTech Developer",
        "Software Developer Dhaka Bangladesh",
    ],
    authors: [
        { name: siteConfig.name, url: `${siteConfig.canonicalBaseUrl}/` },
    ],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    category: "Technology",
    classification: "Software Engineering & Entrepreneurship Portfolio",
    referrer: "origin-when-cross-origin",
    ...(googleVerification
        ? { verification: { google: googleVerification } }
        : {}),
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
        title: siteConfig.homeTitle,
        description: siteConfig.description,
        images: [
            {
                url: ogImageUrl,
                width: 1200,
                height: 630,
                alt: `${siteConfig.name} — ${siteConfig.subtitle} & CloudSnow Co-Founder`,
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: siteConfig.homeTitle,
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
            "@type": "Organization",
            "@id": `${siteConfig.canonicalBaseUrl}/#cloudsnow`,
            name: "CloudSnow",
            url: "https://cloudsnow.ca",
            description:
                "A software company based in Canada that builds AI agents, SaaS platforms, and online stores.",
            founder: {
                "@id": `${siteConfig.canonicalBaseUrl}/#person`,
            },
            areaServed: ["Canada", "Bangladesh", "Worldwide"],
            knowsAbout: [
                "AI Agents & Workflow Automation",
                "Multi-Tenant SaaS",
                "Business Automation",
                "E-Commerce Platforms",
                "Financial Technology",
                "Backend Architecture",
            ],
        },
        {
            "@type": "Person",
            "@id": `${siteConfig.canonicalBaseUrl}/#person`,
            name: siteConfig.name,
            alternateName: ["asifisme", "Asif Faisal CloudSnow"],
            jobTitle: "Co-Founder and Full-Stack Developer",
            description: siteConfig.headline,
            url: `${siteConfig.canonicalBaseUrl}/`,
            mainEntityOfPage: {
                "@id": `${siteConfig.canonicalBaseUrl}/#profilepage`,
            },
            image: `${siteConfig.canonicalBaseUrl}${siteConfig.portraitPath}`,
            email: `mailto:${siteConfig.email}`,
            address: {
                "@type": "PostalAddress",
                addressLocality: "Uttara, Dhaka",
                addressCountry: "BD",
            },
            worksFor: {
                "@id": `${siteConfig.canonicalBaseUrl}/#cloudsnow`,
            },
            hasOccupation: [
                {
                    "@type": "Occupation",
                    name: "Co-Founder",
                    description:
                        "Leads system design, code, and delivery at CloudSnow.",
                },
                {
                    "@type": "Occupation",
                    name: "Full-Stack Developer",
                    description:
                        "Builds AI agents, SaaS platforms, and finance systems with Python, Django, FastAPI, Rust, Go, PostgreSQL, and Next.js.",
                },
            ],
            alumniOf: {
                "@type": "CollegeOrUniversity",
                name: "Jashore University of Science and Technology",
                sameAs: "https://just.edu.bd",
            },
            hasCredential: [
                {
                    "@type": "EducationalOccupationalCredential",
                    name: "BBA in Finance and Banking",
                    credentialCategory: "degree",
                    recognizedBy: {
                        "@type": "CollegeOrUniversity",
                        name: "Jashore University of Science and Technology",
                    },
                },
                {
                    "@type": "EducationalOccupationalCredential",
                    name: "Data Analysis with Python (EDGE Project)",
                    credentialCategory: "certificate",
                    recognizedBy: {
                        "@type": "Organization",
                        name: "Bangladesh Computer Council (BCC), ICT Division",
                    },
                },
            ],
            makesOffer: SERVICES.map((service) => ({
                "@type": "Offer",
                itemOffered: {
                    "@type": "Service",
                    "@id": `${siteConfig.canonicalBaseUrl}${serviceHref(service.slug)}#service`,
                    name: service.heading,
                    url: `${siteConfig.canonicalBaseUrl}${serviceHref(service.slug)}`,
                },
            })),
            sameAs: siteConfig.socials
                .filter((s) => s.label !== "Company")
                .map((s) => s.href),
            knowsAbout: [
                "AI Agents & Agentic Workflows",
                "LLM Tool Calling & MCP",
                "Retrieval-Augmented Generation (RAG)",
                "Entrepreneurship",
                "SaaS Architecture",
                "Backend Engineering",
                "System Design",
                "Distributed Systems",
                "Python",
                "Django",
                "Django REST Framework",
                "FastAPI",
                "Rust",
                "Go",
                "TypeScript",
                "Next.js",
                "PostgreSQL",
                "Redis",
                "Multi-Tenant SaaS",
                "Double-Entry Accounting Ledgers",
                "Financial Technology",
                "Docker & Linux DevOps",
            ],
        },
        {
            "@type": "WebSite",
            "@id": `${siteConfig.canonicalBaseUrl}/#website`,
            name: `${siteConfig.name} — ${siteConfig.subtitle}`,
            alternateName: "asifisme",
            url: `${siteConfig.canonicalBaseUrl}/`,
            description: siteConfig.description,
            inLanguage: "en",
            publisher: {
                "@id": `${siteConfig.canonicalBaseUrl}/#person`,
            },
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
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
                <JsonLd data={globalJsonLd} />
            </head>
            <body className="relative min-h-dvh overflow-x-hidden antialiased">
                <PaperTexture />
                <ThemeProvider>
                    <AmbientAudioProvider>
                        <JourneyTracker />
                        <ServiceWorkerRegistrar />
                        <AmbientAudioPlayer />
                        <FloatingChapterDock />
                        <EarthTrigger />
                        <MissionControl />
                        <div className="relative z-10 min-h-dvh">
                            {children}
                        </div>
                    </AmbientAudioProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
