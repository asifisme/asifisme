import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

/**
 * Prefixes a root-relative path with NEXT_PUBLIC_BASE_PATH when deployed under
 * a GitHub Pages project subpath (e.g. `/asifisme`).
 */
export function withBasePath(path: string): string {
    if (!path) return BASE_PATH || "/";
    if (/^(?:https?:|mailto:|tel:)/i.test(path)) {
        return path;
    }
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return `${BASE_PATH}${normalized}`;
}

export function formatEditorialDate(isoDate: string): string {
    const date = new Date(`${isoDate}T00:00:00Z`);
    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    }).format(date);
}
