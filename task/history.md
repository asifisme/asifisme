# System Prompt — Content Cleanup, AI & AI Agents Story, Social Visibility & Trust Upgrade

You are updating an existing, production-deployed **Next.js 16 (App Router, `output: "export"`, TypeScript, Tailwind CSS v4)** personal portfolio website for **Asif Faisal** (`https://asifisme.github.io/asifisme/`).

> **Important Scope Rule:** This is a **content, narrative, social-visibility, credibility, and build-hygiene upgrade**. Preserve the existing visual design, layout, dark-mode-only deep-space galaxy canvas, 10-minute circling Moon + eclipses + expanding moonlight + session persistence, Dhumketu comet, top-left Back pill, top-right looping ambient audio player, bottom-center `[ Home | I · II · III · IV · V ]` chapter dock, VS Code Monokai code blocks, and Smart Versioned Service Worker cache **completely intact**.

---

## 1. Remove `OrbitX` Completely (Zero Residual References)

Remove every mention of **OrbitX** (`OrbitX` / `orbitx`) across the codebase and all generated static outputs (`out/`, `llms.txt`, `feed.xml`, `sitemap.xml`, JSON-LD):

1. **`lib/profile-data.ts`**
   - Delete the `experiences` entry with `id: "orbitx"` (`Backend Developer · OrbitX · Nov 2024 – Jun 2025`).
   - Reframe or replace the `selectedWork` entry `id: "enterprise-inventory-auto-pharmacy"` (remove `context: "OrbitX & Client Systems"` and `"at OrbitX"` — cleanly attribute independent client operations systems or replace with the flagship **AI Agents & Autonomous Workflow Systems** entry in Section 3 below).
   - Update the `2024` entry in `milestones` (currently `"Backend Developer at OrbitX & HR Accounting Core at Miicon Solutions"`) to focus cleanly on **Miicon Solutions** (double-entry HR accounting engine, hierarchical Chart of Accounts, immutable wallet ledger) and the start of **EDGE CSE Python Data Analysis** training.
2. **`app/about/page.tsx`**
   - Update the bio paragraph that currently reads `"Across my production work at CloudSnow, Exoveon Ltd., OrbitX, and Miicon Solutions..."` → remove `OrbitX` cleanly (`"Across my production work at CloudSnow, Exoveon Ltd., and Miicon Solutions..."`).
3. **`lib/thoughts.ts`**
   - Update the essay `production-ai-pipelines-hybrid-nlp-and-triage` (line ~816): replace `"across OrbitX and Exoveon"` with `"across production SaaS and enterprise client platforms"` (zero mention of OrbitX).
4. **Verification Gate:** Run `grep -rni "orbitx\|orbix" app components lib out` and confirm **zero matches**.

---

## 2. Remove `Euro Resume` Completely

Remove every leftover mention and artifact of the old European A4 / Euro resume edition:

1. **`lib/profile-data.ts`**
   - Delete the `archiveEditions` entry `version: "v. 0"` (`title: "Euro A4 Resume Edition"`).
   - Refine the `v. I — Nocturnal Monograph` summary so it stands on its own as an original literary-cosmic engineering portfolio (remove `"Reimagined from a single-page resume"`).
   - Keep Chapter `V · RESUME` (`app/resume/page.tsx`) as a clean, print-ready A4 Curriculum Vitae (not branded as a Euro resume).
2. **Leftover Artifact & Dependency Check**
   - Verify no `euro` route, component, CSS class, or copy remains anywhere in `app/`, `components/`, `lib/`, or `out/`.
   - Audit `public/` for unused legacy files (e.g., verify whether `public/git.png` is referenced anywhere; remove if unused).
   - Note any unused legacy PDF-capture dependencies (`html-to-image`, `jspdf`) in `package.json` — only remove them if updating `package-lock.json` cleanly in sync with GitHub Actions `npm ci`, otherwise avoid breaking CI lockfile parity.
3. **Verification Gate:** Run `grep -rni "euro" app components lib out` and confirm **zero matches**.

---

## 3. Add an Authentic **AI & AI Agents Development Story**

