# Task 8: Welcome Journey Footer, Top-Left Calm Open-Source Audio Player & Production SEO

> **Master Prompt:** Read [`../prompt.md`](../prompt.md) completely before starting.

## Prerequisites
- **Tasks 1–7** completed, plus animated deep-space galaxy background with live lunar-phase Moon & Dhumketu (`components/PaperTexture.tsx`) and VS Code Monokai code blocks (`components/CodeBlock.tsx`).

## Objective
Add three cohesive finishing touches without disturbing the galaxy canvas or foreground typography:
1. A warm, poetic **Welcome & Journey-Aware Footer** that greets visitors on landing and evolves meaningfully as they explore Chapters `I`–`V`.
2. A **persistent top-left Calm Ambient Audio Player** backed by a locally downloaded **CC0 / Public Domain** calm nocturnal piano track (with smooth fade-in/out and a Web Audio API ambient fallback).
3. **Full Static SEO**: JSON-LD structured data (`Person`, `WebSite`, `TechArticle`, `BreadcrumbList`), a bespoke `1200×630` OpenGraph card (`public/og-image.png`), per-route canonical URLs, and static `app/manifest.ts`.

---

## Files to Create / Update

### 1. Journey State & Welcome/Completion Footer
- Create `lib/journey.ts` — Tear-free `useSyncExternalStore` local chapter-visit tracker (`localStorage` key `"asifisme-journey"`, zero hydration mismatch, zero React 19 hook warnings).
- Create `components/JourneyTracker.tsx` — Passive client listener (`usePathname`) recording visited chapters (`about`, `work`, `thoughts`, `archive`, `resume`).
- Create `components/JourneyFooterNote.tsx` — Renders the evolving welcome/progress/completion message + subtle `I · II · III · IV · V` visited chapter trail on `/` and chapter-specific closing reflections on inner pages.
- Update `app/page.tsx` — Integrate `<JourneyFooterNote variant="home" />` cleanly below the `v. I` edition stamp.
- Update `components/ChapterFooter.tsx` — Integrate quiet chapter sign-off reflection and subtle `I · II · III · IV · V` progress trail.

### 2. Top-Left Persistent Calm Open-Source Audio Player
- Download CC0 Public Domain calm piano audio (*Gymnopédie No. 1* by Erik Satie from Wikimedia Commons `File:Gymnopedie_No._1..ogg`, converted to compact `public/audio/calm-nocturne.mp3` + `public/audio/calm-nocturne.ogg` if `ffmpeg` is available, or universal browser format).
- Create `components/AmbientAudioProvider.tsx` — Persistent root-level audio controller with smooth volume fade-in (`0 → 0.22` over `1.4s`), fade-out (`0.22 → 0` over `0.6s`), seamless looping, zero unhandled autoplay errors, and a gentle Web Audio API warm-pad fallback.
- Create `components/AmbientAudioPlayer.tsx` — Whisper-minimal fixed **top-left** Play/Pause control (`Play Calm` / animated 3-bar equalizer) styled strictly in deep obsidian + crimson ink, hidden on `@media print`, respectful of `prefers-reduced-motion`.
- Update `components/ChapterLayout.tsx` & `app/thoughts/[slug]/page.tsx` — Ensure top folio bar spacing (`pt-16 sm:pt-10` or responsive padding) guarantees zero overlap with the fixed top-left audio button on `375px`, `768px`, and `1440px` viewports.
- Update `app/archive/page.tsx` — Add brief CC0 public-domain audio credit in the Colophon.

### 3. Production Static SEO
- Generate bespoke `1200×630` dark-galaxy crimson OpenGraph PNG at `public/og-image.png`.
- Create `components/JsonLd.tsx` — Reusable JSON-LD `<script type="application/ld+json">` renderer.
- Create `app/manifest.ts` (`export const dynamic = "force-static";`).
- Update `app/layout.tsx` — Mount `<AmbientAudioProvider>`, `<AmbientAudioPlayer />`, `<JourneyTracker />`, global `Person` + `WebSite` JSON-LD, enriched `keywords`, `robots`, `openGraph.images`, and `twitter` (`summary_large_image`) metadata.
- Update `app/page.tsx`, `app/about/page.tsx`, `app/work/page.tsx`, `app/thoughts/page.tsx`, `app/thoughts/[slug]/page.tsx`, `app/archive/page.tsx`, and `app/resume/page.tsx` — Add explicit `alternates.canonical` on every route, plus `TechArticle` + `BreadcrumbList` JSON-LD on every `/thoughts/[slug]/` page.

---

## Anti-Patterns to Avoid
- Do **NOT** hotlink remote audio URLs at runtime—always download open-source CC0 audio locally into `public/audio/` and resolve via `withBasePath()`.
- Do **NOT** force noisy unmuted autoplay or emit unhandled browser `NotAllowedError` logs.
- Do **NOT** let the top-left audio button collide with `← Contents` or `← Thoughts` on mobile screens.
- Do **NOT** modify `components/PaperTexture.tsx` or `components/CodeBlock.tsx`.

---

## Verification Checklist
1. Verify `public/audio/calm-nocturne.*` and `public/og-image.png` (`1200×630`) exist and export cleanly into `./out/`.
2. Run:
   ```bash
   npm run lint && npx tsc --noEmit && npm run build
   ```
3. Validate JSON-LD parses cleanly in `out/index.html` and `out/thoughts/*/index.html`, and verify `out/manifest.webmanifest`, `out/sitemap.xml`, `out/robots.txt`, and `out/feed.xml`.
4. Smoke-test `NEXT_PUBLIC_BASE_PATH=/asifisme npm run build`, then restore default `npm run build`.
