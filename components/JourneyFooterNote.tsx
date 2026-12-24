"use client";

import React, { useSyncExternalStore } from "react";
import {
    getChapterReflection,
    getGreetingServerSnapshot,
    getGreetingSnapshot,
    getJourneyServerSnapshot,
    getJourneySnapshot,
    JOURNEY_CHAPTERS,
    subscribeGreeting,
    subscribeJourney,
} from "@/lib/journey";
import { siteConfig } from "@/lib/site-config";

interface JourneyFooterNoteProps {
    variant: "home" | "chapter";
    chapterSlug?: string;
}

export function JourneyFooterNote({
    variant,
    chapterSlug,
}: JourneyFooterNoteProps) {
    const visited = useSyncExternalStore(
        subscribeJourney,
        getJourneySnapshot,
        getJourneyServerSnapshot,
    );
    const greeting = useSyncExternalStore(
        subscribeGreeting,
        getGreetingSnapshot,
        getGreetingServerSnapshot,
    );

    const visitedSet = new Set(visited);
    if (chapterSlug) {
        visitedSet.add(chapterSlug);
    }

    const total = JOURNEY_CHAPTERS.length;
    const count = visitedSet.size;
    const remaining = Math.max(0, total - count);
    const completedAll = count >= total;

    if (variant === "chapter") {
        const reflection = getChapterReflection(chapterSlug);
        return (
            <div className="mb-7 text-center">
                {completedAll ? (
                    <p className="mx-auto max-w-[46ch] font-serif text-sm italic leading-relaxed text-[var(--ink-muted)] sm:text-[0.95rem]">
                        You&apos;ve read through every chapter of this edition.
                        Thank you for spending a quiet moment here—
                        <a
                            href={`mailto:${siteConfig.email}`}
                            className="editorial-link not-italic"
                        >
                            say hello anytime
                        </a>
                        .
                    </p>
                ) : reflection ? (
                    <p className="mx-auto max-w-[46ch] font-serif text-sm italic leading-relaxed text-[var(--ink-muted)] sm:text-[0.95rem]">
                        {reflection}
                    </p>
                ) : null}
            </div>
        );
    }

    // Home landing welcome & progressive journey farewell
    return (
        <div className="mt-6 max-w-[430px] border-t border-[var(--rule)] pt-5 text-center">
            {count === 0 ? (
                <>
                    <p className="font-serif text-[0.95rem] italic leading-relaxed text-[var(--ink)] sm:text-base">
                        {greeting} — welcome to this quiet corner beneath the
                        moon.
                    </p>
                    <p className="mt-1.5 font-serif text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
                        Open any chapter above to begin your journey, or tap
                        Play Music at top-right for calm sound.
                    </p>
                </>
            ) : completedAll ? (
                <>
                    <p className="font-serif text-[0.95rem] italic leading-relaxed text-[var(--ink)] sm:text-base">
                        You&apos;ve walked through every chapter of this
                        edition. Thank you for spending a quiet moment here.
                    </p>
                    <p className="mt-1.5 font-serif text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
                        If our paths should cross in code or business, my door
                        is always open —{" "}
                        <a
                            href={`mailto:${siteConfig.email}`}
                            className="editorial-link"
                        >
                            write to Asif
                        </a>
                        .
                    </p>
                </>
            ) : count <= 2 ? (
                <p className="font-serif text-[0.94rem] italic leading-relaxed text-[var(--ink-muted)] sm:text-[0.98rem]">
                    Your journey has begun — {count} of {total} chapters
                    explored. Wander at your own pace.
                </p>
            ) : (
                <p className="font-serif text-[0.94rem] italic leading-relaxed text-[var(--ink-muted)] sm:text-[0.98rem]">
                    Thank you for lingering this far — {count} of {total}{" "}
                    chapters read. Only {remaining}{" "}
                    {remaining === 1 ? "chapter remains" : "chapters remain"} in
                    this edition.
                </p>
            )}
        </div>
    );
}
