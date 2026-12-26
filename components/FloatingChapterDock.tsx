"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    getJourneyServerSnapshot,
    getJourneySnapshot,
    isHomePathname,
    JOURNEY_CHAPTERS,
    resolveChapterSlugFromPathname,
    subscribeJourney,
} from "@/lib/journey";
import { cn } from "@/lib/utils";

/**
 * Always-visible floating bottom navigation pill (Home | I · II · III · IV · V)
 * mounted in RootLayout so visitors can return to Home or jump directly to any
 * chapter with one tap from any page on both mobile and desktop.
 */
export function FloatingChapterDock() {
    const pathname = usePathname();
    const isHome = isHomePathname(pathname);
    const currentSlug = resolveChapterSlugFromPathname(pathname);
    const visited = useSyncExternalStore(
        subscribeJourney,
        getJourneySnapshot,
        getJourneyServerSnapshot,
    );

    const visitedSet = new Set(visited);
    if (currentSlug) {
        visitedSet.add(currentSlug);
    }

    return (
        <nav
            aria-label="Quick navigation and chapter switcher"
            className="no-print fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] short:bottom-2 left-1/2 z-30 -translate-x-1/2"
        >
            <ol className="flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--card)]/92 px-2 py-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.82),0_0_0_1px_rgba(209,186,146,0.05)] backdrop-blur-md sm:gap-1 sm:px-2.5">
                <li>
                    <Link
                        href="/"
                        aria-current={isHome ? "page" : undefined}
                        aria-label={isHome ? "Home (current page)" : "Go to Home"}
                        title="Home"
                        className={cn(
                            "inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full transition-all duration-200 active:scale-[0.95] pointer-coarse:min-h-[40px] pointer-coarse:min-w-[40px] sm:pointer-fine:min-h-[36px] sm:min-w-[40px]",
                            isHome
                                ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[0_2px_12px_rgba(196,169,120,0.22)]"
                                : "text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]",
                        )}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.85"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-[17px] w-[17px]"
                            aria-hidden="true"
                        >
                            <path d="M3.5 10.5L12 3.5l8.5 7" />
                            <path d="M6 9.5v9a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 18.5v-9" />
                            <path d="M10 20v-5.25a2 2 0 0 1 4 0V20" />
                        </svg>
                    </Link>
                </li>

                <li
                    aria-hidden="true"
                    className="mx-0.5 h-4 w-px shrink-0 bg-[var(--border)] sm:mx-1"
                />

                {JOURNEY_CHAPTERS.map((chapter, index) => {
                    const isCurrent = currentSlug === chapter.slug;
                    const isVisited = visitedSet.has(chapter.slug);

                    return (
                        <React.Fragment key={chapter.slug}>
                            {index > 0 && (
                                <li
                                    aria-hidden="true"
                                    className="select-none font-serif text-xs text-[var(--muted-foreground)] opacity-45"
                                >
                                    ·
                                </li>
                            )}
                            <li>
                                <Link
                                    href={chapter.href}
                                    aria-current={
                                        isCurrent ? "page" : undefined
                                    }
                                    aria-label={`Chapter ${chapter.roman}: ${chapter.label}${isCurrent ? " (current)" : isVisited ? " (visited)" : ""}`}
                                    title={`${chapter.roman} · ${chapter.label}`}
                                    className={cn(
                                        "inline-flex min-h-[38px] min-w-[36px] items-center justify-center rounded-full font-serif text-sm tracking-[0.06em] transition-all duration-200 active:scale-[0.95] pointer-coarse:min-h-[40px] pointer-coarse:min-w-[40px] sm:pointer-fine:min-h-[36px] sm:min-w-[42px]",
                                        isCurrent
                                            ? "bg-[var(--primary)] font-semibold text-[var(--primary-foreground)] shadow-[0_2px_12px_rgba(196,169,120,0.22)]"
                                            : isVisited
                                              ? "text-[var(--foreground)]/85 hover:bg-[var(--accent)] hover:text-[var(--ink-bright)]"
                                              : "text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]",
                                    )}
                                >
                                    {chapter.roman}
                                </Link>
                            </li>
                        </React.Fragment>
                    );
                })}
            </ol>
        </nav>
    );
}
