import Link from "next/link";
import type { EssayYearGroup } from "@/lib/thoughts";

interface ThoughtsTimelineProps {
    groups: EssayYearGroup[];
}

export function ThoughtsTimeline({ groups }: ThoughtsTimelineProps) {
    return (
        <div className="mx-auto max-w-[41.25rem] space-y-10 sm:space-y-12">
            {groups.map((group) => (
                <section
                    key={group.year}
                    aria-labelledby={`thoughts-year-${group.year}`}
                >
                    <ol className="space-y-6 sm:space-y-8">
                        {group.essays.map((essay, index) => {
                            const isFirstInYear = index === 0;

                            return (
                                <li
                                    key={essay.slug}
                                    className="grid grid-cols-1 gap-y-3 sm:grid-cols-[175px_1fr] sm:items-start sm:gap-x-7"
                                >
                                    {isFirstInYear ? (
                                        <div className="flex items-center gap-4 sm:pt-[0.6rem]">
                                            <time
                                                id={`thoughts-year-${group.year}`}
                                                dateTime={String(group.year)}
                                                className="shrink-0 font-serif text-sm tracking-[0.06em] text-[var(--ink-muted)]"
                                            >
                                                {group.year}
                                            </time>
                                            <span
                                                aria-hidden="true"
                                                className="h-px flex-1 bg-[var(--rule)]"
                                            />
                                        </div>
                                    ) : (
                                        <div
                                            aria-hidden="true"
                                            className="hidden sm:block"
                                        />
                                    )}

                                    <div className="py-1 sm:py-0">
                                        <Link
                                            href={`/thoughts/${essay.slug}/`}
                                            className="editorial-link inline font-serif text-[1.14rem] leading-[1.48] sm:text-[1.35rem] sm:leading-[1.45]"
                                        >
                                            {essay.title}
                                        </Link>
                                        <p className="mt-1 font-serif text-sm text-[var(--ink-muted)]">
                                            {essay.readingTime}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </section>
            ))}
        </div>
    );
}
