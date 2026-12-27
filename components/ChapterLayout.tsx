import React from "react";
import { ChapterBackButton } from "@/components/ChapterBackButton";
import {
    ChapterFooter,
    type ChapterNavTarget,
} from "@/components/ChapterFooter";
import { cn } from "@/lib/utils";

interface ChapterLayoutProps {
    roman?: string;
    title: string;
    subtitle?: string;
    /** A sentence rather than a single word: smaller, and not in capitals. */
    longTitle?: boolean;
    chapterSlug?: string;
    wide?: boolean;
    prev?: ChapterNavTarget;
    next?: ChapterNavTarget;
    topBackHref?: string;
    topBackLabel?: string;
    hideChapterHeaderOnPrint?: boolean;
    children: React.ReactNode;
}

export function ChapterLayout({
    roman,
    title,
    subtitle,
    longTitle = false,
    chapterSlug,
    wide = false,
    prev,
    next,
    topBackHref = "/",
    topBackLabel = "Contents",
    hideChapterHeaderOnPrint = false,
    children,
}: ChapterLayoutProps) {
    const columnWidthClass = wide ? "max-w-[45.5rem]" : "max-w-[41.75rem]";

    return (
        <div className="flex min-h-dvh flex-col">
            <ChapterBackButton href={topBackHref} label={topBackLabel} />

            {/* Reading column */}
            <main
                className={cn(
                    "mx-auto w-full flex-1 px-5 pt-20 sm:px-6 sm:pt-16 print:max-w-none print:px-0 print:pt-0",
                    columnWidthClass
                )}
            >
                <header
                    className={cn(
                        "short:mt-3 short:mb-7 mt-2 mb-10 text-center sm:mt-6 sm:mb-16",
                        hideChapterHeaderOnPrint && "no-print"
                    )}
                >
                    {roman && (
                        <p
                            aria-label={`Chapter ${roman}`}
                            className="mb-3 font-serif text-base tracking-[0.16em] sm:mb-5 sm:text-lg"
                        >
                            {roman}
                        </p>
                    )}
                    <h1
                        className={
                            longTitle
                                ? "mx-auto max-w-[22ch] font-serif text-[2.1rem] leading-[1.16] font-medium text-balance sm:text-[2.9rem]"
                                : "font-display text-[2.25rem] leading-tight tracking-[0.07em] uppercase sm:text-5xl sm:tracking-[0.08em] md:text-[3.5rem]"
                        }
                    >
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mx-auto mt-4 max-w-[46ch] font-serif text-base text-[var(--ink-muted)] italic sm:text-lg">
                            {subtitle}
                        </p>
                    )}
                </header>

                {children}
            </main>

            <ChapterFooter
                prev={prev}
                next={next}
                wide={wide}
                chapterSlug={chapterSlug}
            />
        </div>
    );
}
