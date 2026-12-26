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
        getJourneyServerSnapshot
    );
    const greeting = useSyncExternalStore(
        subscribeGreeting,
        getGreetingSnapshot,
        getGreetingServerSnapshot
    );

    const visitedSet = new Set(visited);
    if (chapterSlug) {
        visitedSet.add(chapterSlug);
    }

    const total = JOURNEY_CHAPTERS.length;
    const count = visitedSet.size;
    const completedAll = count >= total;

    if (variant === "chapter") {
        const reflection = getChapterReflection(chapterSlug);
        return (
            <div className="mb-7 text-center">
                {completedAll ? (
                    <p className="mx-auto max-w-[46ch] font-serif text-sm leading-relaxed text-[var(--ink-muted)] italic sm:text-[0.95rem]">
                        You have read every chapter. Thank you.{" "}
                        <a
                            href={`mailto:${siteConfig.email}`}
                            className="editorial-link not-italic"
                        >
                            Say hello
                        </a>
                        .
                    </p>
                ) : reflection ? (
                    <p className="mx-auto max-w-[46ch] font-serif text-sm leading-relaxed text-[var(--ink-muted)] italic sm:text-[0.95rem]">
                        {reflection}
                    </p>
                ) : null}
            </div>
        );
    }

    // Home: a short welcome that follows the reader's progress
    return (
        <div>
            <p className="font-serif text-[0.95rem] leading-relaxed text-[var(--ink)] italic sm:text-base">
                {count === 0 ? (
                    <>{greeting}. Pick a chapter to begin.</>
                ) : completedAll ? (
                    <>
                        You have read every chapter. Thank you.{" "}
                        <a
                            href={`mailto:${siteConfig.email}`}
                            className="editorial-link not-italic"
                        >
                            Write to me
                        </a>
                        .
                    </>
                ) : (
                    <>
                        You have read {count} of {total} chapters.
                    </>
                )}
            </p>
        </div>
    );
}
