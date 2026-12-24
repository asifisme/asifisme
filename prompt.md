# System Prompt — Eye-Friendly Non-Red, Non-White shadcn/ui Dark Stone & Moonlit Sand Theme Upgrade

You are updating the visual color system of an existing, production-deployed **Next.js 16 (App Router, `output: "export"`, TypeScript, Tailwind CSS v4)** personal portfolio website for **Asif Faisal** (`https://asifisme.github.io/asifisme/`).

> **Why This Upgrade Exists (Eye Comfort & Ergonomics):**
> 1. The current monochrome crimson palette (`#f54242` / `#ff7373` on `#010102`) causes **chromostereopsis** and rapid eye fatigue during reading.
> 2. Pure or stark white (`#ffffff`, `#fafafa`, `#f4f4f5`) on pure deep-space black (`#010102`) is **explicitly forbidden** in screen mode because ~20–21:1 contrast causes **halation**, glare, and astigmatism-fuzzing eye strain at night.
> 3. Replace the crimson UI palette with a **scientifically eye-friendly, low-glare, non-red, non-white palette** structured around **shadcn/ui Dark Stone component semantics** paired with **Warm Moonlit Parchment & Muted Antique Sand** typography.

> **Strict Scope Rule:**
> - **DARK MODE ONLY.** Never add a light mode or theme toggle.
> - **NO PURE/STARK WHITE IN SCREEN MODE** (`#ffffff`, `#fafafa`, `#f4f4f5`, `text-white`, `bg-white` are strictly prohibited outside `@media print`).
> - **NO HARSH RED / CRIMSON UI CHROME** (`#f54242`, `#ff7373`, `#ff7b7b`, `#ffd0d0`, `#170608`, `#120608`, `#110507`, `#110608`, `#1a0609`, `#d44646` must be completely removed from UI tokens and components).
> - **Preserve EVERYTHING else intact:** layout, typography (`EB Garamond` italic cover title `Asif Faisal`, `Metamorphous` chapter titles, `JetBrains Mono` code), deep-space `#010102` galaxy backdrop, live 10-minute circling Moon + expanding moonlight + Blood Moon Lunar Eclipse + Month-Closing Total Eclipse, Dhumketu comet, 3-Era × 5-Mission Apollo-11 / Lunar Gateway / Dhumketu trajectories & direct landings, top-left Back pill, top-right looping ambient audio player, bottom-center `[ Home | I · II · III · IV · V ]` dock, VS Code Monokai Dark code syntax highlighting, SEO / JSON-LD / `llms.txt`, Smart Versioned Service Worker caching, and A4 black-on-white `@media print` stylesheet.

---

## 1. Official Eye-Safe Color System (shadcn/ui Dark Stone + Moonlit Sand)

Every color below is calibrated to keep screen contrast inside the **ergonomic nocturnal sweet spot (~5.2:1 to ~12.8:1)** — effortlessly meeting **WCAG AA/AAA legibility** while eliminating both red-channel vibration and white-light glare, and reducing high-energy blue light (`440–480 nm`) during long reading sessions.

| Semantic Role | CSS Token | Hex / Value | Contrast on `#010102` / `#0E0D0B` | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Deep-Space Canvas | `--background`, `--bg` | `#010102` | — | Pure cosmic void behind starfield canvas |
| Elevated Pill / Card | `--card`, `--popover` | `#0E0D0B` | — | Floating nav dock, audio/back pills, toast, resume button |
| Secondary / Subtle Fill | `--secondary`, `--muted` | `#181613` | — | Pill hover surfaces, subtle badges |
| Hover Accent Surface | `--accent` | `#24201B` | — | Dock item hover, interactive surface highlight |
| Subtle Surface Fill | `--surface-subtle` | `rgba(24, 22, 19, 0.78)` | — | Editorial blockquotes & subtle panels |
| Component Border | `--border`, `--input` | `#2E2923` | — | Pills, dock, portrait frame, code editor border, buttons |
| Hairline Divider | `--rule` | `rgba(196, 179, 148, 0.20)` | — | Section dividers, Table of Contents rules, footer rules |
| Primary Heading / Title | `--foreground`, `--card-foreground` | `#D1BA92` | `11.1 : 1` (AAA) | Cover `Asif Faisal`, `h1–h4`, drop cap, default links |
| Body Reading Prose | `--ink` | `#BDB6A7` | `10.4 : 1` (AAA) | Long-form paragraphs, lists, descriptions (soft warm stone) |
| Gentle Hover Emphasis | `--ink-bright`, `--accent-foreground` | `#DEC89E` | `12.8 : 1` (AAA) | Link hover, active hover text (warm sunlit sand, NOT white) |
| Secondary Metadata | `--muted-foreground`, `--ink-muted` | `#8A8377` | `5.5 : 1` / `5.2 : 1` (AA) | Subtitles, dates, stack tags, captions, inactive nav |
| Primary Pill / CTA Fill | `--primary` | `#C4A978` | `8.6 : 1` vs `#0E0D0B` | Active dock chapter, Play/Pause icon circle, CTA hover fill |
| Primary Pill Ink | `--primary-foreground` | `#0E0D0B` | `8.6 : 1` vs `#C4A978` | Dark obsidian ink on `#C4A978` active controls |
| Focus Ring | `--ring` | `#A8916A` | — | Calm antique-bronze keyboard `:focus-visible` outline |
| Text Selection | `--selection-bg` / `--selection-ink` | `#2F281D` / `#DEC89E` | — | Restful dark-bronze selection (never flashes bright blocks) |
| Subtle Status Dot | — | `#7FA99B` | — | Muted sage-teal live dot for Service Worker update pill |

