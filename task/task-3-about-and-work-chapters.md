# Task 3: Chapter I (`ABOUT`) & Chapter II (`WORK`) Pages

> **Master Spec:** Read [`../prompt.md`](../prompt.md) completely before starting.

## Prerequisites
- **Task 1** & **Task 2** completed (`lib/profile-data.ts`, `lib/utils.ts`, `ChapterLayout`, `ChapterFooter`, editorial CSS utilities).

## Objective
Build **Chapter I (`/about/`)** with authentic literary portraiture and drop-cap storytelling faithfully matching the reference About screenshot, and **Chapter II (`/work/`)** showcasing Asif Faisal's real production backend/full-stack systems and engineering chronicle in the same restrained book aesthetic.

---

## 1. Chapter I — About Page (`app/about/page.tsx`)

Export static page `metadata` (`title: "About"`, concise description). Wrap in `<ChapterLayout roman="I" title="ABOUT" prev={undefined} next={{ label: "Work", roman: "II", href: "/work/" }}>`.

### Visual Layout (Faithful to Reference Screenshot 2)
1. **Portrait + Drop-Cap Opening Narrative**:
   - Render `/asif.jpeg` via `withBasePath("/asif.jpeg")` inside a square framed `<figure>` floated left on `sm:` and above (`sm:float-left sm:mr-6 sm:mb-2 w-[150px] sm:w-[168px] aspect-square mx-auto mb-6 sm:mx-0`):
     - Crisp `1px solid var(--ink)` outer border, `rounded-none`, `overflow-hidden`.
     - Image styled in atmospheric literary monochrome: `w-full h-full object-cover object-top grayscale contrast-[1.08] brightness-[0.95]`.
     - Proper descriptive `alt="Portrait of Asif Faisal"`.
   - Immediately following `<figure>`, render the **opening paragraph** with a **two-line editorial Drop Cap** (`H` in *"Hey! I'm Asif..."* or `I` in *"I'm Asif Faisal..."*):
     - Text flows naturally to the right of the framed portrait for the first 4–5 lines, then wraps gracefully beneath the bottom border of the photo across the full reading column width (use `flow-root` / clear after the narrative block so subsequent sections never collide).
   - Follow with 3–4 warm, genuine, well-written literary paragraphs (drawn strictly from Asif's real background in `prompt.md`):
     - Paragraph 1 (Drop Cap): Introduces Asif Faisal — Full-Stack Software Developer based in Dhaka, Bangladesh, passionate about building resilient web systems, multi-tenant platforms, and financial software.
     - Paragraph 2: Bridges his **Finance & Banking** background (BBA at Jashore University of Science and Technology) with distributed systems engineering — working across double-entry accounting engines, immutable wallets, high-availability API gateways, and AI-powered NLP pipelines, with inline `.editorial-link` references to `/work/`.
     - Paragraph 3: Highlights his current role at **Exoveon Ltd.** (and prior engineering chapters at **OrbitX** and **Miicon Solutions**) building with Python, Django, FastAPI, Go, Rust, React, Next.js, Docker, and cloud infrastructure on AWS & GCP.
     - Paragraph 4: Mentions writing technical reflections in `/thoughts/` and maintaining a printable `/resume/`, welcoming remote collaborations and engineering conversations.

2. **Craft & Tools Section** (Restrained Editorial Typesetting — NO pill clouds!):
   - Subtle horizontal crimson hairline divider (`border-t border-[var(--rule)] my-12`).
   - Small-caps / serif subheading (`Tools & Craft`).
   - Clean 2-column definition-list or label-colon prose list for the 4 categories from `lib/profile-data.ts`:
     - *Backend & Systems*: Python, Django, Django REST Framework, FastAPI, Go, Rust (Axum, Tokio), Express
     - *Frontend*: React, Next.js, TypeScript, JavaScript, Tailwind CSS, Redux
     - *Data & Messaging*: PostgreSQL, MySQL, MariaDB, Redis, SQLite, Celery, RabbitMQ, NATS, WebSockets
     - *Cloud & DevOps*: Docker, GitHub Actions, AWS, GCP, DigitalOcean, Nginx, Linux, Git

3. **Education & Credentials Section**:
   - Subtle divider + serif subheading (`Education & Certifications`).
   - Clean literary list showing JUST (BBA in Finance & Banking, 2020–2024) and the 3 certifications with external `.editorial-link` links to the verified EDGE BCC certificate and Ostad certificate (`target="_blank" rel="noopener noreferrer"`).

4. **Correspondence / Elsewhere Section**:
   - Subtle divider + serif subheading (`Elsewhere`).
   - Include a clean **dotted-leader or inline link list** for:
     - Email (`f.asif.official@gmail.com`) + a lightweight client helper component `components/CopyEmailButton.tsx` (tiny subtle `[copy]` / `[copied]` inline serif action next to the mailto link).
     - GitHub (`github.com/asifisme`)
     - LinkedIn (`linkedin.com/in/asifisme`)
     - LeetCode (`leetcode.com/asifisme`)

---

## 2. Chapter II — Work Page (`app/work/page.tsx`)

Export static page `metadata` (`title: "Work"`, concise description). Wrap in `<ChapterLayout roman="II" title="WORK" prev={{ label: "About", roman: "I", href: "/about/" }} next={{ label: "Thoughts", roman: "III", href: "/thoughts/" }}>`.

### Visual Layout (Editorial Case-Index & Career Chronicle)
Keep the page unmistakably literary — **zero rounded SaaS cards, zero drop shadows, zero gradient buttons**:

1. **Opening Epigraph / Intro**:
   - One concise serif paragraph framing Asif's engineering focus: multi-tenant SaaS architectures, financial ledgers, high-availability API gateways, and automated cloud delivery.

2. **Selected Systems & Projects**:
   - Display the 5 core engineering projects from `lib/profile-data.ts` separated by fine horizontal rules (`divide-y divide-[var(--rule)]`):
     1. **Multi-Tenant SaaS Platform Architecture** (2025–Present · Exoveon Ltd.)
     2. **Centralized API Integration Gateway** (2025 · Exoveon Ltd.)
     3. **Double-Entry HR Accounting & Immutable Wallet Ledger** (2024 · Miicon Solutions)
     4. **AI Multilingual Feedback & Sentiment Engine** (2024–2025 · OrbitX / Exoveon)
     5. **Enterprise Multi-Warehouse Inventory & HRMS** (2024–2025 · OrbitX)
   - Each entry renders cleanly with:
     - Top row: Serif/Display-accented project title (`text-xl sm:text-2xl font-medium`) paired with subtle right-aligned year/context (`text-sm text-[var(--ink-muted)]`).
     - Concise architectural paragraph explaining the real engineering problem, design decisions, and measurable outcome (e.g., strict isolation across 20+ client tenants, 1,000+ daily journal entries, ~40% QA automation, 10+ integrated services).
     - Quiet inline italic technology line beneath (e.g., *Django REST Framework · PostgreSQL · Redis · Docker · AWS · GCP*).

3. **Career Chronicle (Experience)**:
   - Subtle section divider + serif heading (`Experience`).
   - Chronological entries for **Exoveon Ltd.**, **OrbitX**, and **Miicon Solutions**:
     - Role title + Company + Period & Location (`Jul 2025 – Present · Dhaka, Bangladesh (Hybrid)`).
     - Concise, high-signal literary bullet list (with subtle crimson `—` em-dash markers instead of bulky default bullets) highlighting key architectural achievements.

4. **Printable CV Callout**:
   - Quiet closing italic note linking to Chapter VI: *"For a formal, print-ready curriculum vitae, see the [Resume](/resume/) chapter."*

---

## Files to Create
- `app/about/page.tsx`
- `app/work/page.tsx`
- `components/CopyEmailButton.tsx`

---

## Anti-Patterns to Avoid
- Do **NOT** break the floated portrait wrap on `/about/` with flexbox on the container (flexbox disables CSS `float` wrapping!). Use a standard block `<div className="flow-root">` with `<figure className="sm:float-left ...">` followed directly by `<p>` elements so text genuinely wraps around the bottom-right corner of the photo just like Screenshot 2.
- Do **NOT** style `/work/` with multi-column card grids or rounded boxes — keep a single commanding literary reading column separated by fine rules and typography hierarchy.

---

## Definition of Done & Verification
1. `/about/` displays the monochrome crimson-bordered `/asif.jpeg` portrait floated left into a drop-cap opening paragraph, followed by narrative, tools, education/certifications, and copyable contact links.
2. `/work/` displays all 5 selected engineering systems and 3 career roles with clear hierarchy and zero visual clutter in both Dark and Light modes.
3. Verify on both mobile (`375px` — portrait centers cleanly above drop-cap text) and desktop (`1280px+` — portrait floats left with crisp text wrap).
4. Run and confirm all pass:
   ```bash
   npm run lint && npx tsc --noEmit && npm run build
   ```
5. Confirm `./out/about/index.html` and `./out/work/index.html` exist.
