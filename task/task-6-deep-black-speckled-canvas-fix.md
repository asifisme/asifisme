# Task 6: Visual Refinement — Deep Pitch-Black Dotted Cardstock Canvas & Ink Contrast Fix

> **Master Spec:** Aligns with updated Section 2.1 & Section 2.2 of [`../prompt.md`](../prompt.md).

## Problem Statement (Root Cause)
In the initial build, `.paper-texture .paper-speckle-layer` in `app/globals.css` declared `fill: var(--speckle-color)`. Because CSS `fill` overrides the SVG presentation attribute `fill="url(#speckle-field-a)"` and `fill="url(#speckle-field-b)"`, both full-viewport `<rect>` elements rendered as solid translucent pale-gray overlays instead of dot patterns—washing out the dark background into flat mid-gray (`#686764`), erasing all dots, and hurting crimson text legibility.

## System Update Prompt / Design Requirements

1. **Deep Pitch-Black Premium Background (`Dark Mode`)**:
   - Deepen `--bg` from `#0e0e0f` to **`#060607`** (rich matte obsidian cardstock) and add a whisper-subtle dark radial edge vignette (`rgba(0, 0, 0, 0.35)` at corners, pure `#060607` center) for museum-grade depth without dulling contrast.
   - Update `<meta name="theme-color">` dark value in `app/layout.tsx` to `#060607`.

2. **Crisp Organic Multi-Layer Dotted / Speckled Cardstock Texture (`components/PaperTexture.tsx`)**:
   - Remove the muddy opaque `feTurbulence` fog `<rect>` completely so the black stays **true deep black**.
   - Render **three coprime prime-sized SVG `<pattern>` dot layers** (`173x173`, `251x251`, and `337x337` — zero visible tiling across any monitor):
     - **Fine Dust Layer (`173x173`)**: dense, ultra-fine micro-specks (`r="0.4"`–`0.65"`, opacity `0.16`–`0.42`).
     - **Cardstock Flecks Layer (`251x251`)**: medium paper flecks (`r="0.65"`–`0.95"`, opacity `0.24`–`0.58`).
     - **Starlight Accent Dots Layer (`337x337`)**: sparse crisp pinpoint highlights (`r="0.9"`–`1.15"`, opacity `0.38`–`0.78`).
   - Apply `fill="currentColor"` on every `<circle>` inside `<pattern>` (NEVER set CSS `fill` on `<rect fill="url(#...)" />`!). Control dot color purely through `color: var(--speckle-color)` and overall strength through `opacity: var(--speckle-opacity)` (`0.58` in dark mode for crisp pale flecks `#dcd8cf` on `#060607`; `0.24` in light mode for delicate charcoal flecks `#352b22` on `#f6f1e7`).

3. **High-Contrast Luminous Vermilion Ink (`app/globals.css`)**:
   - Upgrade dark-mode ink palette for effortless readability across headings, body prose, links, and quiet folio controls:
     - `--ink`: `#f54242` (strong ~5.5:1 WCAG AA contrast on `#060607`)
     - `--ink-bright`: `#ff7373` (hover / active / emphasis)
     - `--ink-muted`: `#d44646` (dates, years, labels — clearly legible without fading into the dark)
     - `--rule`: `rgba(245, 66, 66, 0.42)`
     - `--surface-subtle`: `rgba(245, 66, 66, 0.07)`
   - Ensure quiet navigation controls (`← Contents`, `← Thoughts`, theme toggle) remain clearly readable (`opacity-85` default -> `opacity-100` hover).

## Files to Update
- `app/globals.css`
- `components/PaperTexture.tsx`
- `app/layout.tsx`
- `components/ChapterLayout.tsx`
- `app/thoughts/[slug]/page.tsx`

## Verification
1. Confirm ZERO CSS `fill:` rules target `<rect fill="url(#...)" />` elements.
2. Confirm `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass cleanly with zero warnings or errors.
3. Visually verify deep black `#060607` background, clearly visible fine dotted cardstock texture, and crisp luminous crimson text across pages.
