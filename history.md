# System Prompt — The Living Atlas: Click the Earth, Descend from Orbit, Travel the Real World

You are upgrading the production **Next.js 16 (App Router, `output: "export"`, TypeScript, Tailwind CSS v4)** portfolio of **Asif Faisal** (`https://asifisme.github.io/asifisme/`).

Today a small, beautiful Earth turns in the bottom-right of a deep-space canvas, and nobody can touch it. After this upgrade a visitor clicks it, the page falls quiet, the planet swells to fill the screen, they drop through the clouds, and they arrive over real mountains, rivers, roads and cities that they can explore freely. When they leave, they rise back to orbit and the portfolio is exactly where they left it.

**The feeling to protect:** an astronaut's quiet window, drawn as an antique atlas at night. It should never feel like a map widget pasted onto a website. When a choice is not covered here, pick the calmer, more cinematic option.

---

## 1. What Exists Today (Read Before Coding)

| Fact | Consequence |
| :--- | :--- |
| Earth, Moon, comet and missions are all drawn on one 2D canvas in `components/PaperTexture.tsx` (~6,500 lines). | Do not build the explorer in this file. Add only a small bridge (section 4). |
| Its container is `aria-hidden`, `pointer-events-none`, `z-0`. Page content sits above it in a full-width `z-10` wrapper. | A click handler on the canvas will never fire. The trigger must be a separate element. |
| The Earth surface is a 512 × 256 procedural atlas with noise-warped coastlines. | It cannot be zoomed: one cell is about 78 km wide at the equator. Real map data must take over during the descent. |
| Earth's anchor moves with scroll and pointer parallax. The disc radius is 84 px × scale on desktop, about 30–42 px on mobile. | The trigger must follow the live anchor, not a fixed CSS position. |
| Rotation, Moon and missions derive from a `Date.now()` session clock. | The canvas loop can pause and resume without losing its place. |
| The site is a static export under the `/asifisme` base path. CI runs `next build` directly. | No server or secret keys. `prebuild` npm hooks **do not run in CI**, so never depend on one. |
| The Service Worker ignores cross-origin requests. | Map tiles use the normal browser cache. Leave the Service Worker's strategy alone. |

Follow `AGENTS.md`: check the docs shipped with the installed Next.js version before using its APIs.

---

## 2. Technology Decisions (Already Made)

**Engine: MapLibre GL JS v6** (`maplibre-gl`, BSD-3-Clause). It provides a real globe, 3D terrain, atmosphere, vector roads and labels, building extrusion, camera flights, and touch, mouse and keyboard control. Do not add Three.js, Cesium or a React map wrapper.

Version 6 differs from most examples online:
- ESM only, with no default export. Use named imports: `import { Map, setWorkerUrl } from "maplibre-gl"`.
- With a bundler you must call `setWorkerUrl()` once, pointing at a self-hosted `maplibre-gl-worker.mjs`. Prefer a bundler-emitted asset URL. If Turbopack cannot emit it, commit the worker under `public/` and prefix the URL with the base path. Its version must always match the installed package.
- WebGL2 is required. The `Map` constructor throws `GPUInitializationError` when it is unavailable.
- `map.transform` no longer exists. Use the public camera API.

**Data sources.** All need no API key and returned tiles with CORS headers when checked on 2026-12-26:

| Layer | Source | Notes |
| :--- | :--- | :--- |
| Orbit imagery, z0–8 | NASA GIBS `BlueMarble_ShadedRelief_Bathymetry` (`GoogleMapsCompatible_Level8`, `.jpeg`) | Land relief and ocean floor. Tile path order is `{z}/{y}/{x}`. |
| Regional imagery, z6–13 | EOX Sentinel-2 cloudless **2016** (`s2cloudless_3857`, `.jpg`) | 2016 is CC BY 4.0. **Do not use the 2018 or later layers**: they are non-commercial, and this site promotes a business. Path order is `{z}/{y}/{x}`. |
| Night lights, z0–8 | NASA GIBS `VIIRS_Black_Marble` (`2016-01-01`, `.png`) | Load only when Night mode is switched on. |
| Terrain height | Mapterhorn `https://tiles.mapterhorn.com/{z}/{x}/{y}.webp` | `raster-dem`, `encoding: "terrarium"`, `tileSize: 512`. Use `maxzoom: 12`; deeper tiles are missing in many regions, Dhaka included. |
| Roads, cities, rivers, peaks, buildings, borders | OpenFreeMap `https://tiles.openfreemap.org/planet` | OpenMapTiles schema, z0–14, overzoomed beyond. Use its glyph server for label fonts. |

