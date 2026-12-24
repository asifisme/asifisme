# Task 5: Chapters IV (`ARCHIVE`), V (`RSS`), VI (`RESUME`), SEO & End-to-End Verification

> **Master Spec:** Read [`../prompt.md`](../prompt.md) completely before starting.

## Prerequisites
- **Tasks 1–4** completed and building cleanly.

## Objective
Complete the remaining three chapters of the book (**IV · Archive**, **V · Static RSS Feed**, **VI · Printable Resume**), add static SEO artifacts (`sitemap.xml`, `robots.txt`), polish accessibility and print styles, and perform comprehensive static-export verification for GitHub Pages.

---

## 1. Chapter IV — Archive Page (`app/archive/page.tsx`)

Export static page `metadata` (`title: "Archive"`). Wrap in `<ChapterLayout roman="IV" title="ARCHIVE" prev={{ label: "Thoughts", roman: "III", href: "/thoughts/" }} next={{ label: "Resume", roman: "VI", href: "/resume/" }}>`.

Include three curated literary sections:
1. **Site Editions (Portfolio History)**:
   - Inspired by Lynn Fisher's annual portfolio archive tradition, document Asif's site evolution:
     - **`v. I — Nocturnal Monograph (2026)`** *(Current)*: The literary chapbook redesign — Metamorphous & EB Garamond typography, crimson-on-charcoal & archival paper dual themes, static Next.js 16 export, RSS feed, and integrated technical essays.
     - **`v. 0 — Euro A4 Resume Edition (2025)`**: The initial single-page printable European A4 resume built in Next.js + Tailwind CSS with PDF export, which evolved into this full personal monograph.
2. **Colophon**:
   - Concise book-style colophon detailing how the site is made:
     - Typeset in *Metamorphous*, *EB Garamond*, and *JetBrains Mono*.
     - Built with Next.js App Router, React, and Tailwind CSS — statically exported with zero trackers, zero analytics cookies, and zero external ad scripts.
     - Deployed continuously via GitHub Actions to GitHub Pages.
3. **Milestones & Credentials Log**:
   - Compact chronological ledger (2020–2026) listing degree completion at JUST, EDGE BCC Data Analysis certification, Ostad Full-Stack completion, Google Cloud Fundamentals, and major engineering chapters.

---

## 2. Chapter V — Static RSS 2.0 Feed (`app/feed.xml/route.ts`)

Generate a valid, standards-compliant **RSS 2.0 XML feed** compatible with Next.js static export (`output: "export"`):

- **MANDATORY**: Add `export const dynamic = "force-static";` at top of `app/feed.xml/route.ts`.
- Resolve base site URL from `process.env.NEXT_PUBLIC_SITE_URL || "https://asifisme.github.io"` combined safely with `process.env.NEXT_PUBLIC_BASE_PATH || ""`.
- Implement a clean XML escape helper (`&`, `<`, `>`, `"`, `'`) so titles/descriptions never break XML parsing.
- Emit valid `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">` containing:
  - `<channel>` with `<title>Asif Faisal — Thoughts</title>`, `<link>`, `<description>`, `<language>en-us</language>`, `<lastBuildDate>`, and `<atom:link href=".../feed.xml" rel="self" type="application/rss+xml" />`.
  - One `<item>` per essay in `lib/thoughts.ts` (sorted newest first) with `<title>`, `<link>`, `<guid isPermaLink="true">`, `<pubDate>` (valid RFC-822 UTC string via `new Date(essay.date).toUTCString()`), and `<description>`.
- Return `new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } })`.
- Confirm `app/layout.tsx` includes RSS autodiscovery in `metadata.alternates.types`:
  ```ts
  alternates: {
    types: {
      "application/rss+xml": withBasePath("/feed.xml"),
    },
  },
  ```

---

## 3. Chapter VI — Printable Resume Page (`app/resume/page.tsx` + `components/PrintResumeButton.tsx`)

Export static page `metadata` (`title: "Resume"`). Wrap in `<ChapterLayout roman="VI" title="RESUME" wide prev={{ label: "Archive", roman: "IV", href: "/archive/" }} next={undefined}>`.

