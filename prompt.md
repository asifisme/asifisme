# System Prompt — Realistic Rotating 3D Planet Earth, Living Oceans/Forests/Ships & True Earth ↔ Moon Orbital Physics

You are upgrading the live HTML5 `<canvas>` deep-space backdrop (`components/PaperTexture.tsx`) of an existing, production-deployed **Next.js 16 (App Router, `output: "export"`, TypeScript, Tailwind CSS v4)** personal portfolio website for **Asif Faisal** (`https://asifisme.github.io/asifisme/`).

> **Strict Design & Preservation Rules:**
> - **Canvas-Only Upgrade:** Modify **ONLY `components/PaperTexture.tsx`** (plus optional colophon note in `lib/profile-data.ts` if appropriate). Do **NOT** alter typography, layout, navigation, audio player, floating chapter dock, Service Worker caching, SEO, or the eye-friendly **shadcn/ui Dark Stone & Moonlit Sand** UI palette (`#010102`, `#0E0D0B`, `#D1BA92`, `#BDB6A7`, `#8A8377`).
> - **DARK MODE ONLY & EYE-FRIENDLY:** Avoid blinding pure-white glare on clouds, polar ice, or ocean specular highlights (cap peak luminance softly around `225–232` RGB) so the nocturnal portfolio remains calm, restful, and effortless to read.
> - **Preserve All Existing Celestial Systems:** Keep the seeded refresh-persistent multi-layer starfield, 10-minute circular Moon cycle + Blood Moon Eclipse + Month-Closing Total Eclipse + expanding moonlight field, Dhumketu comet (upper-right), Lunar Gateway micro-station, and all 3-Era × 5-Mission lunar stories (including Direct Moon Landings and ONLY 1 Dhumketu flyby on Mission 15) **100% intact** — while upgrading spacecraft launches and returns so they physically originate from and splash down onto **Planet Earth**!

---

## 1. Visual Placement & Spatial Composition (`EarthAnchor`)

Place **Planet Earth** in the **bottom-right quadrant** of the viewport (balancing the **Moon** in the top-left and **Dhumketu** in the upper-right, creating a classic cislunar diagonal across the sky):

