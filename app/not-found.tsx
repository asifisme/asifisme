import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { siteConfig } from "@/lib/site-config";

export default function NotFound() {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center px-6 pt-20 pb-28 text-center">
            <p
                aria-label="Error 404"
                className="mb-4 font-serif text-xl tracking-[0.16em] text-[var(--ink-muted)]"
            >
                ∅
            </p>
            <h1 className="font-display text-4xl leading-tight tracking-[0.08em] uppercase sm:text-5xl">
                Missing Page
            </h1>
            <p className="mt-5 max-w-[38ch] font-serif text-lg italic sm:text-xl">
                This chapter does not exist in the current edition.
            </p>
            <div className="mt-10">
                <Link
                    href="/"
                    className="editorial-link font-serif text-base tracking-[0.08em] uppercase"
                >
                    Return to Table of Contents
                </Link>
            </div>

            <footer className="mt-14 flex flex-col items-center gap-3">
                <span className="font-serif text-sm tracking-[0.08em] text-[var(--ink-muted)]">
                    {siteConfig.edition}
                </span>
                <ThemeToggle />
            </footer>
        </main>
    );
}
