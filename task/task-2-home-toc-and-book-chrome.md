# Task 2: Home Page (Book Table of Contents) & Shared Book Chrome

> **Master Spec:** Read [`../prompt.md`](../prompt.md) completely before starting.

## Prerequisites
- **Task 1** completed and verified (`app/layout.tsx`, `app/globals.css`, `ThemeProvider`, `ThemeToggle`, `PaperTexture`, `lib/site-config.ts`, `lib/utils.ts`).

## Objective
Implement the signature **Home Page (`/`)** modeled directly on the classic book Table of Contents composition (`ASIF` / `FAISAL`, subtitle, 6 chapters connected by dotted leaders to Roman numerals `I`–`VI`, bottom `v. I` edition marker, and crescent moon toggle), along with the reusable inner-page **Chapter Layout chrome** and literary **404 page**.

---

## Visual & Structural Specification

### 1. Home Page (`app/page.tsx` + `components/TableOfContents.tsx`)
Compose the home screen as a balanced, full-viewport (`min-h-dvh`) vertical centerpiece surrounded by vast speckled dark (or light parchment) margins:

```text
                    ASIF
                   FAISAL
        Full-Stack Software Developer

  ABOUT . . . . . . . . . . . . . . . . . . I
  WORK . . . . . . . . . . . . . . . . . . II
  THOUGHTS . . . . . . . . . . . . . . .  III
  ARCHIVE . . . . . . . . . . . . . . . .  IV
  RSS . . . . . . . . . . . . . . . . . . . V
  RESUME . . . . . . . . . . . . . . . . . VI


                     v. I
                      ☾
```

**Exact Craft Details:**
- **Outer Container**: `min-h-dvh flex flex-col items-center justify-center px-6 py-16 sm:py-20` so the whole index sits poised in the visual center of desktop screens while scrolling effortlessly on shorter viewports.
- **Display Masthead**:
  - `<h1>` rendered in `font-display` (`Metamorphous`), two stacked lines (`ASIF` on line 1, `FAISAL` on line 2), responsive fluid size (`clamp(2.75rem, 6vw, 4.5rem)`), `leading-[1.06]`, `tracking-[0.07em]`, centered.
  - Subtitle `<p>` directly below (`mt-3 sm:mt-4`): `Full-Stack Software Developer` in `font-serif`, `text-lg sm:text-xl`, `font-medium`, centered.
- **Table of Contents (`components/TableOfContents.tsx`)**:
  - `<nav aria-label="Table of Contents">` constrained to `w-full max-w-[440px] sm:max-w-[460px] mt-10 sm:mt-12`.
  - `<ol>` with generous row rhythm (`space-y-4 sm:space-y-5`).
  - Each `<li>` contains a single full-row clickable link (`next/link` for chapters I–IV and VI; standard `<a href={withBasePath("/feed.xml")}>` for chapter V RSS so static XML opens directly without Next router interception):
    - Flex row: `group flex items-baseline gap-3 w-full`
    - Left label: uppercase `font-serif`, `text-[0.95rem] sm:text-[1.05rem]`, `tracking-[0.14em]`, `shrink-0`, transitioning color to `var(--ink-bright)` on hover/focus.
    - Middle dotted leader: `aria-hidden="true"` `<span>` with `flex-1` using a crisp repeating dot background (`background-image: radial-gradient(circle, currentColor 1px, transparent 1.25px); background-size: 9px 2px; background-repeat: repeat-x; background-position: left bottom; height: 0.45em;`) at `opacity-60 group-hover:opacity-100 transition-opacity`. This guarantees crisp evenly spaced book dots at every viewport width with zero text wrapping!
    - Right Roman numeral (`I`, `II`, `III`, `IV`, `V`, `VI`): `font-serif`, `text-[0.95rem] sm:text-[1.05rem]`, `tracking-[0.06em]`, `shrink-0 min-w-[2ch] text-right`, brightening on hover/focus.
  - Subtle micro-interaction: on row hover or keyboard focus-visible, the chapter label and numeral brighten to `--ink-bright` and the dotted leader illuminates smoothly (`200ms ease`).
- **Colophon Footer on Home**:
  - Positioned below the TOC (`mt-14 sm:mt-16 flex flex-col items-center gap-3`).
  - Edition stamp: `<Link href="/archive/">v. I</Link>` in small `font-serif text-sm tracking-[0.08em]` with subtle hover underline.
  - Directly beneath: `<ThemeToggle />` (the delicate crescent moon / sun button).

