# Portfolio Experience Upgrade Prompt — Welcome Journey Footer, Calm Ambient Audio & Production SEO (`asifisme`)

> **Execution Rule:** Read this entire prompt before writing code. **Preserve** all existing design foundations verbatim: the pure-black animated deep-space galaxy background with live lunar-phase Moon and Dhumketu comet (`components/PaperTexture.tsx`), dark-mode-only luminous crimson typography (`#f54242`), VS Code Monokai Dark syntax-highlighted code blocks (`components/CodeBlock.tsx`), and all current content across Chapters `I`–`V` (`ABOUT`, `WORK`, `THOUGHTS`, `ARCHIVE`, `RESUME`).
>
> **Companion Task Spec:** [`task/task-8-welcome-journey-ambient-audio-and-seo.md`](./task/task-8-welcome-journey-ambient-audio-and-seo.md)

---

## 1. Creative & Engineering Objective

Elevate the portfolio from an impressive static book into a **deeply memorable, calming, human experience** while achieving **100/100 technical SEO readiness** for static GitHub Pages deployment:

1. **Welcome & Journey-Aware Poetic Footer**: Warmly welcomes visitors arriving on the landing page, gently tracks their reading journey locally across Chapters `I`–`V` (zero tracking cookies / zero external analytics), and rewards them with thoughtful, evolving farewell messages as they explore and complete the book.
2. **Top-Left Persistent Calm Ambient Audio Player**: Downloads a genuine **open-source / CC0 Public Domain** serene piano/ambient recording into `public/audio/`, serves it locally with smooth fade-in/fade-out and continuous playback across page navigation, paired with a whisper-minimal top-left Play/Pause control and a graceful Web Audio API fallback.
3. **Production-Grade Static SEO**: Adds Schema.org JSON-LD (`Person`, `WebSite`, `TechArticle`, `BreadcrumbList`), a bespoke 1200×630 dark-galaxy crimson OpenGraph social card (`public/og-image.png`), per-route canonical URLs, rich metadata keywords/robots directives, and a static Web App Manifest (`app/manifest.ts`).

---

## 2. Pillar I — Welcome & Journey-Aware Literary Footer

### 2.1 Visitor Journey State (`components/JourneyProvider.tsx` or `lib/journey.ts`)
- Track visited chapter slugs (`"about"`, `"work"`, `"thoughts"`, `"archive"`, `"resume"`) strictly client-side in `localStorage` (key: `"asifisme-journey"`) using a tear-free `useSyncExternalStore` store (zero React 19 `set-state-in-effect` lint warnings, zero hydration mismatches, zero third-party trackers).
- Automatically record a chapter as visited when the visitor opens its route (`usePathname()` inside a tiny passive tracker component mounted in `app/layout.tsx`).
- Support time-of-day poetic greeting on the client (`morning` / `afternoon` / `evening` / `late night`) with a calm, hydration-safe SSR fallback (*"Welcome, curious reader — take your time beneath the quiet sky."*).

### 2.2 Landing Page Footer (`app/page.tsx` + `components/JourneyFooterNote.tsx`)
Render a refined, atmospheric welcome-and-journey note cleanly integrated into the landing page footer (beneath the `v. I` edition marker), adapting gracefully to the visitor's progress:

- **0 Chapters Visited (First Arrival — Welcome State)**:
  - Warm poetic greeting: *"Good evening, traveler — welcome to this quiet corner under the moon."* (adapts gently by local time of day).
  - Subtle invitation: *"Open any chapter above to begin your journey—or tap play at top-left for calm sound."*
- **1–2 Chapters Visited (Journey Underway)**:
  - *"Your journey has begun — {count} of 5 chapters explored. Wander at your own pace."*
- **3–4 Chapters Visited (Deep Reader)**:
  - *"Thank you for lingering this far — {count} of 5 chapters read. Only a page or two remain in this edition."*
- **All 5 Chapters Visited (Full Journey Complete — Delight & Impression)**:
  - *"You've walked through every chapter of this edition. Thank you for spending a quiet moment here—if our paths should cross in code or business, my door is always open."*
  - Subtle direct correspondence link (`Write to Asif → mailto:f.asif.official@gmail.com`).
- **Subtle Roman Journey Trail (`I · II · III · IV · V`)**:
  - Beneath the note, display the five tiny Roman numerals (`I · II · III · IV · V`) as clickable chapter links where visited chapters glow gently in `--ink-bright` and unvisited chapters remain softly muted (`opacity-45`), with accessible `aria-label` (e.g., `"Chapter I About (visited)"`).

