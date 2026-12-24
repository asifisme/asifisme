# Task 10: Apollo-11 Miniature Spacecraft, Direct Moon Landings, Lunar Gravity Slingshot & Varied 5-Mission Space Story

> **Master Prompt:** Read [`../prompt.md`](../prompt.md) completely before editing any code.

## Objective
Extend the `components/PaperTexture.tsx` deep-space canvas with a realistic, small-scale 3-Era × 5-Mission Space Exploration Story featuring:
1. **Occasional Direct-to-Moon Express Landings** (`Missions 1, 4, 8, 13` — flying straight onto the Moon with a tail-down retro-descent burn, landing struts, calm surface beacon pause, and direct vertical liftoff without orbiting first!).
2. **Classic Orbital + Dual-Craft Apollo Landings (`Missions 2, 3, 5`)**, **Lunar Gateway Station Docking (`Missions 6, 7, 9, 10`)**, and **Moon Gravity Slingshot → Dhumketu Comet Intercepts (`Missions 11–15`, with Mission 13 refueling directly on the Moon before shooting straight to Dhumketu!)**.
3. **Never the Same Path Twice (`getMissionFlightProfile`)**: 6 distinct horizon corridors, alternating CCW/CW orbit directions & tilts, 5 distinct lunar landing sites, and alternating above/below Dhumketu flybys — all session-persistent across refreshes.

---

## Implementation Plan (`components/PaperTexture.tsx` Only)

1. Add direct-landing phase names (`DIRECT_APPROACH`, `DIRECT_DESCENT`, `DIRECT_LIFTOFF`) to `MissionPhaseName`.
2. Implement reusable `evaluateDirectLunarLanding(...)` helper for smooth Earth → direct tail-down retro-descent → calm surface rest with lunar beacon → direct vertical liftoff into either a distinct Earth-return arc (`M1, M4, M8`) OR a direct cross-galaxy launch toward **Dhumketu Comet** (`M13`)!
3. Keep Era I (`M2, M3, M5`), Era II (`M6, M7, M9, M10`), and Era III (`M11, M12, M14, M15`) orbital/slingshot paths varied with full 2.5D far-side Moon occlusion.
4. Keep zero-allocation trail/spark pools, mobile-responsive scaling, `prefers-reduced-motion` support, and `?mission=<N>` preview overrides.

---

## Verification Checklist
1. Confirm **only** `components/PaperTexture.tsx` is edited for the implementation.
2. Run `npm run lint && npx tsc --noEmit && NEXT_PUBLIC_BASE_PATH=/asifisme npm run build && npm run build` (`0` errors/warnings, `27/27` routes).
