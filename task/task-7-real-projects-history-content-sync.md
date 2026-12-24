# Task 7: Sync Real Completed & Active Projects from Antigravity History

> **Master Prompt:** Read [`../prompt.md`](../prompt.md) completely before editing any code.

## Prerequisites
- **Tasks 1–6** completed (deep pitch-black `#060607` dotted cardstock canvas, all 6 chapters live, static export verified).

## Objective
Synchronize the portfolio's content layer (`lib/profile-data.ts`, `lib/thoughts.ts`) and rendered chapters (`app/about/page.tsx`, `app/work/page.tsx`, `app/archive/page.tsx`, `app/resume/page.tsx`) with Asif Faisal's real shipped platforms, active 2026 builds, and systems experiments gathered from Antigravity history and Notion API docs—while preserving the nocturnal literary book aesthetic and A4 print layout verbatim.

---

## Files to Update

1. **`lib/profile-data.ts`**
   - Update `resumeSummary` and `experiences` (reflecting Exoveon Ltd.'s healthcare APIs/CRM, Zila Parishad Pabna government leasing portal, multi-tenant SaaS, cloud/SES, and maintenance systems).
   - Replace/expand `selectedWork` with the 8 shipped production systems specified in `prompt.md` Section 2.1.
   - Export `activeProjects: ActiveProjectItem[]` (4 active 2026 initiatives: Startup School JUST, Modern LMS, CloudSnow Marina, Public-Works Maintenance / PWD Digital Passport).
   - Export `systemExperiments: ExperimentItem[]` (Rust/Go migrations, financial market-data pipelines, bilingual web/commerce builds, Docker/Postgres tooling).
   - Refine `skillGroups` and `milestones` (2024–2026).

2. **`app/about/page.tsx`**
   - Update narrative paragraphs (preserving the floated monochrome `/asif.jpeg` portrait and two-line drop cap) to weave in civic/public-sector portals, healthcare mobile APIs, multi-tenant SaaS commerce, Startup School JUST, and Rust/Go exploration.

3. **`app/work/page.tsx`**
   - Render three literary sections separated by crimson hairlines:
     1. **Selected Systems** (`selectedWork`)
     2. **Currently Building** (`activeProjects` — clean italic status lines, zero pill badges)
     3. **Career Chronicle** (`experiences`)

4. **`app/archive/page.tsx`**
   - Add **Systems & Experiments** subsection (`systemExperiments`) alongside Site Editions, Colophon, and updated Milestones & Credentials.

5. **`app/resume/page.tsx`**
   - Curate top 4–5 flagship projects in the Resume chapter (`selectedWork.slice(0, 5)` or curated `resumeFeaturedIds`) alongside updated `experiences` and `skillGroups` so `@media print` stays crisp and fits neatly on 1–2 A4 pages.

6. **`lib/thoughts.ts`**
   - Keep all 7 existing essays intact (no broken URLs).
   - Add the 3 new 2026 essays from `prompt.md` Section 3.6:
     - `migrating-live-chat-from-python-to-rust` (`2026-10-18`)
     - `building-bilingual-civic-software-for-zila-parishad` (`2026-11-22`)
     - `zero-cost-internal-bot-protection-in-nextjs` (`2026-12-23`)

---

## Anti-Patterns to Avoid
- **NEVER** expose database passwords, SSH IPs, private staging domains, or internal filesystem paths in public copy.
- Do **NOT** modify `PaperTexture.tsx` or dark/light palette tokens from Task 6.
- Do **NOT** turn `/work/` into card grids or add colored WIP/status badges.

---

## Verification Checklist
1. Confirm zero private credentials, IPs, or local paths appear anywhere in `lib/` or `app/`.
2. Run:
   ```bash
   npm run lint && npx tsc --noEmit && npm run build
   ```
3. Verify `out/feed.xml` parses as valid RSS 2.0 XML with 10 items, `out/sitemap.xml` lists 16 canonical URLs, and all 10 `/thoughts/<slug>/index.html` pages exist.
4. Smoke-test `NEXT_PUBLIC_BASE_PATH=/asifisme npm run build`, then restore default `npm run build`.
