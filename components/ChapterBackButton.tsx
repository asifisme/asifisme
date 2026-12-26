import Link from "next/link";

interface ChapterBackButtonProps {
    href: string;
    label: string;
}

/**
 * Mobile-first, ergonomic persistent top-left Back pill mirroring the
 * top-right Play Music button with safe-area support and >= 40px tap comfort.
 */
export function ChapterBackButton({ href, label }: ChapterBackButtonProps) {
    return (
        <Link
            href={href}
            aria-label={`Back to ${label}`}
            className="no-print group fixed top-[max(0.875rem,env(safe-area-inset-top))] left-[max(0.875rem,env(safe-area-inset-left))] z-30 inline-flex min-h-[40px] pointer-coarse:min-h-[44px] short:top-3 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)]/92 px-3 py-2 font-serif text-xs tracking-[0.1em] uppercase text-[var(--muted-foreground)] shadow-[0_8px_24px_rgba(0,0,0,0.68)] backdrop-blur-md transition-all duration-200 hover:border-[#4a4236] hover:bg-[var(--secondary)] hover:text-[var(--foreground)] active:scale-[0.97] sm:top-7 sm:left-8 sm:min-h-[42px] sm:gap-2 sm:px-4 sm:tracking-[0.12em]"
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
            >
                <path d="M13 8H3.5" />
                <path d="M7.5 3.8 3.3 8l4.2 4.2" />
            </svg>
            <span className="font-medium">{label}</span>
        </Link>
    );
}
