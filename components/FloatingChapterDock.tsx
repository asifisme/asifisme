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
            className="no-print fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] left-1/2 z-30 -translate-x-1/2"
        >
            <ol className="flex items-center gap-0.5 rounded-full border border-[var(--ink)]/60 bg-[#110507]/92 px-2 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.72),0_0_22px_rgba(245,66,66,0.22)] backdrop-blur-md sm:gap-1 sm:px-2.5">
                <li>
                    <Link
                        href="/"
                        aria-current={isHome ? "page" : undefined}
                        aria-label={isHome ? "Home (current page)" : "Go to Home"}
                        title="Home"
                        className={cn(
                            "inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full transition-all duration-200 active:scale-[0.95] sm:min-h-[36px] sm:min-w-[40px]",
                            isHome
                                ? "bg-[var(--ink)] text-[#060607] shadow-[0_0_16px_rgba(245,66,66,0.55)]"
                                : "text-[var(--ink)]/85 hover:bg-[var(--ink)]/18 hover:text-[#ffd6d6]",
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
                    className="mx-0.5 h-4 w-px shrink-0 bg-[var(--ink)]/30 sm:mx-1"
                />

                {JOURNEY_CHAPTERS.map((chapter, index) => {
                    const isCurrent = currentSlug === chapter.slug;
                    const isVisited = visitedSet.has(chapter.slug);

                    return (
                        <React.Fragment key={chapter.slug}>
                            {index > 0 && (
                                <li
                                    aria-hidden="true"
                                    className="select-none font-serif text-xs text-[var(--ink-muted)] opacity-45"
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
                                        "inline-flex min-h-[38px] min-w-[36px] items-center justify-center rounded-full font-serif text-sm tracking-[0.06em] transition-all duration-200 active:scale-[0.95] sm:min-h-[36px] sm:min-w-[42px]",
                                        isCurrent
                                            ? "bg-[var(--ink)] font-semibold text-[#060607] shadow-[0_0_16px_rgba(245,66,66,0.55)]"
                                            : isVisited
                                              ? "text-[#ff8585] hover:bg-[var(--ink)]/18 hover:text-[#ffd6d6]"
                                              : "text-[var(--ink)]/80 hover:bg-[var(--ink)]/15 hover:text-[#ffb0b0]",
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
