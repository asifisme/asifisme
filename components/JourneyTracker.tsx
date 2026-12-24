"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
    markChapterVisited,
    resolveChapterSlugFromPathname,
} from "@/lib/journey";

/**
 * Passively records visited book chapters in localStorage (zero external
 * analytics or cookies) so the landing and chapter footers can acknowledge
 * the visitor's reading journey.
 */
export function JourneyTracker() {
    const pathname = usePathname();

    useEffect(() => {
        const slug = resolveChapterSlugFromPathname(pathname);
        if (slug) {
            markChapterVisited(slug);
        }
    }, [pathname]);

    return null;
}