Keep every URL, zoom range and attribution in one typed config file so a provider can be swapped in one place. These are free services without uptime guarantees, so each layer must be able to fail on its own (section 9).

**Attribution is a licence requirement.** Credit NASA GIBS, EOX (with its Copernicus Sentinel text), Mapterhorn, OpenMapTiles and OpenStreetMap contributors. Confirm the exact wording on each provider's page. Restyle the attribution control to match the site, but keep it legible and reachable at every zoom.

---

## 3. The Journey

### 3.1 Invitation
- Earth's trigger is a real `<button>` over the disc, labelled "Explore Earth", with a minimum 44 × 44 px target.
- On hover or focus, a hairline sand ring draws itself around the planet and a small serif caption, *Explore Earth*, fades in. The cursor becomes a pointer.
- On a visitor's first Home visit in a session, the ring breathes once after about 4 seconds, then never asks again. No tooltips, badges or bouncing arrows.
- **Where it is active:** Home at every width, and all other pages at `lg` and wider. On smaller chapter pages Earth sits behind reading text, so a tap there must not hijack reading.
- The trigger must never cover a link, the dock or any other control.

### 3.2 Descent (about 4.5 seconds, always skippable)
1. **Hush (0–0.6 s):** page text, dock and pills fade out. Stars and Moon remain.
2. **Approach (0.4–2.0 s):** the canvas Earth glides from its corner to the centre and grows.
3. **Cloud veil (1.6–3.0 s):** soft cloud layers sweep past the camera. Behind the veil the canvas Earth crossfades to the MapLibre globe, which starts with the **same centre longitude, screen position, radius and axial tilt**. The two coastlines do not match exactly, and the veil hides that.
4. **Reveal (2.8–4.5 s):** clouds part on the real planet, slowly turning, with a thin blue atmosphere. The interface fades in last.

If the map is not ready when the veil closes, hold inside drifting clouds with a quiet "Descending…" line. Never show a blank globe or a spinner. After 10 seconds without a usable map, show the fallback in section 9. Any click, tap, key or scroll during the descent skips to the reveal.

### 3.3 Exploration
- The globe idles with slow rotation until first touched. It resumes only after 45 seconds of inactivity, and only at orbit altitude.
- Drag turns the planet with gentle inertia. Wheel or pinch zooms toward the pointer. Right-drag or two-finger drag tilts and rotates. Double-click dives in.
- Clicking a city or peak label flies there. Clicking empty ground only shows its coordinates.

### 3.4 Return
- *Return to orbit*, `Escape` or the browser Back button all leave. If a panel is open, `Escape` closes the panel first.
- The camera rises, the veil passes, Earth settles back into its corner **at its live position**, and the page fades in with its scroll position unchanged and focus restored to the trigger. About 2.5 seconds.

---

## 4. Architecture

```
components/earth-atlas/
  EarthTrigger.tsx     Button that follows the canvas Earth; the only part in the initial bundle
  EarthAtlas.tsx       Full-screen dialog: lifecycle, focus, history, fallback
  AtlasControls.tsx    Altimeter, compass, view modes, exit
  AtlasPlaces.tsx      Destination drawer and place card
  CloudVeil.tsx        Descent and return transition
lib/earth-atlas/
  bridge.ts            Tiny external store shared with PaperTexture
  sources.ts           Tile URLs, zoom ranges, attribution
  style.ts             Builds the MapLibre style from the site palette
  places.ts            Curated destinations
```

