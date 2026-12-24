import Link from "next/link";
import { CHAPTERS } from "@/lib/site-config";
import { withBasePath } from "@/lib/utils";

export function TableOfContents() {
    return (
        <nav
            aria-label="Table of Contents"
            className="mt-8 w-full max-w-[440px] sm:mt-12 sm:max-w-[460px]"
        >
            <ol className="space-y-1.5 sm:space-y-3.5">
                {CHAPTERS.map((chapter) => {
                    const rowClassName =
                        "group flex min-h-[44px] w-full items-center gap-3 py-1.5 text-[var(--ink)] transition-all duration-200 hover:text-[var(--ink-bright)] focus-visible:text-[var(--ink-bright)] active:scale-[0.99] active:text-[var(--ink-bright)] sm:min-h-[36px] sm:items-baseline sm:py-0.5";

                    const rowContent = (
                        <>
                            <span className="shrink-0 font-serif text-[1rem] tracking-[0.14em] uppercase transition-transform duration-200 group-hover:translate-x-0.5 sm:text-[1.05rem]">
                                {chapter.label}
                            </span>
                            <span
                                aria-hidden="true"
                                className="toc-leader opacity-55 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                            />
                            <span className="min-w-[2.4ch] shrink-0 text-right font-serif text-[1rem] tracking-[0.06em] sm:text-[1.05rem]">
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
        </nav>
    );
}
