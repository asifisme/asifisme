# System Prompt — Realistic Apollo-11 Miniature Spacecraft, Direct Moon Landings, Lunar Gravity Slingshot & Varied 5-Mission Space Story

You are extending the existing pure-black deep-space galaxy `<canvas>` inside **`components/PaperTexture.tsx`** of Asif Faisal's Next.js 16 personal portfolio (`https://asifisme.github.io/asifisme/`).

> **Strict Design & Scope Rules:**
> - **Modify ONLY the deep-space background canvas (`components/PaperTexture.tsx`)** — do **NOT** modify typography, layout, chapters, navigation pills, audio player, Service Worker, or foreground content.
> - **Keep the spacecraft small, refined, and astronomically realistic** (`~16–22px` on desktop, `~11–14px` on mobile) — never a cartoon rocket, emoji, or cluttered HUD overlay.
> - **Pure black readability first:** Everything renders inside the existing `z-0` `<canvas>` behind foreground crimson text with subtle luminance so reading comfort stays effortless on desktop and mobile.
> - **Session persistence:** Derive mission time from the existing `getSessionElapsedSec()` (`sessionStorage`-backed clock) so refreshing the browser **never resets** the spacecraft, mission count, Moon phase, or starfield.

---

## 1. Visual Craft: Realistic Miniature Spacecraft & Surface Beacons

Render everything procedurally on the existing HTML5 `<canvas>` (zero external sprites, zero extra libraries, zero extra `<canvas>` elements):

1. **Three Era-Matched Realistic Craft Silhouettes (`~15–18px` desktop / `~10–13px` mobile):**
   - **Apollo Command & Service Module / Direct Lunar Lander (`apollo`):** Brushed silver-white Command Module cone, metallic Service Module with warm gold/titanium thermal foil band, flared dark gunmetal SPS engine bell, and **deployable hairline landing struts** during direct lunar touchdowns.
   - **Gold-Foil Lunar Module (`LEM`, ~7px):** Detached lander stage in dual-craft Apollo missions with octagonal gold descent stage, silver faceted ascent cabin, landing struts, and golden braking plume.
   - **Lunar Gateway Resupply Capsule (`capsule`):** Compact gumdrop capsule + trunk + twin faint solar-array panels.
   - **Dhumketu Deep-Space Explorer Probe (`probe`):** Slender silver probe bus + twin solar wings + golden high-gain dish + cyan dust-sampling scanner glints.
2. **Realistic Physics-Driven Burns & RCS Attitude Puffs:**
   - **Departure (TLI) Burn:** Brief warm amber-white + pale blue-violet vacuum exhaust plume, followed by **MECO** and peaceful silent microgravity coasting.
   - **Direct Retro-Descent ("Suicide Burn" / Powered Touchdown):** Approaching the Moon directly without orbiting, the craft smoothly slews tail-first toward the lunar surface with white **RCS cold-gas puffs**, extends landing struts, fires a focused braking burn that tapers cleanly to zero at touchdown, rests calmly on the Moon's surface (`~5s`) with a subtle **lunar surface beacon pulse**, then fires a bright **Direct Vertical Ascent** liftoff!
   - **Gravity-Slingshot Burns (LOI / TEI / Oberth Kick):** Crisp periapsis kicks with pre-allocated zero-GC thruster micro-sparks (`24` slots) and a whisper-subtle fading orbital flight trace (`30` ring-buffer points).
3. **Phase-Aware Lunar Lighting:** Hull catches a cool silver rim glow near the sunlit Moon (or subtle copper-crimson tint during a Blood Moon Lunar Eclipse).

---

## 2. Never the Same Path Twice (`getMissionFlightProfile`)

Every mission deterministically selects a **unique, non-repeating flight profile** seeded by `missionNumber` (persisted across refreshes, never repeating the exact same trajectory back-to-back):

1. **6 Varied Launch & Return Horizon Corridors** (`bottom-right`, `mid-right`, `lower-center-right`, `lower-right ascending`, `southern deep-sky`, `high-right`), always guaranteeing `returnCorridor !== launchCorridor`.
2. **Varied Transfer Arc Curvature & Loft** (`outboundLoft`, `returnLoft`) so outbound and return paths sweep gracefully across different regions of space.
3. **Alternating Orbit Direction (`CCW` vs. `CW`) & Orbital Inclination (`tilt`)** with true **2.5D far-side Moon occlusion** (`zDepth < 0` drawn behind the Moon; `zDepth >= 0` drawn in front).
4. **5 Distinct Lunar Landing Sites** around the Moon's surface (Sea of Tranquility, Mare Fecunditatis, Tycho highlands, Oceanus Procellarum, Mare Imbrium).
5. **Alternating Above / Below Dhumketu Comet Flybys** in Era III.

---

## 3. Progressive 3-Era × 5-Mission Space Exploration Story (With Occasional Direct Moon Landings!)