### 2.3 Inner Chapter Footer Sign-Off (`components/ChapterFooter.tsx`)
- Keep the existing clean 3-column book navigation (`← Prev | Contents | Next →`), and add a whisper-subtle, 1-line italic chapter-specific reflection above the folio divider (zero clutter, `no-print`):
  - **After `I · About`**: *"Now that we've met, step into the systems and ventures I've built."*
  - **After `II · Work`**: *"Behind every system are architectural tradeoffs recorded in Thoughts."*
  - **After `III · Thoughts`**: *"Thank you for reading deeply—browse the Archive or Resume next."*
  - **After `IV · Archive`**: *"One final leaf remains—view the print-ready Resume ahead."*
  - **After `V · Resume`**: *"Thank you for completing the journey—feel free to reach out anytime."*
- Also surface the subtle `I · II · III · IV · V` progress trail cleanly in the footer center.

---

## 3. Pillar II — Top-Left Persistent Calm Ambient Audio Player

### 3.1 Open-Source / Public Domain Calm Audio Asset (Downloaded Locally)
- Download a verified **CC0 1.0 Public Domain** calm solo piano / nocturnal ambient recording from Wikimedia Commons into `public/audio/` during implementation (do **NOT** hotlink external URLs that break, rate-limit, or fail CORS!):
  - **Primary Source**: Erik Satie — *Gymnopédie No. 1* (`https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg`, **CC0 1.0 Universal Public Domain Dedication**) — or Claude Debussy — *Clair de Lune* (Public Domain, Wikimedia Commons).
  - Save cleanly into `public/audio/calm-nocturne.ogg` (and if `ffmpeg` is available locally, transcode a compact ~128kbps `public/audio/calm-nocturne.mp3` alongside it so Safari, iOS, Chrome, and Firefox all decode natively with zero compatibility gaps; otherwise pick an MP3/OGG format universally supported by modern browsers).
  - Always resolve audio URLs through `withBasePath("/audio/...")` so playback works both at root `/` and on GitHub Pages subpaths (`/asifisme/`).
  - **Zero-Failure Web Audio Fallback**: If `<audio>` fails to decode or load on any browser/network, seamlessly synthesize a gentle, ultra-warm low-passed ambient chord pad via native Web Audio API so the Play button **always** delivers calm, pleasing sound.
  - Credit the CC0 public-domain recording respectfully in Chapter IV (`/archive/` Colophon).

### 3.2 Persistent Top-Left Audio Control (`components/AmbientAudioProvider.tsx` & `components/AmbientAudioPlayer.tsx`)
- Mount `AmbientAudioProvider` and `AmbientAudioPlayer` in `app/layout.tsx` so **music plays continuously and uninterrupted** as the visitor navigates from `/` → `/about/` → `/work/` → `/thoughts/` → `/thoughts/[slug]/` → `/archive/` → `/resume/`.
- **Position & Zero-Collision Layout**:
  - Fixed at **top-left** (`fixed top-5 left-5 sm:top-7 sm:left-7 z-30 no-print`).
  - **Layout Check (CRITICAL)**: Inner pages (`ChapterLayout.tsx` and `app/thoughts/[slug]/page.tsx`) currently place `← Contents` / `← Thoughts` at the top-left of the centered `668px`–`728px` column. On smaller viewports (`< 960px`), a fixed top-left button could overlap `← Contents`! Solve this cleanly:
    - Ensure the top folio bar in `ChapterLayout.tsx` and `app/thoughts/[slug]/page.tsx` has clean top padding / offset (`pt-16 sm:pt-10`) on narrow viewports (or place `← Contents` cleanly centered/right-shifted on `< 1024px`) so the top-left audio button **NEVER** overlaps any text or navigation link at `375px`, `768px`, `1024px`, or `1440px`!
- **Aesthetic & Audio Polish**:
  - Whisper-minimal nocturnal crimson-on-obsidian pill/frame (`border border-[var(--rule)] bg-[#07070a]/75 backdrop-blur-sm px-3 py-1.5`), blending effortlessly into the galaxy canvas without looking like a loud music widget.
  - Shows a crisp minimal **Play / Pause** SVG glyph + 3 tiny gently breathing crimson equalizer bars when active + concise serif/mono label:
    - Paused state: `Play Calm` (desktop) / crisp Play icon (compact mobile) with `aria-label="Play calm ambient music"`.
    - Playing state: `Pause` + animated bars + quiet track title tooltip (`Gymnopédie No. 1 · Calm Nocturne`).
  - **Gentle Acoustic Envelope**:
    - Default target volume capped at a soothing **`0.22`** (gentle background ambience—never loud or jarring).
    - Smooth **1.4s fade-in** (`0 → 0.22`) when starting and smooth **0.6s fade-out** (`0.22 → 0`) before pausing.
    - Seamless looping (`audio.loop = true`).
    - Gracefully respects browser autoplay rules (never throws unhandled promise rejections; never forces unsolicited sound without user click).
    - Respects `@media (prefers-reduced-motion: reduce)` by keeping equalizer bars static when reduced motion is enabled, and hides completely in `@media print`.

---

## 4. Pillar III — Production Static SEO Architecture

