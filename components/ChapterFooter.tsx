import Link from "next/link";
import { JourneyFooterNote } from "@/components/JourneyFooterNote";
import { ThemeToggle } from "@/components/ThemeToggle";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export interface ChapterNavTarget {
    label: string;
    roman: string;
    href: string;
}

interface ChapterFooterProps {
    prev?: ChapterNavTarget;
    next?: ChapterNavTarget;
    wide?: boolean;
    chapterSlug?: string;
}

export function ChapterFooter({
    prev,
    next,
    wide = false,
    chapterSlug,
}: ChapterFooterProps) {
    return (
        <footer
            className={cn(
                "no-print mx-auto mt-16 w-full px-5 pb-28 sm:mt-24 sm:px-6 sm:pb-28",
                wide ? "max-w-[45.5rem]" : "max-w-[41.75rem]"
            )}
        >
            <nav
                aria-label="Chapter navigation"
                className="border-t border-[var(--rule)] pt-7 sm:pt-8"
            >
                <JourneyFooterNote
                    variant="chapter"
                    chapterSlug={chapterSlug}
                />

                {/* Mobile-first comfortable prev/next tap controls */}
                {(prev || next) && (
                    <div className="mb-7 flex items-center justify-between gap-3 sm:hidden">
                        <div className="min-w-0">
                            {prev && (
                                <Link
                                    href={prev.href}
                                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)]/88 px-3.5 py-2 font-serif text-xs tracking-[0.1em] text-[var(--foreground)] uppercase transition-colors hover:border-[#4a4236] hover:bg-[var(--secondary)] hover:text-[var(--ink-bright)] active:scale-[0.98]"
                                >
                                    <span aria-hidden="true">←</span>
                                    <span>
                                        {prev.roman} · {prev.label}
                                    </span>
                                </Link>
                            )}
                        </div>
                        <div className="min-w-0 text-right">
                            {next && (
                                <Link
                                    href={next.href}
                                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)]/88 px-3.5 py-2 font-serif text-xs tracking-[0.1em] text-[var(--foreground)] uppercase transition-colors hover:border-[#4a4236] hover:bg-[var(--secondary)] hover:text-[var(--ink-bright)] active:scale-[0.98]"
                                >
                                    <span>
                                        {next.roman} · {next.label}
                                    </span>
                                    <span aria-hidden="true">→</span>
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                {/* Desktop 3-column book folio footer */}
                <div className="grid grid-cols-1 items-center sm:grid-cols-3 sm:gap-4">
                    <div className="hidden sm:block">
                        {prev && (
                            <Link
                                href={prev.href}
                                className="tap group inline-flex items-baseline gap-2 font-serif text-sm tracking-[0.09em] text-[var(--ink)] uppercase transition-colors hover:text-[var(--ink-bright)]"
                            >
                                <span
                                    aria-hidden="true"
                                    className="transition-transform duration-200 group-hover:-translate-x-0.5"
                                >
                                    ←
                                </span>
                                <span>
                                    {prev.roman} · {prev.label}
                                </span>
                            </Link>
                        )}
                    </div>

                    <div className="flex flex-col items-center gap-2 text-center">
                        <Link
                            href="/"
                            className="editorial-link inline-flex min-h-[40px] items-center px-3 font-serif text-sm tracking-[0.12em] uppercase sm:pointer-fine:min-h-0 sm:pointer-fine:px-0"
                        >
                            Contents
                        </Link>
                        <div className="flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
                            <Link
                                href="/archive/"
                                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center px-1.5 font-serif tracking-[0.08em] transition-colors hover:text-[var(--ink-bright)] pointer-fine:min-w-0 sm:pointer-fine:min-h-0 sm:pointer-fine:px-0"
                            >
                                {siteConfig.edition}
                            </Link>
                            <span aria-hidden="true">·</span>
                            <ThemeToggle className="h-8 w-8 sm:h-7 sm:w-7" />
                        </div>
                        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-serif text-xs tracking-[0.11em] text-[var(--ink-muted)] uppercase">
                            <Link
                                href="/services/"
                                className="tap transition-colors hover:text-[var(--ink-bright)]"
                            >
                                Services
                            </Link>
                            <span aria-hidden="true" className="opacity-45">
                                ·
                            </span>
                            <a
                                href="https://github.com/asifisme"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="tap transition-colors hover:text-[var(--ink-bright)]"
                            >
                                GitHub
                            </a>
                            <span aria-hidden="true" className="opacity-45">
                                ·
                            </span>
                            <a
                                href="https://www.linkedin.com/in/asifisme"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="tap transition-colors hover:text-[var(--ink-bright)]"
                            >
                                LinkedIn
                            </a>
                            <span aria-hidden="true" className="opacity-45">
                                ·
                            </span>
                            <a
                                href="https://cloudsnow.ca"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="tap transition-colors hover:text-[var(--ink-bright)]"
                            >
                                CloudSnow
                            </a>
                            <span aria-hidden="true" className="opacity-45">
                                ·
                            </span>
                            <a
                                href={`mailto:${siteConfig.email}`}
                                className="tap transition-colors hover:text-[var(--ink-bright)]"
                            >
                                Email
                            </a>
                        </div>
                    </div>

                    <div className="hidden text-right sm:block">
                        {next && (
                            <Link
                                href={next.href}
                                className="tap group inline-flex items-baseline gap-2 font-serif text-sm tracking-[0.09em] text-[var(--ink)] uppercase transition-colors hover:text-[var(--ink-bright)]"
                            >
                                <span>
                                    {next.roman} · {next.label}
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                                >
                                    →
                                </span>
                            </Link>
                        )}
                    </div>
                </div>
            </nav>
        </footer>
    );
}
