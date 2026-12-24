"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
    className?: string;
}

/**
 * Purely decorative nocturnal crescent colophon emblem.
 * The portfolio is dark-mode-only, so this glyph preserves the literary
 * chapbook signature without exposing a broken light-mode toggle.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "no-print inline-flex h-8 w-8 items-center justify-center text-[var(--ink)] opacity-85 select-none",
                className,
            )}
        >
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[19px] w-[19px]"
            >
                <path d="M14.5 3.6a8.4 8.4 0 1 0 5.9 14.3A6.7 6.7 0 0 1 14.5 3.6Z" />
                <path
                    d="M11.6 6.2a5.8 5.8 0 0 0 4.8 10.6"
                    strokeWidth="0.85"
                    opacity="0.7"
                />
            </svg>
        </span>
    );
}