### 4.1 Bespoke Static OpenGraph Image (`public/og-image.png`)
- Generate a sharp, authentic **1200×630 PNG** social preview card (`public/og-image.png`) matching the site's visual identity: deep pitch-black `#020204` starry galaxy, glowing crescent/full moon + subtle comet accent, ornamental display **`ASIF FAISAL`**, subtitle **`Programmer & Entrepreneur`**, and quiet tagline **`Backend Architecture · System Design · Co-Founder @ CloudSnow`** in crisp vermilion `#f54242`.
- Wire `openGraph.images` (`1200×630`, `alt`) and `twitter` (`card: "summary_large_image"`, `images`) in `app/layout.tsx` using canonical absolute URLs (`${siteConfig.canonicalBaseUrl}/og-image.png`).

### 4.2 Schema.org JSON-LD Structured Data (`components/JsonLd.tsx`)
- **Global Structured Data (`app/layout.tsx`)**:
  - `@graph` combining:
    - `Person`: `name: "Asif Faisal"`, `jobTitle: "Programmer & Entrepreneur"`, `url`, `image` (`/asif.jpeg`), `email`, `worksFor` (`Organization`: `CloudSnow`, `https://cloudsnow.ca`), `alumniOf` (`CollegeOrUniversity`: `Jashore University of Science and Technology`), `address` (`Uttara, Dhaka, Bangladesh`), `sameAs` (`cloudsnow.ca`, `github.com/asifisme`, `linkedin.com/in/asifisme`, `leetcode.com/asifisme`), and `knowsAbout` (`Backend Engineering`, `System Design`, `Distributed Systems`, `Python`, `Django`, `Rust`, `Go`, `PostgreSQL`, `Multi-Tenant SaaS`, `Financial Technology`).
    - `WebSite`: `name`, `url`, `description`, `inLanguage: "en"`, `author` reference.
- **Per-Essay Structured Data (`app/thoughts/[slug]/page.tsx`)**:
  - `TechArticle` (`headline`, `description`, `datePublished`, `dateModified`, `author`, `mainEntityOfPage`, `image`, `inLanguage: "en"`, `proficiencyLevel: "Expert"`).
  - `BreadcrumbList` (`Home` → `Thoughts` → `<Essay Title>`).

### 4.3 Canonical URLs, Metadata Polish & Static Web Manifest
- Add explicit `alternates.canonical` on every route:
  - `/` (`app/page.tsx`)
  - `/about/` (`app/about/page.tsx`)
  - `/work/` (`app/work/page.tsx`)
  - `/thoughts/` (`app/thoughts/page.tsx`)
  - `/thoughts/[slug]/` (`app/thoughts/[slug]/page.tsx`)
  - `/archive/` (`app/archive/page.tsx`)
  - `/resume/` (`app/resume/page.tsx`)
- Enrich `app/layout.tsx` metadata with targeted `keywords`, explicit `robots` (`index: true, follow: true`, `googleBot` max-image-preview/snippet settings), `category: "Technology"`, and `referrer: "origin-when-cross-origin"`.
- Create static **`app/manifest.ts`** (`export const dynamic = "force-static";`) with `name: "Asif Faisal — Programmer & Entrepreneur"`, `short_name: "Asif Faisal"`, `background_color: "#010102"`, `theme_color: "#010102"`, `display: "standalone"`, `start_url: withBasePath("/")`.
- Verify `app/sitemap.ts`, `app/robots.ts`, and `app/feed.xml/route.ts` stay 100% consistent and valid under both root and `NEXT_PUBLIC_BASE_PATH=/asifisme` static exports.

---

## 5. Strict Design & Engineering Guardrails

- **Do NOT alter the galaxy/Moon/Dhumketu background** (`components/PaperTexture.tsx`) or the VS Code Monokai code editor (`components/CodeBlock.tsx`).
- **Dark Mode Only**: Keep `#010102` pure black void and luminous crimson `#f54242` / `#ff7373` aesthetic throughout all new components.
- **Zero Overlap**: Verify the fixed top-left Play button never overlaps `← Contents`, `← Thoughts`, the Moon, or page titles across mobile (`375px`), tablet (`768px`), and desktop (`1440px`).
- **Zero External Runtime Dependencies**: No third-party audio CDNs at runtime, no analytics scripts, no tracking cookies, no bloated npm packages.
- **Verification Gate**:
  1. `npm run lint && npx tsc --noEmit && npm run build` pass with 0 errors and 0 warnings.
  2. Verify `public/audio/` file exists and is copied cleanly into `out/audio/`.
  3. Verify `public/og-image.png` exists (`1200×630`) and is copied into `out/og-image.png`.
  4. Verify JSON-LD `<script type="application/ld+json">` parses as valid JSON on `out/index.html` and essay HTML pages.
  5. Verify `out/manifest.webmanifest`, `out/sitemap.xml`, `out/robots.txt`, and `out/feed.xml` all export cleanly in both default and `NEXT_PUBLIC_BASE_PATH=/asifisme` builds.