1. **Desktop Layout (`width >= 768`):**
   - Anchor center near `baseX = width * 0.855`, `baseY = height * 0.84` (safely right of the centered reading column, Table of Contents, footer, and floating bottom-center `[ Home | I · II · III · IV · V ]` dock).
   - Astronomical proportion: Earth must read visibly larger than the Moon (`earthScale = Math.max(0.78, Math.min(1.08, width / 1440))`, `discR = 84 * earthScale` vs. Moon's `54 * moonScale`), creating authentic cislunar scale without dominating page copy.
2. **Mobile-First Layout (`width < 768`):**
   - Compact graceful scale (`earthScale = Math.max(0.38, Math.min(0.52, width / 920))`, `discR = 80 * earthScale` ≈ `32–42px`), tucked cleanly into the lower-right (`baseX = width * 0.86`, `baseY = height * 0.865`) so it stays completely clear of the bottom-center chapter dock and readable text.
3. **Parallax, Scroll Depth & Session Persistence:**
   - Apply gentle pointer parallax (`smoothPointerX * 9.5`, `smoothPointerY * 6.5`) and subtle scroll shift (`-Math.min(smoothScrollY * 0.035, height * 0.14)`).
   - Drive Earth's axial rotation, cloud drift, ocean vessel movement, and LEO satellite phase strictly from the continuous session clock (`getSessionElapsedSec()` anchored to `asifisme-moon-cycle-start`) so **browser refreshes never reset Earth's rotation, clouds, ships, or orbits**.

---

## 2. Physically Grounded 3D Rotating Planet Earth (`createEarthRenderer`)

Build a high-performance, zero-per-frame-allocation offscreen sphere renderer (mirroring `createMoonRenderer`'s precomputed normal/pixel-buffer architecture) so Earth rotates smoothly at **60 FPS** with low CPU/GPU load:

### 2.1 Precomputed 3D Sphere Geometry & True Axial Tilt
- Offscreen render canvas (`size = 240–280px`, `discR = 84` in sprite space + soft atmospheric halo margin).
- Precompute per-pixel spherical coordinates once at startup:
  - Unit sphere normals `(nx, ny, nz)` for every pixel inside the disc, plus sub-pixel anti-aliased edge alpha (`edgeArr`).
  - Apply **Earth's real `23.44°` axial obliquity (`0.409 rad`)** when transforming `(nx, ny, nz)` into planet-centric `(lat, lon)` so continents, polar caps, and cloud bands tilt authentically like real orbital photography!
- **Real Prograde Rotation (West → East):**
  - Continuously rotate Earth eastward (`lon = lonBase - rotationAngle`) at a calm, cinematic orbital cadence (~`140–180` seconds per full 360° planetary rotation — slow enough to feel majestic and peaceful, fast enough to clearly watch continents, oceans, forests, and clouds moving across the globe).
  - Throttle Earth's offscreen pixel re-shade cadence smartly (`EARTH_REFRESH_STEP_MS ≈ 65–85ms`, ~12–15 surface updates/sec drawn onto the 60 FPS main canvas) so rotation, clouds, and ships look buttery smooth while consuming minimal CPU!

### 2.2 Authentic Geography: Continents, Oceans, Forests, Deserts, Mountains & Polar Ice
Pre-bake a lightweight deterministic **equirectangular Earth albedo + land/biome + elevation + night-lights atlas** (`512 × 256` `Uint8ClampedArray` built once on mount using curated simplified geographic continent polygons + multi-octave coherent FBM coastline/biome noise — zero external image fetches, 100% offline/static-export safe!):
1. **Recognizable Continents Rotating Naturally:**
   - Craft recognizable silhouettes for **Eurasia & South Asia (including the Bengal Delta / Indian subcontinent & Himalayas)**, **Africa**, **North & South America**, **Australia**, **Greenland**, and **Antarctica**.
2. **Oceans & Bathymetry (`isWater` mask):**
   - Deep abyssal ocean sapphire-indigo (`#0b2140` → `#113461`) transitioning naturally into shallower coastal turquoise/teal shelves (`#1b5572`) near coastlines and island chains.
   - **Realistic Blinn-Phong Solar Specular Glint on Water:** Compute half-vector `H = normalize(sunDir + viewDir)` and add a soft, realistic sun-glint reflection **strictly on ocean pixels** (attenuated by surface roughness and blocked wherever cloud opacity is high).
3. **Forests, Plains, Deserts & Highland Snow:**
   - **Lush Tropical & Temperate Forests:** Rich dark emerald and deep pine canopy tones (`#1d4829` → `#2c5d35`) across equatorial/temperate basins (Amazon, Congo, South/Southeast Asia, boreal Eurasia & North America).
   - **Deserts & Arid Plateaus:** Muted warm sandstone/ochre (`#8e7a5a` → `#756449` across Sahara, Arabia, Central Asia, Outback) — harmonizing naturally with the Moonlit Sand UI palette.
   - **Mountain Ranges & Polar Ice Caps:** Subtle elevation shading along highland ridges plus soft polar sea-ice & Antarctic caps (`#bfc8d2`, capped below blinding white).

### 2.3 Dynamic Multi-Layer Atmospheric Clouds & Weather Systems
- Pre-bake a separate **procedural swirling cloud atlas** (`512 × 256`) using domain-warped FBM with **Coriolis curvature** (equatorial trade-wind bands, mid-latitude jet-stream swirls, and 2–3 subtle spiral depressions).
- Drift the cloud layer slightly **faster than Earth's solid rotation** (`cloudLon = lon - rotationAngle * 1.16`, plus gentle latitudinal shear) so visitors visibly see clouds moving independently over oceans and continents!
- **Cloud Micro-Shadows:** Offset cloud lookup slightly opposite the Sun direction on the lit hemisphere to cast delicate soft shadows onto the oceans and forests beneath.

### 2.4 Real Solar Physics: Synchronized Day/Night Terminator, Rayleigh Atmosphere & Night-Side City Lights
1. **Shared Sun Vector Physics:**
   - Synchronize Earth's solar illumination direction `(sx, sy, sz)` with the live lunar phase illumination geometry (keeping a clear, legible sunlit crescent-to-gibbous view with a dramatic curving terminator — or gently biased so Earth always exhibits both a sunlit ocean/forest hemisphere and a mysterious twilight/night side with city lights!).
   - *Physical rule:* When the Moon enters a **Blood Moon Lunar Eclipse**, Earth sits physically between the Sun and the Moon; subtly warm Earth's atmospheric twilight limb with copper-amber Rayleigh refraction during the eclipse window!
2. **Atmospheric Rayleigh Scattering & Twilight Band:**
   - Along the day/night terminator (`dot ∈ [-0.10, 0.16]`), blend a soft warm amber-peach twilight scatter into the clouds and atmosphere.
   - Around the planetary limb (`nz < 0.38`), render a crisp **thin pale-cerulean Rayleigh atmospheric horizon rim** (strongest on the sunlit limb, fading softly into deep twilight blue on the night limb), plus a delicate outer atmospheric glow halo behind the disc.
3. **Night-Side City Lights (Urban Constellations):**
   - On land pixels inside the night hemisphere (`dot < -0.06`), illuminate sparse, realistic coastal & metropolitan light clusters (Europe, South Asia / Dhaka / Ganges-Bengal basin, East Asia, North & South America coastlines, Middle East) in **warm muted amber-gold (`#d8ad66`)**, modulated by gentle atmospheric scintillation and realistically **dimmed/occluded beneath cloud cover**!

---

## 3. Realistic Living Ships & Orbital Traffic (Following Real Physics)

Add subtle, physically accurate maritime and orbital details so looking closely at Earth reveals a living, moving world without visual clutter:

### 3.1 Ocean-Going Ships with Real Kelvin Wakes
- Define **6–8 curated real-world maritime shipping routes** in `(lat, lon)` coordinates strictly over open ocean water (e.g., Indian Ocean / Bay of Bengal lane, North Atlantic crossing, South Atlantic, Pacific trade lane, Arabian Sea, Mediterranean/Red Sea approach).
- Each ship advances steadily along its great-circle ocean lane based on `elapsedSec`, projected cleanly onto the 3D rotating Earth sphere via orthographic projection `(lat, lon) → (screenX, screenY, nz)`:
  - **Strict Horizon & Ocean Physics:**
    - Only draw when on the front hemisphere (`nz > 0.22`) so ships smoothly rotate over Earth's horizon instead of popping.
    - Verify underlying atlas cell is open ocean (`isWater`) so no ship ever crosses land!
    - Apply **3D spherical foreshortening** (scale radial thickness by `nz` near the limb) and gently fade ships beneath heavy cloud cover.
  - **Visual Realism (Miniature Orbital Scale):**
    - Tiny elongated hull silhouette (`2–4px` scaled by `earthScale * nz`) aligned strictly to its instantaneous projected velocity vector.
    - Physically accurate **V-shaped Kelvin wake** (`~19.5°` half-angle) trailing behind the stern in subtle muted sea-foam cyan/silver on sunlit ocean, fading cleanly with distance.
    - On the night/twilight side of Earth, display a faint, pinpoint warm masthead/deck light (`rgba(226, 188, 122, ...)`).

### 3.2 Sunlit Earth-Orbiting Satellite / Micro-ISS in Low Earth Orbit (LEO)
- Render a miniature **orbital station / Earth-observation satellite** orbiting Earth on a realistic **51.6° inclined Low Earth Orbit** (`rx ≈ 1.24 * earth.discR`, `ry ≈ 0.56 * earth.discR`):
  - **Keplerian Angular Speed:** Faster orbital period (`~28–36s` per orbit — noticeably faster than the Moon's orbit, matching Kepler's Third Law $T \propto r^{3/2}$!).
  - **True 2.5D Behind-Earth Occlusion:** Draw behind Earth when `satZ < 0` and in front of Earth when `satZ >= 0` (matching the Moon's 2.5D occlusion passes!).
  - **Earth Umbra Shadow Physics:** Dim the satellite smoothly into near-darkness when it passes through **Earth's shadow cone on the night side**, and show a brief realistic **solar-array glint** as it crosses Earth's sunrise/sunset terminator!

---

## 4. Real Two-Body Physics Upgrade for Apollo / Gateway / Artemis Missions

Upgrade `computeMissionState()` and `getMissionFlightProfile()` so **every spacecraft mission physically departs from and returns to Planet Earth (`EarthAnchor`)** instead of launching from empty viewport corners:

### 4.1 Real Earth Launch, Gravity Turn & Low Earth Parking Orbit (LEO)
- Replace static screen-edge `launchX / launchY` with **Earth-anchored launch trajectories**:
  - Pick a varied **launch azimuth / coastal launchpad site** on Earth's front-facing hemisphere per mission (so every mission lifts off from a distinct point and climbs into a fresh orbital inclination — never repeating the exact same path!).
  - **Liftoff & Gravity Turn (`u ∈ [0.00, 0.08]`):**
    - Craft rises radially from Earth's surface (`earth.discR`) with a bright warm **first-stage / booster exhaust plume** and tiny atmospheric ascent sparks, smoothly pitching over into a **prograde gravity turn** until tangent to Earth's Low Earth Parking Orbit (`~1.22 * earth.discR`).
  - **Parking Orbit & Trans-Lunar Injection (TLI) Burn (`u ∈ [0.08, 0.16]`):**
    - Craft coasts along a short curved arc of **Earth's LEO** (respecting 2.5D behind-Earth occlusion if the chosen inclination swings behind the limb), then ignites its **SPS/S-IVB TLI burn** precisely at the **tangent departure point** toward the Moon!

### 4.2 Realistic Vis-Viva / Two-Body Gravity Speed Profile (Cislunar Transfer)
- Replace uniform easing during the Earth ↔ Moon coast with a **physically inspired two-body gravitational velocity profile**:
  - **Fastest right after Earth TLI departure** (high kinetic energy deep in Earth's gravity well).
  - **Gradually decelerates through cislunar coast** to its **minimum speed near the Earth–Moon L1 gravitational balance point** (~75–82% of the way to the Moon).
  - **Accelerates again as Lunar gravity captures the spacecraft** approaching periapsis / Lunar Orbit Insertion (LOI) or Direct Retro-Descent!
- Mirror the exact inverse physics on **Trans-Earth Injection (TEI) Return**:
  - Leaves the Moon, slows briefly crossing L1, then **accelerates continuously as it falls down Earth's deep gravity well**!

### 4.3 Authentic Earth Atmospheric Reentry, Bow-Shock Plasma & Splashdown
- Replace viewport-edge disappearance at the end of every mission with a real **Earth Reentry & Recovery sequence** (`u ∈ [0.84, 0.96]`):
  - Spacecraft approaches Earth along a **distinct return corridor** (different altitude/angle from its launch path!) aimed cleanly at Earth's upper atmosphere (`~1.12 * earth.discR`) at a shallow **reentry skip-angle** (never clipping straight through Earth's center!).
  - **Atmospheric Interface & Bow-Shock Plasma (`1.12R → 1.02R`):**
    - Craft pitches heat-shield-first (**retrograde attitude** — blunt capsule facing velocity vector!), igniting a realistic **ionized amber-orange bow-shock plasma arc** ahead of the heat shield plus trailing glowing reentry sparks as aerodynamic drag rapidly decelerates the capsule!
  - **Parachute Descent & Ocean Splashdown (`1.02R → 1.00R`):**
    - Plasma extinguishes as velocity drops; a subtle miniature **drogue/main parachute glint** deploys briefly before touching down on Earth's ocean with a tiny expanding **splashdown ripple ring**, then fading calmly into standby before the next mission launches!

### 4.4 Preserve All 3 Eras × 5 Missions Completely
- **Era I (Missions 1–5):** Apollo Lunar Program — Direct Express Moon Landings (`M1, M4`), Orbital Touchdown (`M2`), Apollo CSM + Gold-Foil LEM (`M3, M5`) — now launching from and splashing down on **Earth**!
- **Era II (Missions 6–10):** Lunar Gateway Resupply & Direct Surface Outpost (`M8`) — Earth → Gateway → Earth!
- **Era III (Missions 11–15):** Deep Lunar Exploration (`M11–M14`, pure Earth ↔ Moon) + **ONLY Mission 15 (`?mission=15`)** performing the rare Lunar Gravity Slingshot → Dhumketu Comet Flyby & Sample Return back to **Earth**!

---

## 5. Render Order (2.5D Depth & Occlusion Passes)

Structure `renderFrame()` cleanly so 2.5D depth occlusion works accurately around **BOTH the Moon AND Planet Earth**:

1. **Multi-layer Parallax Starfield** (drifting stars).
2. **Pass A (Behind-Body Layer):**
   - Far-side orbital trail segments (`behindMoon` or `behindEarth`).
   - LEO Satellite when `satZ < 0` (behind Earth).
   - Lunar Gateway when `gatewayZ < 0` (behind Moon).
   - Spacecraft when `zDepth < 0` (behind Moon or Earth).
3. **Pass B (Celestial Bodies Layer):**
   - Live 3D **Moon** (top-left) + expanding moonlight field & eclipses.
   - Live **Dhumketu Comet** (upper-right).
   - Live rotating 3D **Planet Earth** (bottom-right) with oceans, forests, deserts, swirling clouds, night city lights, Rayleigh atmosphere, and front-hemisphere ocean ships + Kelvin wakes.
4. **Pass C (Foreground Orbital & Surface Effects Layer):**
   - Lunar surface regolith dust & contact shadow + Earth launchpad/splashdown ripple effects.
   - Near-side orbital trail segments (`front`).
   - LEO Satellite when `satZ >= 0` (in front of Earth).
   - Lunar Gateway when `gatewayZ >= 0` (in front of Moon).
   - Apollo LEM (when undocked).
   - Spacecraft when `zDepth >= 0` (in front of Moon & Earth), including reentry bow-shock plasma & liftoff booster plume.
   - Zero-allocation particle sparks pool (exhaust plumes, RCS puffs, reentry embers, comet dust).
   - Occasional distant gliding shooting star.

---

## 6. Performance, Accessibility & Debugging Requirements

1. **Zero Per-Frame Heap Allocations:**
   - Pre-allocate Earth's `ImageData`, normal/lat/lon typed arrays, equirectangular biome/cloud/city-light atlases, ship descriptors, and trail/spark buffers once on canvas initialization.
   - Pause all RAF updates automatically when `document.hidden === true`.
2. **Reduced Motion Support (`prefers-reduced-motion: reduce`):**
   - Render a crisp, calm static 3D Earth (with continents, oceans, clouds, twilight, and subtle atmosphere) and static orbital state without continuous motion.
3. **Non-Intrusive Telemetry & Optional Preview Params:**
   - Expose lightweight `data-earth-lon` / `data-mission-phase` attributes on the canvas container (zero visible HUD overlays).
   - Support optional `?earthLon=<deg>` preview parameter alongside existing `?moonDay=`, `?moonPreview=`, and `?mission=1..15` query overrides for easy verification.
4. **Readability Safeguard:**
   - Ensure Earth's atmospheric glow and cloud brightness remain restrained enough that text on Home, About, Work, Thoughts, Archive, and Resume stays 100% legible on both desktop and mobile screens.

---

## 7. Verification Checklist (Must Pass Completely)

1. `npm run lint` → **0 errors, 0 warnings**.
2. `npx tsc --noEmit` → **0 errors**.
3. `NEXT_PUBLIC_BASE_PATH=/asifisme NEXT_PUBLIC_SITE_URL=https://asifisme.github.io npm run build` → succeeds cleanly (`27/27` routes).
4. `node --check out/sw.js` → passes cleanly.
5. Clean local `npm run build` → succeeds cleanly.
6. Confirm zero unintended edits outside `components/PaperTexture.tsx` (and optional colophon text in `lib/profile-data.ts`), zero regressions to the Moonlit Sand / shadcn Dark Stone theme, zero red/white UI regressions, and visually verify on desktop & mobile viewports:
   - Rotating 3D Earth in bottom-right with oceans, forests, deserts, swirling clouds, Rayleigh limb glow, and night-side city lights.
   - Tiny ocean ships with realistic Kelvin wakes strictly on water routes + inclined LEO satellite with Earth-umbra dimming.
   - Spacecraft physically launching from Earth via gravity turn → LEO → TLI burn → Moon landing/orbit → TEI return → heat-shield reentry plasma → splashdown on Earth!