---

## 2. File-by-File Implementation Plan

### 2.1 Global Tokens & Base Typography (`app/globals.css`)
1. **Expose all shadcn/ui semantic variables in `@theme inline`:**
   - Register `--color-background`, `--color-foreground`, `--color-card`, `--color-card-foreground`, `--color-primary`, `--color-primary-foreground`, `--color-secondary`, `--color-secondary-foreground`, `--color-muted`, `--color-muted-foreground`, `--color-accent`, `--color-accent-foreground`, `--color-border`, `--color-input`, `--color-ring` alongside existing `--color-bg`, `--color-ink`, `--color-ink-bright`, `--color-ink-muted`, `--color-rule`, `--color-surface-subtle`.
2. **Replace `:root, [data-theme="dark"], [data-theme="light"]` tokens** with the exact **shadcn/ui Dark Stone + Moonlit Sand** table from Section 1 (zero crimson, zero pure white).
3. **Typography hierarchy in `@layer base`:**
   - Set `h1, h2, h3, h4 { color: var(--foreground); }` so titles softly gleam in `#D1BA92` over `#BDB6A7` body prose and `#8A8377` muted metadata.
   - Update `-webkit-tap-highlight-color` from `rgba(245, 66, 66, 0.18)` to `rgba(209, 186, 146, 0.14)`.
   - Update `:focus-visible` to `outline: 1.5px solid var(--ring); outline-offset: 3px;`.
4. **Links, Drop Cap & Cover Title:**
   - `.editorial-link`: `color: var(--foreground); text-decoration-color: rgba(209, 186, 146, 0.42);` → hover/focus: `color: var(--ink-bright); text-decoration-color: rgba(222, 200, 158, 0.85);`.
   - `.drop-cap::first-letter`: `color: var(--foreground);`.
   - `.signature-name`: Replace red glow with a subtle warm moonlit aura:
     ```css
     text-shadow:
         0 0 26px rgba(209, 186, 146, 0.14),
         0 2px 14px rgba(0, 0, 0, 0.8);
     ```
5. **Deep-Space Nebula Harmony:**
   - Update `.galaxy-nebula-b` from rose-red `rgba(96, 24, 46, 0.11)` / `rgba(56, 16, 36, 0.045)` to calm deep cosmic indigo-slate `rgba(48, 58, 96, 0.10)` / `rgba(28, 34, 62, 0.04)` so there is zero red wash in the background.
6. **Code Block Eye-Comfort Polish:**
   - Keep VS Code Monokai Dark syntax colors (`.tok-keyword`, `.tok-function`, `.tok-builtin`, `.tok-type`, `.tok-string`, `.tok-number`, `.tok-comment`, `.tok-decorator`, `.tok-operator`, `.tok-diagram`) crisp and recognizable, and gently soften `.tok-plain` from `#f0f0ec` to `#d8d4c8` so plain code identifiers have zero white glare.
   - Match `.code-scroll` scrollbar tones to warm stone (`#38332c #100f0e`).
7. **Print Stylesheet (`@media print`):**
   - Map all new shadcn/ui tokens AND editorial aliases cleanly to crisp black-on-white A4 paper values strictly inside `@media print`.

