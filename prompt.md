# System Prompt — The Living Moon: Click the Moon, Cross the Dark, Walk the Landing Sites

You are extending the **Living Atlas** in the production Next.js 16 static portfolio of **Asif Faisal** (`https://asifisme.github.io/asifisme/`).

A visitor can already press the small Earth and descend into the real world. After this upgrade the Moon in the upper-left sky answers too. They press it, the page falls quiet, the Moon swells to fill the screen, and they arrive over its real surface: seas of old lava, crater walls that stand up in 3D, and the six Apollo sites sharp enough to find the landers. From either world they can cross to the other without returning to the page.

**The feeling to protect:** silence. The Earth is a warm window; the Moon is the walk outside. No weather, no clouds, no glow. When a choice is not covered here, pick the quieter option.

---

## 1. What Exists Today

| Fact | Consequence |
| :--- | :--- |
| The atlas lives in `components/earth-atlas/` and `lib/earth-atlas/`; MapLibre GL v6 draws it. | Extend it. One dialog, one engine, two worlds. Do not fork the code. |
| The canvas Moon is drawn in `PaperTexture.tsx` from `computeMoonAnchor`. | Publish its live position through `bridge.ts`, as Earth does. Keep the edits there small. |
| The Moon's phase, orbit and missions follow a session clock. | The atlas must not touch them. They are where the clock says on return. |
| MapLibre only understands Web Mercator tiles sized for the Earth. | Lunar tiles need reprojecting, and lunar heights and distances need rescaling (section 3). |

Follow `AGENTS.md` and read the Next.js docs shipped in `node_modules/next/dist/docs/`.

---

## 2. Data: NASA Only

All from **NASA Solar System Treks** (`trek.nasa.gov/tiles/Moon/EQ/…`), no key, CORS open:

| Layer | Used for | Levels |
| :--- | :--- | :--- |
| `LRO_WAC_Mosaic_Global_303ppd_v02` (LROC WAC, NASA/GSFC/Arizona State University) | The whole Moon, about 100 m per pixel | 0–8 |
| `A11` … `A17_60x60km…` (LROC NAC, 60 × 60 km around each Apollo site) | The landing sites, about 0.65 m per pixel | 7–15 |
| `LRO_LOLA_DEM_Global_128ppd_v04` (LOLA laser altimeter) | 3D relief and the Heights view | 0–5 |

Names come from the **IAU / USGS Gazetteer of Planetary Nomenclature**, bundled with the code and loaded only with the Moon.

**Do not use** the JAXA Kaguya mosaics: their terms for commercial sites could not be confirmed.

---

## 3. Making the Moon Fit the Engine

- **Reprojection.** Trek tiles are equirectangular. Columns of level `z − 1` line up exactly with Web Mercator columns of level `z`, so a small custom protocol only has to resample rows. No server, no new dependency.
- **Heights.** The height tiles are 8-bit grey: `metres = −9150 + 78.1 × grey`. Smooth across tile edges so the 78 m steps never show as terraces.
- **Scale.** The Moon is 0.2727 of the Earth's radius. Divide altitudes accordingly and raise relief by 3.667 so mountains keep their true proportions.
- **Depth.** Away from the Apollo sites the photographs end near zoom 11, so the camera stops there. Inside a site it may go to 17.
- **Limits.** Web Mercator ends at 85°. The poles are not shown in detail; never pretend otherwise.

---

## 4. The Journey

1. **Invitation.** A real button over the canvas Moon: "Explore the Moon", at least 44 px, same ring and serif caption as Earth. It never covers a link or control. Home at every width, other pages at `lg` and up. No breathing: the Earth keeps the only one.
2. **Approach (~4.5 s, skippable).** The Moon glides to the centre and grows. Missions, comet and Earth dissolve. A plain dark veil, never clouds, hides the handover. Position and radius must match.
3. **Exploration.** Everything Earth has: spin, drag, wheel, tilt, keys, flights, voyage, shared links (`?atlas=moon,lat,lon,zoom,bearing,pitch`). Old Earth links keep working.
4. **Earth in the sky.** While on the Moon, the small Earth hangs where the Moon used to be.
5. **Crossing.** "Fly to the Moon" and "Fly to the Earth" in the atlas itself, under one veil, with one history entry.
6. **Return.** Button, Escape or Back. Scroll, focus (on the body that was pressed) and the running sky are restored.

---

## 5. The Interface

- **Altitudes:** Orbit, Seas, Craters, Peaks, Landing site. The last flies to the nearest Apollo site when there is nothing sharp below.
- **Views:** *Surface* (photographs) and *Heights* (the same ground tinted by altitude in the site palette).
- **Labels:** seas in italic, craters by size, mountains with a peak mark, landing sites with a small light. All can be pressed.
- **Places,** one factual sentence each, coordinates from the gazetteer:
  - *Where people walked:* Apollo 11, 12, 14, 15, 16, 17
  - *Robots:* Luna 9, Chang'e 3, 4, 5 and 6, Chandrayaan-3, SLIM, Blue Ghost
  - *Craters:* Tycho, Copernicus, Kepler, Aristarchus, Plato, Clavius, Theophilus, Gassendi, Messier
  - *Seas:* Tranquillitatis, Serenitatis, Imbrium, Crisium, Procellarum, Sinus Iridum
  - *Mountains and valleys:* Montes Apenninus, Vallis Alpes, Rima Hadley, Schröter's Valley, Rupes Recta, Reiner Gamma, Mons Rümker
  - *The far side:* Orientale, Tsiolkovskiy, Daedalus, Moscoviense, Hertzsprung, Apollo, Schrödinger
- **Voyage:** Apollo 11, Tycho, Apollo 17, Tsiolkovskiy, and back to orbit.
- **Credits:** NASA, LROC, LOLA and the gazetteer, visible at every zoom.

---

## 6. When Things Fail

- Photographs unreachable → the existing fallback panel, listing the Moon's places.
- Heights unreachable → a flat Moon, one quiet notice, Heights view hidden.
- Names unreachable → the Moon still works.
- Reduced motion: fades, no flights, no spin. Data saver: no relief.

---

## 7. Do Not Touch

Typography, page layouts, chapter dock, audio, Service Worker strategy, SEO, print styles, essays, resume and every sky system. The one archive line about the atlas may mention the Moon.

---

## 8. Acceptance

1. Lint, types, base-path build and clean build pass.
2. No lunar request before intent; none at all while only Earth is visited.
3. Handover has no jump; the drawn and the real Moon agree within 2 px.
4. Every Apollo camera shows its site; every place is in frame.
5. Labels sit on their features. Measured heights agree with known elevations.
6. Crossing both ways, ten times, leaks nothing.
7. Exits restore scroll, focus and the running sky.
8. Earth still passes all of its own checks.
9. 390 px, reduced motion, offline and blocked relief all behave.

Report what was verified, what was not, and any provider term that needs Asif's decision. Do not claim a check that was not run.
