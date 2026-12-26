import React from "react";
import { cn } from "@/lib/utils";

interface PageSectionProps {
    id: string;
    title: string;
    /** The first section on a page needs no rule or space above it. */
    first?: boolean;
    children: React.ReactNode;
}

export function PageSection({
    id,
    title,
    first = false,
    children,
}: PageSectionProps) {
    return (
        <section
            aria-labelledby={id}
            className={cn(
                !first && "mt-14 border-t border-[var(--rule)] pt-10"
            )}
        >
            <h2
                id={id}
                className="mb-5 font-serif text-[1.6rem] leading-tight text-[var(--foreground)] sm:text-[1.85rem]"
            >
                {title}
            </h2>
            {children}
        </section>
    );
}

interface PageLinkProps {
    href: string;
    className?: string;
    children: React.ReactNode;
}

/** A link to another site, opened in a new tab. */
export function OutsideLink({ href, className, children }: PageLinkProps) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn("editorial-link", className)}
        >
            {children}
        </a>
    );
}

/** A label on the left and its text on the right; stacked on phones. */
export function LabelledRows({
    items,
}: {
    items: readonly { label: string; value: string }[];
}) {
    return (
        <dl className="space-y-4 text-[1.08rem] leading-[1.65] sm:text-[1.14rem]">
            {items.map((item) => (
                <div
                    key={item.label}
                    className="grid grid-cols-1 gap-1 sm:grid-cols-[160px_1fr] sm:gap-5"
                >
                    <dt className="font-serif font-medium text-[var(--foreground)]">
                        {item.label}
                    </dt>
                    <dd>{item.value}</dd>
                </div>
            ))}
        </dl>
    );
}
