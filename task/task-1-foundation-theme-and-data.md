# Task 1: Foundation, Design System, Textured Canvas & Structured Data

> **Master Spec:** Read [`../prompt.md`](../prompt.md) completely before starting. Every token, font, and constraint below aligns with it.

## Prerequisites
- Clean repository inspection of `/home/falcon/engins/asifisme` (Next.js 16.0.7, React 19.2, Tailwind CSS v4, TypeScript 5).
- No previous tasks required; this is **Task 1 of 5**.

## Objective
Clean up legacy broken files, configure static export cleanly for GitHub Pages, establish the nocturnal ink-on-paper design system (fonts, CSS custom properties, speckled background canvas, dark/light theme toggle without flash), and build the complete strongly-typed data layer for Asif Faisal.

---

## Files to Clean Up / Modify / Create

### Clean Up
1. Remove obsolete legacy artifacts that break or clutter the new portfolio:
   - Delete `app/data.txt` (old resume scratch file).
   - Remove empty directory `app/(page)` if present.
   - Replace the broken import in `app/page.tsx` with a temporary clean placeholder shell (Task 2 will build the full Home Table of Contents) so `npm run build` passes cleanly at the end of Task 1.

### Modify
2. `next.config.ts`
   - Ensure static export is explicitly enabled:
     ```ts
     import type { NextConfig } from "next";

     const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

     const nextConfig: NextConfig = {
       output: "export",
       basePath,
       assetPrefix: basePath,
       images: { unoptimized: true },
       trailingSlash: true,
     };

     export default nextConfig;
     ```
3. `app/layout.tsx`
   - Restore the missing `<body>` element (currently `app/layout.tsx` renders an empty `<html>` tag).
   - Load Google Fonts via `next/font/google`:
     - `Metamorphous` (`weight: "400"`, `subsets: ["latin"]`, `variable: "--font-display"`)
     - `EB_Garamond` (`weight: ["400", "500", "600", "700"]`, `style: ["normal", "italic"]`, `subsets: ["latin"]`, `variable: "--font-serif"`)
     - `JetBrains_Mono` (`weight: ["400", "500"]`, `subsets: ["latin"]`, `variable: "--font-mono"`)
   - Set rich site-wide `Metadata` (`title.default`, `title.template: "%s — Asif Faisal"`, description, authors, `alternates.types` for RSS `/feed.xml`).
   - Add `suppressHydrationWarning` on `<html>` and include a tiny synchronous inline `<script>` in `<head>` that reads `localStorage.getItem("asifisme-theme")` and sets `document.documentElement.dataset.theme` to `"light"` or `"dark"` (defaulting to `"dark"`) before first paint.
   - Wrap `{children}` in `<ThemeProvider>` and render the fixed speckled paper background overlay (`<PaperTexture />`) behind the main layer.
4. `app/globals.css`
   - Replace legacy resume utility classes (`section-title`, `job-title`, `chip`, etc.) and unused shadcn neutral theme clutter with the clean **Nocturnal Literary & Archival Paper Design System**:
     - Define CSS custom properties on `:root` / `[data-theme="dark"]` (`#0e0e0f` background, `#ee3b3b` ink, `#ff6b6b` bright ink, `#bd3636` muted ink, `rgba(238,59,59,0.36)` rule, `rgba(238,59,59,0.06)` subtle surface) and `[data-theme="light"]` (`#f6f1e7` parchment, `#b81d24` carmine ink, `#841016` bright ink, `#964045` muted ink, `rgba(184,29,36,0.30)` rule, `rgba(184,29,36,0.05)` subtle surface).
     - Set `color-scheme: dark;` on dark and `color-scheme: light;` on light.
     - Register `--font-display`, `--font-serif`, `--font-mono` in `@theme inline` so Tailwind utility classes (`font-display`, `font-serif`, `font-mono`) work cleanly.
     - Add reusable editorial CSS classes:
       - `.paper-texture`: fixed full-viewport speckle/grain overlay using an inline SVG noise/starry-dust data URI (lightweight, crisp, `pointer-events: none`, distinct subtle opacity for dark vs. light mode, hidden on `@media print`).
       - `.editorial-link`: thin literary underline (`text-underline-offset: 4px`, `text-decoration-thickness: 1px`, muted underline color transitioning smoothly to `--ink-bright` on hover).
       - `.drop-cap::first-letter` (or `.drop-cap-letter` helper class): classic 2-line editorial drop cap in `var(--font-display)` with exact alignment so line 1–2 sit flush beside it and line 3 flows smoothly underneath.
       - `.toc-leader`: flexible crisp dotted leader pattern between chapter name and Roman numeral.
       - Clean `:focus-visible` outline (`1px dashed var(--ink-bright)`, `outline-offset: 3px`) and `::selection` styling.
       - `@media (prefers-reduced-motion: reduce)` safeguard disabling transitions/animations.