### Dual-Purpose Design (On-Screen Literary View + Clean Print/PDF A4 Sheet)
- **On-Screen View**:
  - Stays 100% faithful to the nocturnal crimson / light archival book aesthetic.
  - Top quiet action row (`no-print`): concise metadata + minimal bordered button `<PrintResumeButton />` (`Print / Save as PDF`, triggers `window.print()`).
  - Clean, scannable typographic CV layout covering all verified details from `lib/profile-data.ts`:
    - Header block: Name, Role, Location, Email, Phone (`+880 1516-373037`), GitHub, LinkedIn, LeetCode.
    - Summary paragraph.
    - Experience (Exoveon Ltd., OrbitX, Miicon Solutions — with crisp impact bullets).
    - Selected Projects / Core Systems.
    - Technical Skills (categorized cleanly).
    - Education (JUST — BBA in Finance & Banking).
    - Certifications (with clickable links).
- **Print Stylesheet (`@media print` in `app/globals.css`)**:
  - Hide `.no-print` elements (top folio nav, bottom chapter footer, theme toggle, print button, `.paper-texture` overlay).
  - Override CSS variables inside `@media print` to crisp ink-saving black-on-white (`--bg: #ffffff; --ink: #111111; --ink-bright: #000000; --ink-muted: #444444; --rule: #cccccc;`).
  - Set `@page { size: A4; margin: 14mm 16mm; }`, tighten vertical spacing slightly, prevent awkward page breaks inside job/project blocks (`break-inside: avoid`), and ensure clean, executive-ready PDF output directly from the browser's Print dialog (zero `html-to-image` or `jspdf` glitches!).

---

## 4. Static SEO Artifacts (`app/sitemap.ts` & `app/robots.ts`)

- Create `app/sitemap.ts` with `export const dynamic = "force-static";` listing `/`, `/about/`, `/work/`, `/thoughts/`, every `/thoughts/<slug>/`, `/archive/`, and `/resume/`.
- Create `app/robots.ts` with `export const dynamic = "force-static";` allowing all crawlers and pointing `sitemap` to `${siteUrl}/sitemap.xml`.

---

## 5. Final Quality Assurance & Static Export Verification

Run through this full checklist and fix every single issue before finishing:

1. **Link & BasePath Integrity**:
   - Verify all internal links use Next.js `<Link>` (or `withBasePath()` for `/asif.jpeg` and `/feed.xml`).
   - Verify zero dead links across all 6 chapters (`I`–`VI`), all 7 essays, and external certificates/profiles.
2. **Visual & Theme Audit**:
   - Inspect both **Dark Mode** and **Light Mode** on every route (`/`, `/about/`, `/work/`, `/thoughts/`, `/thoughts/<slug>/`, `/archive/`, `/resume/`, `/404`).
   - Confirm no FOWT (flash of wrong theme) on hard reload.
   - Confirm contrast ratios meet WCAG AA in both themes.
   - Confirm mobile (`375px`), tablet (`768px`), and desktop (`1440px`) have zero horizontal scrollbars (`overflow-x`).
3. **Build, Typecheck, Lint & Dual-BasePath Export Test**:
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```
   Verify all expected static files exist inside `./out`:
   - `out/index.html`
   - `out/about/index.html`
   - `out/work/index.html`
   - `out/thoughts/index.html`
   - `out/thoughts/<all-7-slugs>/index.html`
   - `out/archive/index.html`
   - `out/resume/index.html`
   - `out/feed.xml` (verify well-formed XML!)
   - `out/sitemap.xml`
   - `out/robots.txt`
   - `out/404.html`
   - `out/asif.jpeg`
4. **GitHub Pages Project-Subpath Smoke Test**:
   ```bash
   NEXT_PUBLIC_BASE_PATH=/asifisme npm run build
   ```
   Confirm build succeeds cleanly with prefixed paths, then re-run standard `npm run build` so `./out` reflects default config.

---

## Files to Create / Modify
- Create `app/archive/page.tsx`
- Create `app/feed.xml/route.ts`
- Create `app/resume/page.tsx`
- Create `components/PrintResumeButton.tsx`
- Create `app/sitemap.ts`
- Create `app/robots.ts`
- Update `app/globals.css` (refined `@media print` A4 rules)
- Update `app/layout.tsx` (verify RSS autodiscovery + complete OpenGraph metadata)

---

## Definition of Done
- Every chapter `I` through `VI` is live, cohesive, accessible, responsive, and faithful to the nocturnal literary monograph aesthetic.
- `feed.xml`, `sitemap.xml`, `robots.txt`, and every HTML route export cleanly into `./out` ready for `.github/workflows/nextjs.yml`.
- Zero ESLint warnings/errors, zero TypeScript errors, zero broken assets or console errors.