Each complete round-trip mission lasts **`~48 seconds`** (`MISSION_DURATION_SEC = 48`). Every **5 completed missions** completes an era and advances to the next era (`15` missions total per grand cycle, repeating continuously):

### Era I — Missions `1` to `5`: **Apollo Lunar Program (Direct Touchdowns & Dual-Craft Expeditions)**
- **Mission 1 — Direct Express Lunar Touchdown (*"First Footprints"*):** Launches from bottom-right Earth → flies straight on a **Direct Lunar Intercept** (no orbit!) → flips tail-down with white RCS puffs → fires a crisp powered retro-descent burn → **lands directly on the Moon's sunlit rim** → rests peacefully (`~5.5s`) with a warm lunar surface beacon → fires **Direct Vertical Ascent** off the Moon and curves back home along a different return corridor!
- **Mission 2 — Lunar Gravity Orbit & Surface Landing:** Arrives from a brand-new mid-right launch corridor → loops **clockwise** around the Moon's far side (2.5D occlusion) → powered descent touchdown on a new crater site → surface rest → liftoff & gravity-slingshot return along a southern arc.
- **Mission 3 — Apollo-11 Dual-Craft CSM + LEM Rendezvous:** CSM enters lunar orbit while the miniature **gold-foil LEM** detaches, touches down on the lunar limb, rests calmly, ascends to redock with the CSM, and slingshots home.
- **Mission 4 — Direct Express Lunar Cargo Delivery:** Another **Direct-to-Moon Landing** from a distinct corridor — zero orbit, smooth tail-down suicide burn directly onto the lunar highlands, calm surface beacon pause, then direct liftoff back along a fresh path!
- **Mission 5 — Apollo Program Finale:** Full extended dual-craft lunar orbit + LEM surface exploration + bright periapsis TEI slingshot home — **completing Era I (`5 / 5`) and unlocking Era II!**

### Era II — Missions `6` to `10`: **Lunar Gateway Station & Surface Outpost Resupply**
- **Persistent Orbiting Micro-Station Unlocked:** A delicate **Lunar Gateway Micro-Station** (~`11px` metallic truss + twin solar wings) permanently enters inclined lunar orbit (with 2.5D far-side Moon occlusion).
- **Missions 6, 7, 9, 10 (Orbital Station Resupply):** Capsules launch along varied corridors, rendezvous & dock cleanly with the orbiting Gateway station (`~6.5s` with subtle silver docking glint), undock with RCS puffs, and return via lunar gravity along different return corridors.
- **Mission 8 (Mid-Era Direct Surface Outpost Drop!):** Bypasses the orbital station to fly a **Direct Express Touchdown** straight onto the Moon's surface to resupply the lunar base, rests calmly with a surface beacon, then launches vertically back to Earth!
- Completing Mission `10` (`5 / 5`) unlocks Era III!

### Era III — Missions `11` to `15`: **Moon Gravity Slingshot → Dhumketu Comet Intercept**
- **Missions 11, 12, 14, 15 (Powered Lunar Gravity Slingshot → Dhumketu):** Deep-space explorer probes launch from varied corridors, whip closely around the Moon's far side and periapsis, ignite a bright **Oberth-effect slingshot burn**, streak across the galaxy to **fly past Dhumketu Comet** (alternating above/below the coma with cyan dust-sampling glints!), and curve home along varied paths.
- **Mission 13 (Direct Lunar Refuel Stop → Dhumketu Comet!):** Flies **directly onto the Moon's surface**, pauses briefly to refuel (`~4.5s` surface beacon), then **launches directly off the Moon across the sky to intercept Dhumketu Comet** before returning home!
- Completing Mission `15` (`5 / 5`) smoothly rolls back into Era I of the next grand cycle!

---

## 4. Non-Intrusive Telemetry & Preview Overrides

- Data attributes on `containerRef`: `data-mission-era`, `data-mission-index` (`"1/5"`..`"5/5"`), `data-mission-total`, `data-mission-phase` (including `"DIRECT_APPROACH"`, `"DIRECT_DESCENT"`, `"LUNAR_SURFACE"`, `"DIRECT_LIFTOFF"`, `"GATEWAY_DOCK"`, `"SLINGSHOT_BURN"`, `"COMET_INTERCEPT"`, `"EARTH_RETURN"`).
- URL preview overrides: `?mission=1` (Direct Lunar Touchdown), `?mission=3` (Apollo-11 CSM+LEM), `?mission=4` (Direct Cargo Drop), `?mission=6` (Gateway Docking), `?mission=8` (Direct Outpost Drop), `?mission=11` (Lunar Slingshot → Dhumketu), `?mission=13` (Direct Moon Refuel → Dhumketu).

---

## 5. Verification Checklist

1. Modify **only** `components/PaperTexture.tsx`.
2. `npm run lint` & `npx tsc --noEmit` → **0 errors, 0 warnings**.
3. `NEXT_PUBLIC_BASE_PATH=/asifisme npm run build` & local `npm run build` → both exit `0` (`27/27` routes).