This is a guide; merge files that turn out to be trivial.

- **Bridge.** `PaperTexture` writes Earth's live `x`, `y`, `discR` and centre longitude each frame to a mutable object, with no React state and no allocations. The bridge also carries one command back: `idle | approach | atlas | return`.
- **Changes allowed in `PaperTexture.tsx`:** publish the anchor, move and scale Earth during `approach` and `return`, and in `atlas` mode draw one final frame of only stars and Moon, then stop its loop. On return, clear the mission trail and restart from the session clock. All existing celestial behaviour stays intact.
- **Loading.** Import the map code dynamically, with SSR disabled. Start the import on hover, focus or press of the trigger. The library is roughly 270 KB gzipped plus a 145 KB worker, so **no map code, map CSS or tile request may load before the visitor shows intent**.
- **Teardown.** Leaving calls `map.remove()`, frees the WebGL context and removes every listener. Opening and closing ten times must not leak contexts or memory.
- **Dialog.** Render in a portal above everything, as a labelled modal. Make the page behind it `inert` and lock its scroll without causing a layout shift.
- **Shareable views.** Opening pushes one history entry. The camera is written with throttled `replaceState` as `?atlas=lat,lon,zoom,bearing,pitch`. Validate and clamp every value on load. A shared link opens straight into that view with a short fade. Keep canonical URLs and SEO metadata unchanged.

---

## 5. A Planet That Reveals Itself by Altitude

Each altitude has its own character. Layers fade across at least one zoom level and never pop.

| Altitude | Zoom | What the visitor sees |
| :--- | :--- | :--- |
| **Orbit** | 0–3 | Blue Marble globe, atmosphere, ocean floor relief. No labels except a few faint ocean and continent names. |
| **Continent** | 3–6 | Country names, hairline borders, great rivers, major mountain ranges in relief. |
| **Region** | 6–9 | Sentinel imagery, 3D terrain, large cities, motorways as fine sand-gold threads, named peaks with height. |
| **Valley** | 9–12 | Main roads, towns, lakes, forests. Terrain at its most dramatic. |
| **City** | 12–14.5 | Imagery dissolves into the dark-stone vector map: full road network, parks, rivers, neighbourhood names. |
| **Street** | 14.5–17 | 3D buildings rising softly, street names, railways, bridges. Maximum zoom is 17. |

The satellite source holds about 10 m per pixel, so it blurs past z13. That is why imagery hands over to a drawn map at the city level. Treat the change as a signature moment: a photograph becoming an engraving.

**Mountains.** Use terrain plus a restrained hillshade. Exaggeration is about 1.3 and eases to 1.0 by z13, so cities do not sit on distorted ground. Peak labels show name and elevation in metres.

**Roads.** Three tiers (motorway, main, local) told apart by width and brightness, not by many colours. Bridges and tunnels stay readable.

**Cities.** Label size follows importance. Show the English name with the local name beneath it when they differ, so Dhaka also reads ঢাকা. Check that Bengali conjuncts and Arabic render correctly. If a script does not shape properly, show only the English name rather than broken text.

**Night mode.** A toggle that dims the planet and brings up NASA's city lights from orbit to z8. Closer in, roads take on a soft lamp-amber glow. Label it as a 2016 composite in the attribution; it is not live.

---

## 6. Visual Language

- Use the existing tokens only: `#010102` space, `#0E0D0B` panels, `#2E2923` borders, `#D1BA92` headings, `#BDB6A7` text, `#8A8377` metadata, `#DEC89E` hover. No pure white, no crimson, no light mode.
- Grade the satellite imagery slightly darker, less saturated and warmer, so snow and cloud never glare. Forests must still look green and oceans blue; this is a living planet, not a sepia filter.
- Vector map: land in warm near-black stone, water in deep indigo, parks in muted moss, roads in sand, buildings in dark stone with softly lit edges.
- Interface type is the site's EB Garamond, with JetBrains Mono for coordinates and altitude. Map labels use the glyph server's fonts, styled to sit quietly beside them.
- Panels follow the existing dock: rounded, hairline border, soft shadow, slight blur.
- Motion eases slowly in and out. Nothing bounces.

