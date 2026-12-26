import Link from "next/link";
import { MissionPeek } from "@/components/MissionPeek";
import { CHAPTERS } from "@/lib/site-config";
import { withBasePath } from "@/lib/utils";

export function TableOfContents() {
    return (
        <nav
            aria-label="Table of Contents"
            className="relative mt-8 w-full max-w-[28.75rem] sm:mt-10 sm:max-w-[26.25rem] lg:mt-12 lg:max-w-none"
        >
            <ol className="w-[62%] space-y-1 sm:w-full lg:grid lg:grid-cols-5 lg:gap-4 lg:space-y-0">
                {CHAPTERS.map((chapter) => {
                    const rowClassName =
                        "group flex min-h-[44px] w-full items-center gap-3 py-1 text-[var(--ink)] transition-colors duration-200 hover:text-[var(--ink-bright)] focus-visible:text-[var(--ink-bright)] active:text-[var(--ink-bright)] lg:flex-col-reverse lg:items-start lg:gap-0.5 lg:border-t lg:border-[#4a4236] lg:pt-3 lg:pb-2 lg:hover:border-[var(--primary)]";

                    const rowContent = (
                        <>
                            <span className="shrink-0 font-serif text-[1rem] tracking-[0.12em] uppercase sm:text-[1.05rem]">
                                {chapter.label}
                            </span>
                            <span
                                aria-hidden="true"
                                className="toc-leader opacity-40 transition-opacity duration-200 group-hover:opacity-85 group-focus-visible:opacity-85 lg:hidden"
                            />
                            <span className="min-w-[2.4ch] shrink-0 text-right font-serif text-[1rem] tracking-[0.06em] text-[var(--ink-muted)] transition-colors duration-200 group-hover:text-[var(--primary)] lg:text-left">
                                {chapter.roman}
                            </span>
                        </>
                    );

                    return (
                        <li key={chapter.slug}>
                            {chapter.isStaticFile ? (
                                <a
                                    href={withBasePath(chapter.href)}
                                    className={rowClassName}
                                >
                                    {rowContent}
                                </a>
                            ) : (
                                <Link
                                    href={chapter.href}
                                    className={rowClassName}
                                >
                                    {rowContent}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
            <MissionPeek place="phone" />
        </nav>
    );
}