### 2.2 Floating Navigation, Audio & Update Pills (shadcn/ui Dark Stone Components)
1. **`components/AmbientAudioPlayer.tsx` (Top-Right Play Music Pill):**
   - Replace hardcoded `bg-[#170608]/92`, `text-[#ff7b7b]`, `hover:bg-[#24090c]/95`, `hover:text-[#ffd0d0]`, and red box-shadows with:
     - Container: `border-[var(--border)] bg-[var(--card)]/92 text-[var(--foreground)] shadow-[0_8px_24px_rgba(0,0,0,0.68)] backdrop-blur-md hover:border-[#4a4236] hover:bg-[var(--secondary)] hover:text-[var(--ink-bright)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.82)]`
     - Play/Pause circular icon badge: `bg-[var(--primary)] text-[var(--primary-foreground)]`
     - Idle invite pulse ring: `border-[var(--primary)]/70`
     - Equalizer bars: `bg-current` (renders in calm `#D1BA92`)
2. **`components/ChapterBackButton.tsx` (Top-Left Back / Contents Pill):**
   - Replace hardcoded `bg-[#120608]/92`, `text-[#ff7b7b]`, `hover:bg-[#22090c]/95`, `hover:text-[#ffd0d0]`, and red shadows with matching shadcn/ui Dark Stone styling:
     - `border-[var(--border)] bg-[var(--card)]/92 text-[var(--muted-foreground)] shadow-[0_8px_24px_rgba(0,0,0,0.68)] backdrop-blur-md hover:border-[#4a4236] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]`
3. **`components/FloatingChapterDock.tsx` (Bottom-Center `[ Home | I · II · III · IV · V ]` Dock):**
   - Replace hardcoded `bg-[#110507]/92`, `text-[#ff8585]`, `hover:text-[#ffd6d6]`, `hover:text-[#ffb0b0]`, and red shadows with:
     - Outer `<ol>`: `border-[var(--border)] bg-[var(--card)]/92 shadow-[0_12px_32px_rgba(0,0,0,0.82),0_0_0_1px_rgba(209,186,146,0.05)] backdrop-blur-md`
     - Vertical divider: `bg-[var(--border)]`
     - Dot separators: `text-[var(--muted-foreground)] opacity-45`
     - Active Home / Current Chapter pill: `bg-[var(--primary)] font-semibold text-[var(--primary-foreground)] shadow-[0_2px_12px_rgba(196,169,120,0.22)]`
     - Visited chapter links: `text-[var(--foreground)]/85 hover:bg-[var(--accent)] hover:text-[var(--ink-bright)]`
     - Unvisited chapter & inactive Home links: `text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]`
4. **`components/ChapterFooter.tsx`:**
   - Replace mobile prev/next buttons' `bg-[#110608]/75` with `border-[var(--border)] bg-[var(--card)]/88 text-[var(--foreground)] hover:border-[#4a4236] hover:bg-[var(--secondary)] hover:text-[var(--ink-bright)]`.
5. **`components/ServiceWorkerRegistrar.tsx`:**
   - Replace `"New Edition Ready · Refresh"` pill's hardcoded `bg-[#1a0609]/95`, `text-[#ffd0d0]`, and red shadow with:
     - `border-[#4a4236] bg-[var(--card)]/95 text-[var(--foreground)] shadow-[0_10px_28px_rgba(0,0,0,0.82)] backdrop-blur-md hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]`
     - Status dot: `bg-[#7fa99b]` (muted sage-teal, zero glare).

### 2.3 Buttons, Quotes, Code Frames & Editorial Pages
1. **`components/PrintResumeButton.tsx`:**
   - Style as an authentic shadcn/ui dark outline button: `rounded-md border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]`.
2. **`components/EssayContent.tsx`:**
   - Update `<blockquote>` from `border-l border-[var(--ink)]` to `rounded-r-md border-l-2 border-[var(--primary)]/60 bg-[var(--surface-subtle)]` for restful shadcn/ui surface separation.
3. **`components/CodeBlock.tsx`:**
   - Harmonize editor container with warm obsidian-stone chrome: `border-[var(--border)] bg-[#100f0e]` and top bar `border-[#26231e] bg-[#161513]`, softening filename text from `#e4e4ec` to `#d1ba92` and muted chrome text to `#8a8377` while preserving VS Code Monokai Dark syntax colors (`tok-*`).
4. **`app/page.tsx` (Home Cover):**
   - `<h1>` (`Asif Faisal`): `text-[var(--foreground)]` (`#D1BA92`)
   - Tapered SVG underline flourish: `text-[var(--primary)] opacity-60`
   - Subtitle (`Programmer & Entrepreneur`): `text-[var(--muted-foreground)]` (`#8A8377`)
   - Edition link (`v. I`): `text-[var(--muted-foreground)] hover:text-[var(--ink-bright)]`
5. **`components/TableOfContents.tsx`:**
   - Keep rows in `text-[var(--ink)] hover:text-[var(--ink-bright)]` with gentle dotted leaders (`opacity-40 group-hover:opacity-85`).