---

## 7. Interface

Everything fits in the corners and the planet owns the middle. Controls dim to about 40% after 4 seconds without input and return on any movement, touch or focus. They never dim while focused.

- **Top left:** *Return to orbit*.
- **Top right:** view switch with **Satellite**, **Atlas** (the drawn map at all zooms) and **Night**. The existing audio pill stays usable here if practical; do not add new sounds.
- **Right edge, desktop:** a slim vertical **altimeter** with the six altitude names from section 5. It shows the current level, and clicking a name travels there. This is the signature control and replaces generic plus and minus buttons, but must expose zoom in and out to keyboard and assistive technology.
- **Bottom left:** place name or coordinates, camera altitude in km, and a compass that resets north when pressed.
- **Bottom centre:** *Places*, which opens the destination drawer.
- **Mobile:** the altimeter becomes a compact pill showing the current level, and Places becomes a bottom sheet. Respect safe areas. Use one-finger pan and two-finger zoom, rotate and tilt.

**Keyboard:** arrows pan, `+` and `-` zoom, `Shift` + arrows rotate and tilt, `N` faces north, `P` opens Places, `Escape` goes back.

---

## 8. Travel

### 8.1 Places
A small, hand-picked list in two groups. Each has a name, coordinates, an ideal camera (zoom, pitch, bearing) and one factual sentence. Verify every coordinate and fact before shipping, and tune each camera by eye.

**Asif's world** (copy must agree with `lib/profile-data.ts` and `lib/site-config.ts`):
- **Dhaka, Bangladesh** — home base, and full-stack work at Exoveon Ltd. Frame the city around Uttara, never a street address or a precise pin.
- **Jashore, Bangladesh** — Jashore University of Science and Technology.
- **Mississauga, Canada** — CloudSnow, co-founded by Asif and managed remotely from Bangladesh.

**Wonders of the planet:**
- Mountains: Everest, Matterhorn, Mount Fuji
- Water: the Sundarbans, Cox's Bazar, the Nile at Cairo
- Land: Grand Canyon, Machu Picchu
- Cities: Istanbul, Tokyo, New York
- Space: Cape Canaveral and Baikonur, where the missions in the site's sky lift off. The canvas code also contains invented launch sites such as "Dhaka Spaceport". Never present those as real.

### 8.2 The flight
- Travel follows a true arc: rise, cross the curve of the Earth, descend. Duration scales with distance, from about 2.5 to 8 seconds, and any input cancels it.
- Draw a thin sand great-circle line between departure and arrival that fades after landing. It must cross the antimeridian cleanly.
- On arrival, a small place card appears with the name, the sentence, coordinates and *Next place*. Then the camera drifts very slowly around the subject until touched.

### 8.3 The guided voyage
One optional button in Places: **Begin the voyage**. It travels Dhaka → Jashore → Mississauga → Everest → back to orbit, pausing about 6 seconds at each stop, with visible *Pause* and *End* controls. This turns the portfolio's story into geography: home, university, company, and what lies beyond.

**Not in this version:** free-text search, routing, live traffic or weather, user location, street-level photos. Do not add placeholders for them.

---

## 9. Resilience, Performance and Accessibility

**Failure states.** Each has a designed result:
- *No WebGL2, or the map library fails to load:* the veil opens on a calm panel saying the atlas cannot open on this device, with the Places list as readable text and a way back.
- *Offline:* say so plainly, offer *Try again*, and let the visitor return.
- *One source fails:* continue without it. No terrain means a flat map; no imagery means Atlas view. Show one quiet notice at most.
- *WebGL context lost:* recover once, otherwise show the fallback panel.

