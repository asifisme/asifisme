import "./globals.css";
import type { Metadata, Viewport } from "next";
import { EB_Garamond, JetBrains_Mono, Metamorphous } from "next/font/google";
import { AmbientAudioPlayer } from "@/components/AmbientAudioPlayer";
import { AmbientAudioProvider } from "@/components/AmbientAudioProvider";
import { EarthTrigger } from "@/components/earth-atlas/EarthTrigger";
import { FloatingChapterDock } from "@/components/FloatingChapterDock";
import { JourneyTracker } from "@/components/JourneyTracker";
import { JsonLd } from "@/components/JsonLd";
import { PaperTexture } from "@/components/PaperTexture";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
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
const googleVerification =
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

export const metadata: Metadata = {
    metadataBase: new URL(siteConfig.siteUrl),
    title: {
        default: `${siteConfig.name} — Tech Founder, Full-Stack Engineer & Systems Architect`,
        template: `%s — ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: `${siteConfig.name} Portfolio`,
    keywords: [
        "Asif Faisal",
        "asifisme",
        "Asif Faisal Portfolio",
        "CloudSnow Co-Founder",
        "AI Agents Developer",
        "Agentic AI Systems Engineer",
        "LLM Tool Calling & RAG Architecture",
        "AI Workflow Automation Founder",
        "Tech Founder & Entrepreneur",
        "Startup Founder Bangladesh Canada",
        "Full-Stack Software Developer",
        "Senior Backend Engineer",
        "Systems Architect",
        "System Design Portfolio",
        "Best Developer Portfolio",
        "Creative Software Engineer Portfolio",
        "Python Django FastAPI Developer",
        "Rust Go Microservices Engineer",
        "Next.js TypeScript Engineer",
        "PostgreSQL Multi-Tenant SaaS Architect",
        "Financial Technology & Double-Entry Ledgers",
        "Dhaka Bangladesh Software Engineer",
    ],
    authors: [{ name: siteConfig.name, url: `${siteConfig.canonicalBaseUrl}/` }],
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
        title: `${siteConfig.name} — Tech Founder, Full-Stack Engineer & Systems Architect`,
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
        title: `${siteConfig.name} — Tech Founder, Full-Stack Engineer & Systems Architect`,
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
                "Canada-based software development and technology solutions company specializing in AI agents, business automation, multi-tenant SaaS platforms, e-commerce engineering, and digital transformation.",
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
            jobTitle:
                "Co-Founder & Tech Entrepreneur · Full-Stack & Backend Software Engineer",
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
                    name: "Technology Founder & Entrepreneur",
                    description:
                        "Co-Founder leading software architecture, product engineering, and remote delivery at CloudSnow (cloudsnow.ca).",
                },
                {
                    "@type": "Occupation",
                    name: "Full-Stack, Backend & AI Agents Software Engineer",
                    description:
                        "Architecting production AI agents, distributed backends, multi-tenant SaaS platforms, and double-entry financial ledgers using Python, Django, FastAPI, Rust, Go, PostgreSQL, and Next.js.",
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
            sameAs: siteConfig.socials.map((s) => s.href),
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
                        <ServiceWorkerRegistrar />
                        <AmbientAudioPlayer />
                        <FloatingChapterDock />
                        <EarthTrigger />
                        <div className="relative z-10 min-h-dvh">
                            {children}
                        </div>
                    </AmbientAudioProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