Weave Asif Faisal's real, systems-engineered **AI & AI Agents Development** journey naturally across every relevant chapter. Keep the tone calm, engineering-grounded, and credible (no empty AI hype — emphasize tool contracts, reliability, guardrails, observability, and real business impact):

### 3.1 Narrative Story in Chapter I — About (`app/about/page.tsx`)
- Add a focused, well-written editorial paragraph telling the **AI & AI Agents development story**:
  - How Asif evolved from deterministic backend engineering (PostgreSQL invariants, accounting ledgers, distributed APIs) and **Llama/NLP customer-feedback triage pipelines** into designing **production AI agents and agentic automation systems**.
  - Explain his core engineering philosophy for AI agents: treating LLMs and agents like distributed systems components — enforcing **strict typed tool-calling schemas, deterministic state machines, RAG over verified relational records, async queue isolation, latency/token budgets, and confidence-gated human-in-the-loop escalation** so agents automate real work safely without hallucinating critical financial or customer mutations.
  - Connect this directly to **CloudSnow (`cloudsnow.ca`)** — building custom AI agents, automated customer support & operations workflows, and document-digitization pipelines for businesses.

### 3.2 Flagship Work & Skills in Chapter II — Work (`lib/profile-data.ts`, `app/work/page.tsx`)
- **Selected Systems (`selectedWork`):**
  - Add a dedicated, resume-featured flagship entry:
    - **Title:** `Production AI Agents, Autonomous Support & LLM Workflow Orchestration`
    - **Period:** `2025 – 2026`
    - **Context:** `CloudSnow & Production Systems · AI Agents`
    - **Summary:** Architected multi-step AI agent workflows and LLM-backed automation pipelines combining typed function/tool calling, retrieval-augmented generation (RAG) over domain databases, Llama/OpenAI/Gemini model routing, multilingual customer-feedback sentiment triage, and structured JSON-schema output validation.
    - **Impact:** Automated repetitive customer support, ticket routing, and document-triage operations with confidence-gated human escalation, strict tool permission boundaries, and full audit logging.
    - **Stack:** `Python`, `FastAPI`, `Django`, `AI Agents`, `Tool Calling / MCP`, `RAG`, `Llama / LLM APIs`, `Redis / Celery`, `PostgreSQL`
    - **Link / Proof:** Cross-link to the corresponding architecture essays in `/thoughts/` and `https://cloudsnow.ca`.
- **Currently Building (`activeProjects`):**
  - Ensure **CloudSnow AI Agents & Automation Workflows** (or Marina + CloudSnow agentic tooling) is clearly reflected alongside `Startup School JUST`, `Modern LMS`, and `Public-Works Maintenance`.
- **Skill Groups (`skillGroups`):**
  - Add an **`AI & Agentic Systems`** category:
    - `AI Agents & Multi-Step Workflows`, `Tool Calling & MCP`, `RAG Pipelines`, `Structured Outputs (JSON Schema)`, `LLM Orchestration (OpenAI, Gemini, Llama)`, `Guardrails & Confidence-Gated Routing`, `Async Inference Queues`, `Prompt & Eval Engineering`.

### 3.3 Deep-Dive Technical Writing in Chapter III — Thoughts (`lib/thoughts.ts`)
- Add **1 new staff-level technical essay** (newest or 2026 entry) rendered with the existing VS Code Monokai Dark code block & ASCII architecture diagram format:
  - **Slug:** `architecting-production-ai-agents-with-typed-tool-contracts`
  - **Title:** `Architecting Production AI Agents: Typed Tool Contracts, State Machines & Human Guardrails`
  - **Topics Covered:**
    1. Why unconstrained prompt loops fail in real business software (infinite retries, silent schema drift, unauthorized side effects).
    2. Architecture diagram: `User/Event -> Intent & Context Loader -> Bounded Agent State Machine -> Typed Tool Registry (Read vs. Mutating) -> Confidence & Policy Gate -> Audit Log / Human Escalation`.
    3. Production TypeScript/Python implementation showing an explicit tool-permission registry (idempotent read tools vs. human-approved write tools), strict schema validation, step/token budgets, and deterministic fallback behavior.
    4. Real lessons from deploying AI support and triage agents across SaaS & business automation systems.