**Performance targets:**
- Zero bytes of map code or tiles before intent, and no measurable change to the site's Lighthouse scores.
- Smooth 60 fps on a mid-range laptop and at least 30 fps on a mid-range phone. Cap pixel ratio at 2 on desktop and 1.5 on mobile.
- Lower quality in this order when frames stay slow: 3D buildings, terrain, pixel ratio.
- With `navigator.connection.saveData`, start in Atlas view without terrain or imagery.
- Never run the space canvas loop and the map's idle animation together outside the transitions.
- Do not bulk-prefetch tiles. Prefetching only the next voyage stop's initial view is acceptable.

**Accessibility:**
- With `prefers-reduced-motion`: replace the descent, flights and return with short fades, and disable idle spin and camera drift. The voyage advances by button only.
- Focus moves into the dialog, stays there, and returns to the trigger. Every control has a name and a visible focus ring.
- Announce arrivals and altitude-level changes politely, not every camera movement.
- Text meets WCAG AA over both bright snow and dark ocean, using panel backing or halos.

**Privacy.** Opening the atlas contacts the tile providers, which see the visitor's IP address as with any map. Send nothing else, set no cookies, never request geolocation, and mention this briefly beside the attribution.

---

## 10. Build Order

Finish and verify each phase before starting the next. The site must build and be shippable after every one.

1. **Foundation:** dependency, worker loading in dev and in the `/asifisme` production export, a plain globe opening from a temporary button. Prove this first, because it is the riskiest step.
2. **Bridge and trigger:** live-tracked button, canvas pause and resume, dialog, focus, history, teardown.
3. **The planet:** the full style, all six altitudes, terrain, buildings, Satellite and Atlas views.
4. **The descent:** cloud veil, matched handover, return.
5. **Interface:** altimeter, compass, readouts, mobile layout, Night mode.
6. **Travel:** places, flights, cards, voyage, shareable links.
7. **Polish:** failure states, reduced motion, quality scaling, visual tuning on real screens.

Keep both committed lockfiles (`package-lock.json` and `pnpm-lock.yaml`) in sync with the new dependency.

---

## 11. Do Not Touch

Typography, page layouts, chapter dock, audio player, Service Worker strategy, SEO and JSON-LD, print styles, essays, resume, and every existing sky system: starfield, Moon cycle, eclipses, comet, Gateway, ships, satellite and all 15 missions. The only permitted copy changes are the *Explore Earth* label, the atlas interface itself, and one optional archive note.

---

## 12. Acceptance Checklist

**Automated**
1. `npm run lint` and `npx tsc --noEmit` → 0 errors, 0 warnings.
2. `NEXT_PUBLIC_BASE_PATH=/asifisme NEXT_PUBLIC_SITE_URL=https://asifisme.github.io npm run build` succeeds. Serve `out/` under `/asifisme/` and confirm that the atlas and its worker load there, not only in `next dev`.
3. `node --check out/sw.js` passes, then a clean local `npm run build` succeeds.

**In a real browser, with screenshots at 1440 × 900 and 390 × 844**
4. The network panel shows no map code or tile requests before the trigger is hovered, focused or pressed.
5. Clicking Earth opens the atlas on Home, and at desktop width on every page. No link or dock button is covered at 360, 390, 768, 1024 and 1440 px.
6. The handover shows no jump in position, size or longitude, and no blank frame on a throttled connection.
7. Capture Everest at z11 (relief and peak label), Dhaka at z7, z12 and z16 (roads, Bengali label, buildings), and the full globe. Each must look good enough to be a wallpaper.
8. Drag, wheel, pinch, tilt, keyboard, Places, flights and voyage work, and any input interrupts a flight.
9. `Escape`, Back and *Return to orbit* all restore scroll position, focus and a running sky. The Moon and mission are where the clock says they should be.
10. Ten open and close cycles produce no console errors, lost contexts or steadily growing memory.
11. Reduced motion, offline, blocked terrain host and disabled WebGL2 each give their designed result.
12. All required attribution is visible and correct.

Report what was verified, what was not, and any provider term that needs Asif's decision. Do not claim a check that was not run.

**The final test:** hand it to someone without explanation. They should click the Earth out of curiosity, go quiet during the descent, and then look for their own home.
