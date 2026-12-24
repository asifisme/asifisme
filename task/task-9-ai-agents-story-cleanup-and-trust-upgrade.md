# Task 9: Remove OrbitX & Euro Resume, Add AI & AI Agents Story, Surface GitHub & Boost Trust

> **Master Prompt:** Read [`../prompt.md`](../prompt.md) completely before editing any code.

## Objective
Execute a focused content, trust, social-visibility, and output-hygiene upgrade across the portfolio without altering its dark-space cosmic visual identity, 10-minute lunar cycle, looping audio player, floating navigation dock, VS Code code blocks, or Smart Versioned Service Worker cache.

---

## Execution Steps

### 1. Data & Narrative Cleanup (`lib/profile-data.ts`, `lib/site-config.ts`)
- Remove `experiences` entry `id: "orbitx"`.
- Remove `archiveEditions` entry `version: "v. 0"` (`Euro A4 Resume Edition`) and tighten `v. I` copy.
- Replace/reframe `OrbitX` references in `selectedWork` and `milestones`.
- Add flagship `selectedWork` entry for **Production AI Agents, Autonomous Support & LLM Workflow Orchestration**.
- Add **`AI & Agentic Systems`** group to `skillGroups`.
- Add **AI Agents, MCP Servers & Evaluation Harnesses** to `systemExperiments` and update `milestones` + `resumeSummary`.
- Add optional `essayHref` / `essayLabel` fields on `SelectedWorkItem` so private client projects link directly to matching `/thoughts/` engineering deep-dives, and add public URLs (`cloudsnow.ca`, `market.zppabna.gov.bd`, `github.com/asifisme`) wherever verifiable.
- Audit and normalize career/education/project timeline dates for chronological clarity and zero suspicious overlaps.

### 2. AI Agents Essay & Thoughts Cleanup (`lib/thoughts.ts`)
- Remove the `OrbitX` reference from `production-ai-pipelines-hybrid-nlp-and-triage`.
- Add new deep-dive essay: `architecting-production-ai-agents-with-typed-tool-contracts` (with ASCII agent state-machine diagram and VS Code Monokai code snippets covering typed tool registries, read vs. write approval gates, token/step budgets, and human-in-the-loop escalation).

### 3. Prominent GitHub, Social Proof & AI Story in Pages
- **`app/page.tsx`**: Add a clean, minimal crimson inline link strip (`GitHub · LinkedIn · CloudSnow · LeetCode · Email`) right on the cover page so visitors immediately see verifiable links.
- **`components/ChapterFooter.tsx`**: Add a subtle verification/contact row (`GitHub · LinkedIn · CloudSnow · Email`) so every chapter links directly to Asif's public profiles.
- **`app/about/page.tsx`**: Remove `OrbitX` from the bio paragraph; add a dedicated, grounded **AI & AI Agents Development Story** paragraph tying together deterministic backends, Llama/NLP triage, tool-calling agents, and CloudSnow automation.
- **`app/work/page.tsx`**: Render `essayHref` / `href` proof links cleanly on projects and add a concise **Open Source & Code** pointer to `github.com/asifisme` and the portfolio repo.
- **`app/archive/page.tsx` & `app/resume/page.tsx`**: Confirm clean rendering without `v. 0` Euro Resume or OrbitX, preserving A4 print layout.

### 4. SEO, AI Search (`llms.txt`), README & Static Output Audit
- Update `app/layout.tsx` (`keywords`, `Person.knowsAbout`, `Organization.knowsAbout`) to highlight **AI Agents & Agentic Workflow Engineering**.
- Verify `app/llms.txt/route.ts`, `app/feed.xml/route.ts`, `app/sitemap.ts`, and `README.md` reflect AI Agents & zero OrbitX/Euro strings.
- Audit `public/` for unused legacy files (e.g., `public/git.png`).

---

## Verification Gate
1. `grep -rni "orbitx\|orbix\|euro" app components lib out` returns **0 matches**.
2. `npm run lint && npx tsc --noEmit` passes with **0 errors/warnings**.
3. `NEXT_PUBLIC_BASE_PATH=/asifisme NEXT_PUBLIC_SITE_URL=https://asifisme.github.io npm run build` passes cleanly, `node --check out/sw.js` succeeds, and all JSON-LD blocks across `out/**/*.html` parse cleanly.
4. Final local `npm run build` passes cleanly.