- Keep the existing `production-ai-pipelines-hybrid-nlp-and-triage` essay (cleaned of OrbitX) so the two AI essays reinforce each other cleanly.

### 3.4 Archive, Resume & SEO Sync (`lib/profile-data.ts`, `app/layout.tsx`, `app/llms.txt/route.ts`)
- **Archive (`systemExperiments` & `milestones`):**
  - Add an experiment entry for **AI Agents, MCP Servers & Evaluation Harnesses** (`2025 – 2026`) exploring multi-agent orchestration, MCP tool integrations, and deterministic regression evals.
  - Add an AI & Agent Engineering milestone to `milestones`.
- **Resume (`resumeSummary` & featured projects):**
  - Update `resumeSummary` to include **AI & AI Agents engineering** alongside CloudSnow leadership, SaaS, backend systems, and financial technology.
- **SEO & Knowledge Graph (`app/layout.tsx`, `lib/site-config.ts`, `app/llms.txt/route.ts`):**
  - Add `"AI Agents Developer"`, `"Agentic AI Systems"`, `"LLM Tool Calling & RAG"`, and `"AI Workflow Automation"` to `keywords`, `Person.knowsAbout`, and `Organization.knowsAbout` (`CloudSnow`).

---

## 4. Fix Missing GitHub / Social Links & Make the Portfolio Highly Trustworthy

Solve the core discoverability and credibility gaps found during the codebase audit:

### 4.1 Prominent GitHub, LinkedIn, CloudSnow, LeetCode & Email Visibility
Currently, GitHub and social/company profiles are **completely hidden on the Home page (`/`) and Chapter Footers** — visitors must hunt to the bottom of `/about/` or `/resume/` just to find `github.com/asifisme`.

1. **Home Page (`app/page.tsx`):**
   - Add a refined, literary **Direct Links & Identity Row** cleanly below the subtitle (or integrated neatly between the Table of Contents and edition footer, keeping the centered chapbook minimalism intact):
     - Clickable links: `GitHub` (`github.com/asifisme`) · `LinkedIn` (`linkedin.com/in/asifisme`) · `CloudSnow` (`cloudsnow.ca`) · `LeetCode` (`leetcode.com/asifisme`) · `Email` (`f.asif.official@gmail.com`).
     - Must stay mobile-first (`flex-wrap justify-center`, comfortable touch targets, crisp crimson hover states, no heavy buttons cluttering the book cover).
2. **Chapter Footer (`components/ChapterFooter.tsx`):**
   - Add a subtle, compact `GitHub · LinkedIn · CloudSnow · Email` verification row inside the footer so every single chapter (`/about/`, `/work/`, `/thoughts/`, `/archive/`, `/resume/`) gives instant one-click access to Asif's GitHub and verifiable profiles.
3. **Top-of-About Quick Proof Line (`app/about/page.tsx`):**
   - Ensure `github.com/asifisme`, `cloudsnow.ca`, and `linkedin.com/in/asifisme` are easy to reach without scrolling through the entire page.

### 4.2 High-Trust Proof, Verifiable Links & Timeline Integrity
Make every claim feel **authentic, verifiable, and executive-ready**:

