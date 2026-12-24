import type { Metadata } from "next";
import Link from "next/link";
import { JourneyFooterNote } from "@/components/JourneyFooterNote";
import { TableOfContents } from "@/components/TableOfContents";
import { ThemeToggle } from "@/components/ThemeToggle";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
    alternates: {
        canonical: `${siteConfig.canonicalBaseUrl}/`,
    },
};

export default function HomePage() {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center px-5 pt-20 pb-28 sm:px-6 sm:pt-20 sm:pb-28">
            <header className="text-center">
                <h1 className="font-display text-[clamp(2.45rem,8.5vw,4.5rem)] leading-[1.06] tracking-[0.07em] uppercase">
                    <span className="block">{siteConfig.firstName}</span>
                    <span className="block">{siteConfig.lastName}</span>
                </h1>
                <p className="mt-3 font-serif text-base font-medium tracking-[0.02em] sm:mt-4 sm:text-xl">
                    {siteConfig.subtitle}
                </p>
            </header>

            <TableOfContents />

            <footer className="mt-10 flex w-full flex-col items-center gap-3 sm:mt-16">
                <Link
                    href="/archive/"
                    title="Portfolio editions and archive"
                    className="font-serif text-sm tracking-[0.08em] text-[var(--ink)] transition-colors duration-200 hover:text-[var(--ink-bright)] hover:underline hover:decoration-1 hover:underline-offset-4"
                >
                    {siteConfig.edition}
                </Link>
                <ThemeToggle />
                <JourneyFooterNote variant="home" />
            </footer>
        </main>
    );
}