6. **`app/about/page.tsx`:**
   - Portrait `<figure>`: replace `border-[var(--ink)]` with `rounded-sm border border-[var(--border)] ring-1 ring-[var(--foreground)]/10 shadow-[0_12px_36px_rgba(0,0,0,0.75)]`.
   - Portrait `<Image>`: soften bright highlights slightly (`grayscale contrast-[1.04] brightness-[0.88]`) so the portrait feels serene against the nocturnal canvas without harsh white sheen.

### 2.4 Subtle Astronomical Alignment (`components/PaperTexture.tsx`)
> **Do NOT alter any orbital physics, lunar day cycle, session persistence, expanding moonlight math, Dhumketu comet behavior, or 3-Era × 5-Mission Apollo-11 / Gateway / Dhumketu trajectories.**
1. Update `SPRITE_PALETTES[3]` (currently `"rgba(245, 120, 120, 0)"` rose-ivory) to subtle warm champagne starlight (`"rgba(240, 232, 214, 1)"`, `"rgba(218, 198, 162, 0.24)"`, `"rgba(196, 174, 134, 0)"`) so background stars harmonize with the Moonlit Sand palette with zero red tint.
2. Update the **Month-Closing Total Eclipse corona** (`closingStrength` outer corona gradient, silhouette limb glow, diamond-ring gleam, and coronal sky glow) from bright crimson (`rgba(235, 62, 62, ...)`) to a realistic **celestial warm champagne-amber & silver eclipse corona** (`rgba(232, 218, 192, ...)` → `rgba(192, 168, 126, ...)` → `rgba(116, 98, 72, 0)`).
3. **Keep the Blood Moon Lunar Eclipse naturally copper-terracotta** because Earth's Rayleigh-scattered lunar eclipse shadow is real astronomical physics (not UI chrome).

### 2.5 Archive Copy, README Badges & Social Card (`lib/profile-data.ts`, `README.md`, `public/og-image.png`)
1. **`lib/profile-data.ts`:**
   - In `archiveEditions` (`v. I — Nocturnal Monograph`), replace `"crimson typography"` with `"eye-friendly moonlit sand & shadcn/ui dark stone typography"`.
2. **`README.md`:**
   - Update the two `F54242` portfolio badges to calm dark stone (`181613` or `292524`) with warm sand/muted label contrast.
3. **`public/og-image.png` (`1200×630`):**
   - Regenerate `public/og-image.png` to match the upgraded theme:
     - `#010102` deep-space starfield with subtle `#2E2923` border frame
     - 3D lunar Moon on left + Dhumketu comet on right
     - Italic serif `Asif Faisal` in `#D1BA92` (zero red, zero stark white)
     - Subtitle `Programmer & Entrepreneur` in `#BDB6A7`
     - Tagline `AI Agents · Backend Architecture · CloudSnow` and chapter row `I · ABOUT  II · WORK  III · THOUGHTS  IV · ARCHIVE  V · RESUME` in `#8A8377` / `#BDB6A7`
     - Footer `v. I · asifisme.github.io` in `#8A8377`

---

## 3. Verification Checklist (Must Pass Completely)

1. **Zero Leftover Red UI Audit:**
   - `grep -rn -i -E "f54242|ff7373|ff7b7b|ffd0d0|170608|120608|110507|110608|1a0609|d44646|245,\s*66" app components lib README.md` → **0 matches**.
2. **Zero Stark White Screen UI Audit:**
   - Confirm zero `#ffffff`, `#fafafa`, `#f4f4f5`, `text-white`, or `bg-white` classes/tokens exist in screen-mode UI across `app/` and `components/` (only permitted inside `@media print` and canvas astronomical star/glint physics).
3. **Code Quality & Type Safety:**
   - `npm run lint` → **0 errors, 0 warnings**.
   - `npx tsc --noEmit` → **0 errors**.
4. **Production Static Builds (GitHub Pages Subpath + Local):**
   - `NEXT_PUBLIC_BASE_PATH=/asifisme NEXT_PUBLIC_SITE_URL=https://asifisme.github.io npm run build` → succeeds cleanly (`27/27` routes + `out/sw.js` + `out/version.json`).
   - `node --check out/sw.js` → passes cleanly.
   - `npm run build` → succeeds cleanly for local verification.
5. **Visual Sanity Check:**
   - Verify rendered pages & regenerated `public/og-image.png` look calm, readable, non-red, non-white, and unmistakably cohesive across Home, About, Work, Thoughts (including VS Code blocks), Archive, and Resume (both screen and A4 print).