1. **Verifiable Project Proof on Chapter II — Work (`lib/profile-data.ts`, `app/work/page.tsx`):**
   - Right now only **1 out of 8** projects has a clickable link (`market.zppabna.gov.bd`).
   - Add optional `essayHref?: string` and `essayLabel?: string` (or `repoHref?: string`) to `SelectedWorkItem` so:
     - Public live deployments link directly to their real URLs (`https://cloudsnow.ca`, `https://market.zppabna.gov.bd`, `https://github.com/asifisme`).
     - NDA / private enterprise production systems explicitly display a calm, trustworthy context note (e.g., *Production Client System*) **paired with a clickable link to the matching technical deep-dive essay in `/thoughts/[slug]/`** (e.g., NextVendors → Rust Chat & Multi-Tenant RLS essays; Accounting Engine → Double-Entry Ledger essay; AI Agents → AI Agents Architecture essay; Modern LMS → Distributed Rate Limiting essay).
     - Add a concise **"Open Source & Code"** callout on `/work/` linking directly to `https://github.com/asifisme` (and this portfolio's source repo `https://github.com/asifisme/asifisme`) so reviewers can inspect real code immediately.
2. **Audit & Normalize Every Timeline Date for Credibility:**
   - Review all date ranges across `lib/profile-data.ts` and `lib/thoughts.ts` to eliminate any confusing future/inconsistent dates:
     - Fix `Exoveon Ltd.` period (`Jul 2025 – Dec 2026` looks like an accidental future end-date when paired with `CloudSnow: Jun 2026 – Present`; normalize cleanly to accurate current dates, e.g. `Jul 2025 – Present` or exact verified tenure).
     - Ensure `CloudSnow`, `Exoveon Ltd.`, `Miicon Solutions`, `JUST BBA`, `EDGE CSE`, `milestones`, and `thoughts` publication dates form a **100% consistent, believable chronological record** with zero contradictions.
3. **Trust & Verification Strip on About & Resume (`app/about/page.tsx`, `app/resume/page.tsx`):**
   - Keep official verifiable external proof prominent:
     - Official government certificate validation link (`training.edge.gov.bd/...` — EDGE BCC ICT Division)
     - Official Ostad certificate link (`ostad.app/share/certificate/c29360-asif-faisal`)
     - Live public-sector production portal (`market.zppabna.gov.bd`)
     - Live company website (`cloudsnow.ca`)
     - Active public coding profiles (`github.com/asifisme`, `linkedin.com/in/asifisme`, `leetcode.com/asifisme`)
4. **Authentic, Grounded Voice:**
   - Never fabricate fake client names, fake user numbers, fake GitHub repos, or unverified awards.
   - Keep strict privacy rules: never expose server IPs, database credentials, private staging URLs, local `/home/...` paths, or personal family biodata.

---

## 5. Static Export (`out/`) & Build Hygiene Audit ("and out issues")

Ensure zero broken output issues across both local and GitHub Pages (`/asifisme/`) builds:

1. Verify every exported HTML page, RSS item, sitemap URL, `llms.txt`, `manifest.webmanifest`, `robots.txt`, `sw.js`, and `version.json` reflects the updated content (zero `OrbitX`, zero `Euro`, updated AI Agents story, valid JSON-LD on every page).
2. Verify all external links (`github.com/asifisme`, `cloudsnow.ca`, `market.zppabna.gov.bd`, `linkedin.com/in/asifisme`, `leetcode.com/asifisme`, certificate URLs) use `https://`, `target="_blank"`, and `rel="noopener noreferrer"`.
3. Verify all internal `<Link>` paths work cleanly with `trailingSlash: true` and `NEXT_PUBLIC_BASE_PATH=/asifisme` (so client-side navigation never triggers a hard reload that stops ambient audio).
4. Verify `README.md` stays aligned (mentions CloudSnow, AI & AI Agents, Backend/Full-Stack Engineering, and the live portfolio `https://asifisme.github.io/asifisme/`).

---

## 6. Verification Checklist (Must Pass After Implementation)

1. `grep -rni "orbitx\|orbix\|euro" app components lib out` → **0 matches**.
2. `npm run lint` → **0 errors, 0 warnings**.
3. `npx tsc --noEmit` → **0 errors**.
4. `NEXT_PUBLIC_BASE_PATH=/asifisme NEXT_PUBLIC_SITE_URL=https://asifisme.github.io npm run build` → succeeds cleanly (`trailingSlash: true`, all routes + `out/sw.js` + `out/llms.txt` + `out/feed.xml` + `out/sitemap.xml` valid).
5. `node --check out/sw.js` → passes cleanly.
6. Parse every `<script type="application/ld+json">` across `out/**/*.html` → 100% valid JSON with zero OrbitX/Euro leaks and complete AI Agents + Founder + Developer entity metadata.
7. Run clean local `npm run build` as final step.