### Create
5. `lib/utils.ts`
   - Keep `cn()` helper (`clsx` + `tailwind-merge`).
   - Add `withBasePath(path: string): string` using `process.env.NEXT_PUBLIC_BASE_PATH || ""` so `/asif.jpeg` and static links work both at root `/` and project subpath `/asifisme/`.
6. `components/ThemeProvider.tsx` & `components/ThemeToggle.tsx`
   - Client context managing `theme: "dark" | "light"` synced with `document.documentElement.dataset.theme` and `localStorage` key `"asifisme-theme"`.
   - `ThemeToggle`: minimal accessible `<button>` (`aria-label`, `title`) displaying a bespoke delicate outline **crescent moon** SVG (matching the bottom center icon in the dark mode screenshot) when dark, and a delicate **minimal sun / light-glyph** SVG when light. Zero clunky pill backgrounds — pure ink icon with subtle hover glow.
7. `components/PaperTexture.tsx`
   - Lightweight decorative background component (`aria-hidden="true"`) rendering the fine speckled starry/paper grain layer over `--bg`. Make sure speckles resemble fine charcoal cardstock dust (like the reference screenshots), NOT coarse TV static!
8. `lib/site-config.ts`
   - Site metadata (`name: "Asif Faisal"`, `firstName: "ASIF"`, `lastName: "FAISAL"`, `subtitle: "Full-Stack Software Developer"`, `edition: "v. I"`, `siteUrl`, `email`, `phone`, `location`, `socials`).
   - Ordered `CHAPTERS` array defining the 6 book chapters (`ABOUT` `I`, `WORK` `II`, `THOUGHTS` `III`, `ARCHIVE` `IV`, `RSS` `V`, `RESUME` `VI`) with `slug`, `label`, `roman`, `href`, and `isExternalOrFeed`.
9. `lib/profile-data.ts`
   - Complete, strongly-typed data arrays populated with Asif Faisal's real details from `prompt.md`:
     - `aboutParagraphs` / structured bio links
     - `experiences` (Exoveon Ltd., OrbitX, Miicon Solutions)
     - `selectedWork` (5 authentic engineering systems/case studies: Multi-Tenant SaaS Architecture, Centralized API Integration Gateway, Double-Entry HR Accounting & Immutable Wallet Ledger, AI Multilingual Feedback & Sentiment Engine, Enterprise Multi-Warehouse Inventory & HRMS)
     - `skillGroups` (Backend & Systems, Frontend, Data & Messaging, Cloud & DevOps)
     - `education` (JUST BBA in Finance & Banking)
     - `certifications` (EDGE Python Data Analysis w/ URL, Ostad Full-Stack w/ URL, Google Cloud Fundamentals)
     - `archiveEditions` (site versions `v. I` Nocturnal Monograph 2026 & `v. 0` Euro Resume 2025, plus technical colophon entries)
10. `lib/thoughts.ts`
    - Type definitions for essays (`Essay`, `EssayBlock` supporting `paragraph`, `heading`, `subheading`, `code`, `quote`, `list`) and a helper `getEssaysGroupedByYear()` + `getEssayBySlug(slug)` + `getAllEssaySlugs()`.
    - Include initial placeholder or starter export (full 6–8 essays will be authored/finalized in Task 4, or scaffolded cleanly here with types ready).

---

## Anti-Patterns to Avoid
- Do **NOT** install additional npm packages (no `next-themes`, no `framer-motion`). A clean 40-line `ThemeProvider` + inline `<script>` has zero hydration bugs and zero bundle weight.
- Do **NOT** leave `package-lock.json` out of sync.
- Do **NOT** use coarse opaque noise that reduces readability — keep the speckled background subtle and atmospheric.

---

## Definition of Done & Verification
1. `app/layout.tsx` cleanly loads `Metamorphous`, `EB_Garamond`, and `JetBrains_Mono` with zero font warnings.
2. Theme toggle switches smoothly between dark (`#0e0e0f` / `#ee3b3b`) and light (`#f6f1e7` / `#b81d24`) and persists across page reloads with zero flash.
3. All TypeScript interfaces and data files compile strictly with zero `any`.
4. Run and confirm all pass with exit code 0:
   ```bash
   npm run lint && npx tsc --noEmit && npm run build
   ```
5. Confirm `./out/index.html` is generated cleanly by `next build`.