### 2. Shared Inner Chapter Chrome (`components/ChapterLayout.tsx` + `components/ChapterFooter.tsx`)
Inner pages (`/about/`, `/work/`, `/thoughts/`, `/archive/`, `/resume/`) must preserve the **vast quiet margins and unmistakable centered Roman numeral + ornamental display header** seen in the About and Thoughts screenshots:

- **Top Quiet Folio Bar**:
  - Ultra-minimal, non-sticky top header (`max-w-[680px] mx-auto w-full px-6 pt-8 sm:pt-10 flex items-center justify-between text-sm`) with:
    - Left: quiet back link `← Contents` (`/`), `font-serif tracking-[0.08em] uppercase text-xs opacity-75 hover:opacity-100`.
    - Right: compact quick-chapter index (`About · Work · Thoughts · Archive · Resume` on `sm+` OR subtle inline theme toggle — keep it whisper-quiet so it NEVER steals visual focus from the monumental centered Roman numeral and chapter heading below!). Even cleaner: keep top-left `← Index` and top-right `<ThemeToggle />` (or whisper-quiet chapter switcher at bottom), ensuring the top of the viewport stays almost entirely open speckled canvas just like the reference screenshots!
- **Chapter Opening Header**:
  - Centered `<header className="text-center mt-8 sm:mt-12 mb-12 sm:mb-16">`:
    - Optional Roman numeral (`I`, `II`, `III`, `IV`, `VI`) in `font-serif text-base sm:text-lg tracking-[0.15em] mb-4 sm:mb-5`.
    - Ornamental chapter title `<h1>` in `font-display uppercase text-4xl sm:text-5xl md:text-[3.5rem] tracking-[0.08em] leading-tight`.
    - Optional short italic subtitle/epigraph below when helpful.
- **Content Column**:
  - `<main>` centered at `max-w-[620px]` (with an optional `wide` variant `max-w-[680px]` for `/thoughts/` timeline alignment and `/resume/`).
- **Bottom Book Navigation (`components/ChapterFooter.tsx`)**:
  - Separated from content by generous whitespace (`mt-20 sm:mt-24 pt-8 border-t border-[var(--rule)]`).
  - Three-part book pagination bar:
    - Left: Previous chapter link (e.g., `← I · About`), or empty spacer if Chapter I.
    - Center: `Contents` (`/`) + subtle `v. I` + `<ThemeToggle />`.
    - Right: Next chapter link (e.g., `III · Thoughts →`), or empty spacer on last chapter.
  - Stack gracefully on small mobile screens (`< 480px`) without colliding.

### 3. Literary 404 Page (`app/not-found.tsx`)
- Full-viewport centered book page matching the home composition:
  - Roman/editorial marker `∅` (or `404`).
  - Ornamental heading `MISSING PAGE` in `font-display`.
  - Brief serif note: *"This chapter does not exist in the current edition."*
  - Editorial underlined link back to `Return to Table of Contents` (`/`).

---

## Files to Create / Modify
- Modify `app/page.tsx`
- Create `components/TableOfContents.tsx`
- Create `components/ChapterLayout.tsx`
- Create `components/ChapterFooter.tsx`
- Create `app/not-found.tsx`

---

## Anti-Patterns to Avoid
- Do **NOT** use literal text dots (`.........`) for the TOC leaders — literal dots break wrapping across viewport widths and create screen-reader noise. Use CSS `radial-gradient` dots inside an `aria-hidden="true"` flex-grow span.
- Do **NOT** add a heavy bordered top navbar or sticky header.
- Do **NOT** shrink the vertical breathing room above the chapter title — generous negative space is half the aesthetic.

---

## Definition of Done & Verification
1. Visiting `/` displays the full-viewport centered `ASIF / FAISAL` Table of Contents with crisp dotted leaders aligned to `I`–`VI`, edition stamp `v. I`, and working crescent moon theme toggle.
2. Responsive check at `375px` (mobile), `768px` (tablet), and `1440px` (desktop): dotted leaders remain crisp on a single line with zero horizontal overflow.
3. Keyboard `Tab` navigation highlights every TOC link and the theme toggle clearly.
4. `ChapterLayout` and `ChapterFooter` compile cleanly and are ready for Tasks 3–5.
5. Run and confirm all pass:
   ```bash
   npm run lint && npx tsc --noEmit && npm run build
   ```
