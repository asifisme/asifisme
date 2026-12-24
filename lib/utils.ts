import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

/**
 * Prefixes a root-relative path with NEXT_PUBLIC_BASE_PATH when deployed under
 * a GitHub Pages project subpath (e.g. `/asifisme`).
 * Deterministic between SSR/SSG and client hydration.
 */
export function withBasePath(path: string): string {
    if (!path) return BASE_PATH || "/";
    if (/^(?:https?:|mailto:|tel:)/i.test(path)) {
        return path;
    }
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return `${BASE_PATH}${normalized}`;
}

/**
 * Detects the active Next.js basePath at runtime in the browser (e.g. when
 * deployed under `/asifisme/` via `actions/configure-pages`) by inspecting the
 * loaded `/_next/` asset prefix, falling back to `NEXT_PUBLIC_BASE_PATH`.
 */
export function detectRuntimeBasePath(): string {
    if (BASE_PATH) return BASE_PATH;
    if (typeof document === "undefined") return "";

    try {
        const assetEl = document.querySelector<
            HTMLScriptElement | HTMLLinkElement
        >('script[src*="/_next/"], link[href*="/_next/"]');
        const rawUrl =
            assetEl instanceof HTMLScriptElement
                ? assetEl.src
                : assetEl instanceof HTMLLinkElement
                  ? assetEl.href
                  : "";
        if (rawUrl) {
            const parsed = new URL(rawUrl, window.location.origin);
            const idx = parsed.pathname.indexOf("/_next/");
            if (idx > 0) {
                return parsed.pathname.slice(0, idx).replace(/\/+$/, "");
            }
        }
    } catch {
        // Fall through to root path
    }
    return "";
}

/**
 * Client-side helper for dynamically fetched assets (like ambient audio) that
 * resolves the active subpath both at build time and at runtime.
 */
export function withRuntimeBasePath(path: string): string {
    if (!path) return detectRuntimeBasePath() || "/";
    if (/^(?:https?:|mailto:|tel:)/i.test(path)) {
        return path;
    }
    const prefix = detectRuntimeBasePath();
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return `${prefix}${normalized}`;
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
