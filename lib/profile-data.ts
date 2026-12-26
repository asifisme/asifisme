export interface ExperienceEntry {
    id: string;
    role: string;
    company: string;
    companyUrl?: string;
    period: string;
    location: string;
    summary: string;
    highlights: string[];
}

export interface SelectedWorkItem {
    id: string;
    title: string;
    period: string;
    context: string;
    summary: string;
    impact: string;
    stack: string[];
    href?: string;
    hrefLabel?: string;
    essayHref?: string;
    essayLabel?: string;
    resumeFeatured?: boolean;
}

export interface ActiveProjectItem {
    id: string;
    title: string;
    status: string;
    context: string;
    summary: string;
    stack: string[];
    href?: string;
    hrefLabel?: string;
    essayHref?: string;
    essayLabel?: string;
}

export interface ExperimentItem {
    id: string;
    title: string;
    period: string;
    summary: string;
    stack: string[];
}

export interface SkillGroup {
    category: string;
    items: string[];
}

export interface EducationEntry {
    degree: string;
    institution: string;
    shortName: string;
    period: string;
    location: string;
    note?: string;
}

export interface WorkshopEntry {
    title: string;
    organization: string;
    period: string;
    location: string;
    summary: string;
}

export interface CertificationEntry {
    title: string;
    issuer: string;
    period?: string;
    href?: string;
    note?: string;
}

export interface InterestEntry {
    title: string;
    description: string;
}

export interface ArchiveEdition {
    version: string;
    title: string;
    year: string;
    current?: boolean;
    summary: string;
    details: string[];
}

export interface ColophonEntry {
    label: string;
    value: string;
}

export interface MilestoneEntry {
    year: string;
    title: string;
    detail: string;
}

export const resumeSummary =
    "Programmer, Tech Entrepreneur, and Finance & Banking graduate (JUST) co-founding and managing CloudSnow (cloudsnow.ca), a Canada-based software solutions company. Experienced in building production AI agents and agentic automation workflows, multi-tenant SaaS platforms, e-commerce systems, public-sector leasing portals, healthcare mobile APIs, and double-entry financial ledgers using Python (Django, DRF, FastAPI), Go, Rust, TypeScript, React, and Next.js.";

export const experiences: ExperienceEntry[] = [
    {
        id: "cloudsnow",
        role: "Co-Founder",
        company: "CloudSnow",
        companyUrl: "https://cloudsnow.ca",
        period: "Jun 2026 – Present",
        location: "Mississauga, Ontario, Canada (Remote from Bangladesh)",
        summary:
            "Co-founded and remotely manage a Canada-based software development and technology solutions company specializing in AI agents, business automation, SaaS platforms, e-commerce solutions, and digital transformation.",
        highlights: [
            "Lead technical direction, system architecture, and delivery across multi-tenant SaaS, AI agent automation, and e-commerce engagements.",
            "Architect custom tool-calling AI agents, RAG knowledge workflows, and confidence-gated support/triage pipelines for business automation clients.",
            "Oversee business strategy, international client relationships, project delivery, and day-to-day company operations from Bangladesh.",
            "Partnered with Co-Founder & Managing Director Tareque Mohammed (former engineer at IBM and Yahoo Inc.) to build scalable client solutions and internal products.",
        ],
    },
    {
        id: "exoveon",
        role: "Programmer (Full-Stack Software Developer)",
        company: "Exoveon Ltd.",
        period: "Jul 2025 – Present",
        location: "Dhaka, Bangladesh (Hybrid)",
        summary:
            "Built production software systems spanning healthcare mobile APIs and CRMs, bilingual government leasing portals, multi-tenant SaaS platforms, AI feedback pipelines, and financial technology.",
        highlights: [
            "Engineered healthcare mobile backend APIs (doctors, branch availability, booking, rescheduling, payments, receipts) and an internal QR-review resolution CRM for Labaid Diagnostic.",
            "Built and maintained the bilingual Bengali/English Zila Parishad Pabna government leasing portal managing municipal markets, shop arrears, land registries, Dak Bungalow bookings, and invoices.",
            "Architected multi-tenant SaaS isolation across 20+ independent client organizations alongside a centralized API Gateway integrating 10+ internal and third-party services.",
            "Delivered asynchronous Llama/LLM customer sentiment and triage pipelines alongside multi-building public-works maintenance and establishment digitization workflows.",
            "Implemented automated zero-downtime CI/CD with GitHub Actions and Docker across AWS, GCP, and AWS SES production workloads.",
        ],
    },
    {
        id: "miicon",
        role: "Junior Software Developer",
        company: "Miicon Solutions",
        period: "Jan 2024 – Oct 2024",
        location: "Jashore, Bangladesh",
        summary:
            "Engineered core financial accounting modules, hierarchical account structures, and immutable wallet ledgers for HR and business platforms.",
        highlights: [
            "Developed a double-entry HR accounting engine processing 1,000+ daily journal entries with automated reconciliation workflows.",
            "Designed a flexible hierarchical Chart of Accounts (CoA) supporting customizable financial categorization and reporting.",
            "Implemented automated internal banking transaction workflows that synchronize accounting ledgers for consistent financial state.",
            "Built an immutable customer wallet ledger with complete audit logging for fund integrity and high-volume traceability.",
        ],
    },
];

export const selectedWork: SelectedWorkItem[] = [
    {
        id: "production-ai-agents-orchestration",
        title: "Production AI Agents, Autonomous Support & LLM Workflow Orchestration",
        period: "2025 – 2026",
        context: "CloudSnow & Production Systems · AI Agents",
        summary:
            "Architected multi-step AI agent workflows and LLM-backed automation pipelines combining typed function/tool calling, retrieval-augmented generation (RAG) over domain databases, Llama/OpenAI/Gemini model routing, multilingual customer-feedback sentiment triage, and strict JSON-schema output validation.",
        impact: "Automated repetitive customer support, ticket routing, and document-triage operations with confidence-gated human escalation, explicit read/write tool boundaries, and full audit logging.",
        stack: [
            "Python",
            "FastAPI",
            "Django",
            "AI Agents",
            "Tool Calling / MCP",
            "RAG",
            "Llama / LLM APIs",
            "Redis / Celery",
            "PostgreSQL",
        ],
        href: "https://cloudsnow.ca",
        hrefLabel: "cloudsnow.ca",
        essayHref:
            "/thoughts/architecting-production-ai-agents-with-typed-tool-contracts/",
        essayLabel: "AI agents architecture",
        resumeFeatured: true,
    },
    {
        id: "nextvendors-saas-commerce",
        title: "Multi-Tenant SaaS E-Commerce & Storefront Platform (NextVendors)",
        period: "2025 – 2026",
        context: "Production SaaS Platform",
        summary:
            "Engineered a multi-tenant storefront platform powering independent client deployments from a unified codebase. Built dynamic multi-tier product catalogs, persistent guest-to-user shopping carts, selective checkout, order cancellation and warranty claim workflows, Cloudflare R2 media delivery, Telegram vendor alerts, rate limiting, and AI support tooling.",
        impact: "Migrated real-time chat workloads toward Rust while streamlining multi-client Docker Compose deployments and image footprints.",
        stack: [
            "Django REST Framework",
            "Next.js",
            "PostgreSQL",
            "Redis",
            "Cloudflare R2",
            "Rust",
            "Docker",
        ],
        essayHref: "/thoughts/migrating-realtime-chat-from-python-to-rust/",
        essayLabel: "Rust migration notes",
        resumeFeatured: true,
    },
    {
        id: "zila-parishad-pabna-leasing",
        title: "Zila Parishad Pabna — Government Market, Land & Dak Bungalow Leasing Portal",
        period: "2025 – 2026",
        context: "Exoveon Ltd. · Live Public Sector",
        summary:
            "Built and maintained a bilingual Bengali and English civic revenue and property leasing portal administering municipal market floors, shop allocations, tenant arrears via Excel/CSV bulk imports, land lease lifecycles, Dak Bungalow reservations, and role-based staff administration.",
        impact: "Digitized end-to-end public property leasing with automated booking email notifications and downloadable payment invoices.",
        stack: [
            "Django",
            "PostgreSQL",
            "MySQL",
            "Django i18n",
            "Excel/CSV Pipelines",
            "SMTP",
        ],
        href: "https://market.zppabna.gov.bd",
        hrefLabel: "market.zppabna.gov.bd",
        essayHref:
            "/thoughts/bilingual-civic-data-pipelines-and-audit-workflows/",
        essayLabel: "Civic pipeline notes",
        resumeFeatured: true,
    },
    {
        id: "labaid-healthcare-apis-crm",
        title: "Healthcare Mobile API Suite & Patient Feedback CRM (Labaid Diagnostic)",
        period: "2025 – 2026",
        context: "Exoveon Ltd. · Production Healthcare",
        summary:
            "Designed production mobile REST APIs covering doctor search, branch and slot availability, appointment booking, rescheduling, cancellation, payments, receipts, patient profiles, and service tips—paired with QR-code branch and cabin review capture and an internal resolution CRM.",
        impact: "Connected patient mobile apps directly to a location-filtered CRM with rating-aware routing and tracked issue resolution.",
        stack: [
            "Django REST Framework",
            "PostgreSQL",
            "Mobile REST APIs",
            "Internal CRM",
            "QR Workflows",
        ],
        essayHref:
            "/thoughts/building-a-resilient-api-gateway-for-microservices/",
        essayLabel: "API gateway notes",
        resumeFeatured: true,
    },
    {
        id: "multi-tenant-academic-erp",
        title: "Multi-Tenant Academic & School Management ERP",
        period: "2025 – 2026",
        context: "Production Education SaaS",
        summary:
            "Architected a subdomain-isolated academic management platform supporting institutional onboarding, dynamic facility pricing models, online admission payment gateway integration, teacher and student portals, monthly routine calendars, and notice publishing.",
        impact: "Delivered clean per-institution tenant boundaries paired with a modern Shadcn UI frontend and unified CRUD workflows.",
        stack: [
            "Django",
            "PostgreSQL",
            "Next.js",
            "Shadcn UI",
            "Payment Gateway",
            "Subdomain Multi-Tenancy",
        ],
        essayHref: "/thoughts/designing-multi-tenant-isolation-in-django/",
        essayLabel: "Multi-tenant RLS notes",
    },
    {
        id: "telecom-fault-analytics-workspace",
        title: "Telecom Fault Analytics & Role-Based Workspace Sheet Platform",
        period: "2025 – 2026",
        context: "Production Client System · Telecom",
        summary:
            "Built a full-stack operational spreadsheet and fault-restoration analytics platform using Django REST Framework, Next.js, and AG Grid. Implemented TTR2 restoration calculation APIs, fault root-cause concatenation rules, Site ID comment mapping, draggable workspace file storage, and area-scoped permissions.",
        impact: "Enforced strict superuser versus read/comment workspace boundaries and hardened production builds for daily field-operations reporting.",
        stack: [
            "Django REST Framework",
            "Next.js",
            "TypeScript",
            "AG Grid",
            "Docker",
            "RBAC",
        ],
        essayHref:
            "/thoughts/zero-downtime-deployments-and-expand-contract-migrations/",
        essayLabel: "Zero-downtime deploy notes",
    },
    {
        id: "snowmail-cloudsnow-deliverability",
        title: "SnowMail / CloudSnow — Email Deliverability, Warming & Campaign Infrastructure",
        period: "2025 – 2026",
        context: "CloudSnow · Email Infrastructure",
        summary:
            "Engineered outbound email warming workflows, campaign open-rate tracking, sender branding and domain verification, AWS SES deliverability audits, and branch-protected CI/CD pipelines for production stability.",
        impact: "Hardened sender reputation and campaign observability across containerized PostgreSQL and AWS SES infrastructure.",
        stack: [
            "Python",
            "AWS SES",
            "PostgreSQL",
            "Docker",
            "GitHub Actions",
        ],
        href: "https://cloudsnow.ca",
        hrefLabel: "cloudsnow.ca",
    },
    {
        id: "double-entry-accounting-wallet",
        title: "Double-Entry HR Accounting & Immutable Customer Wallet Ledger",
        period: "2024",
        context: "Miicon Solutions · FinTech",
        summary:
            "Combined formal Finance & Banking principles with relational database invariants to construct a double-entry bookkeeping core, a hierarchical Chart of Accounts (CoA), automated internal bank reconciliation, and an append-only customer wallet system.",
        impact: "Processes 1,000+ daily journal entries with balanced reconciliation and complete audit trails.",
        stack: ["Python", "Django", "PostgreSQL", "MySQL", "SQL"],
        essayHref:
            "/thoughts/double-entry-bookkeeping-and-ledger-schema-design/",
        essayLabel: "Double-entry ledger notes",
        resumeFeatured: true,
    },
    {
        id: "enterprise-operations-inventory-suites",
        title: "Enterprise Inventory, Automotive & Pharmacy Operations Platforms",
        period: "2024 – 2026",
        context: "Client Operations Systems",
        summary:
            "Delivered domain-specific operations suites spanning multi-warehouse inventory (200+ product variants) with granular module-level RBAC, AutoNex automotive sales and invoicing, and Pharmacy medicine shelf/bin stock tracking and purchase reporting.",
        impact: "Unified high-frequency multi-warehouse stock allocation, row-locked checkout reservations, and operational billing workflows.",
        stack: [
            "Python",
            "Django",
            "FastAPI",
            "PostgreSQL",
            "RBAC",
            "Docker",
        ],
        essayHref: "/thoughts/high-concurrency-inventory-and-rbac-architecture/",
        essayLabel: "Inventory & RBAC notes",
    },
];

export const activeProjects: ActiveProjectItem[] = [
    {
        id: "cloudsnow-ai-agents-automation",
        title: "CloudSnow AI Agents & Marina Operations Platform",
        status: "In active development — 2026",
        context: "CloudSnow · AI Agents & Operations SaaS",
        summary:
            "Building custom tool-calling AI automation agents, document-extraction workflows, and a containerized marina operations platform backed by reproducible Docker and Makefile engineering workflows.",
        stack: [
            "Python",
            "FastAPI",
            "Django",
            "AI Agents / MCP",
            "Next.js",
            "Docker",
        ],
        href: "https://cloudsnow.ca",
        hrefLabel: "cloudsnow.ca",
        essayHref:
            "/thoughts/architecting-production-ai-agents-with-typed-tool-contracts/",
        essayLabel: "AI agents architecture",
    },
    {
        id: "startup-school-just",
        title: "Startup School JUST",
        status: "In active development — 2026",
        context: "Dept. of Finance & Banking, JUST",
        summary:
            "Building a full-stack community feed, Markdown publishing experience, and member authentication platform for the university entrepreneurship initiative hosted by my alma mater's Department of Finance & Banking.",
        stack: ["Django", "Next.js", "TypeScript", "Shadcn UI", "Markdown"],
    },
    {
        id: "modern-lms",
        title: "Modern Learning Management System (LMS)",
        status: "In active development — 2026",
        context: "EdTech Platform",
        summary:
            "Designing a calm, scannable course exploration and curriculum-builder experience backed by a zero-paid-dependency internal human-verification, bot-protection, and Redis sliding-window rate-limiting layer.",
        stack: ["Next.js", "TypeScript", "Python", "Redis", "Tailwind CSS"],
        essayHref: "/thoughts/distributed-rate-limiting-and-bot-defense/",
        essayLabel: "Rate-limiting notes",
    },
    {
        id: "public-works-maintenance-pwd",
        title: "Public-Works Maintenance & PWD Digital Passport",
        status: "Ongoing delivery — 2026",
        context: "Exoveon Ltd. · Infrastructure",
        summary:
            "Developing multi-building facility maintenance registries and division-wise establishment digitization pipelines converting structured field spreadsheets into verified relational fixtures.",
        stack: ["Django", "MySQL", "PostgreSQL", "Data Pipelines"],
    },
];

export const systemExperiments: ExperimentItem[] = [
    {
        id: "ai-agents-mcp-evals",
        title: "AI Agents, MCP Servers & Evaluation Harnesses",
        period: "2025 – 2026",
        summary:
            "Prototyped multi-agent orchestration loops, Model Context Protocol (MCP) tool servers, typed structured-output validators, and deterministic golden-set regression evals to keep agentic workflows predictable in production.",
        stack: [
            "Python",
            "TypeScript",
            "MCP",
            "Tool Calling",
            "RAG",
            "Eval Harnesses",
        ],
    },
    {
        id: "rust-go-services",
        title: "Rust & Go Backend Migrations",
        period: "2025 – 2026",
        summary:
            "Ported live chat API workloads from Python toward Rust (Cargo, Axum, Tokio) and explored translating Django domain models into Go (Gin) services to benchmark concurrency, latency, and binary footprints.",
        stack: ["Rust", "Axum", "Tokio", "Go", "Gin"],
    },
    {
        id: "financial-market-pipelines",
        title: "Financial Market Data & Lead Analytics",
        period: "2025 – 2026",
        summary:
            "Built historical market-data ingestion backends integrating Binance API connectivity with relational time-series persistence, alongside supply-chain lead segmentation tools.",
        stack: ["Python", "PostgreSQL", "Binance API", "Data Analysis"],
    },
    {
        id: "bilingual-commerce-agency",
        title: "Bilingual Agency & Storefront Builds",
        period: "2025 – 2026",
        summary:
            "Shipped Bengali and English travel/visa agency platforms and API-driven Next.js storefronts (RoddurerShad) with static/dynamic caching, SEO tuning, and Bengali PDF invoice generation.",
        stack: ["Next.js", "Django", "Bengali i18n", "PDF Generation", "SEO"],
    },
    {
        id: "infra-developer-tooling",
        title: "Container Slimming & Local Utilities",
        period: "2025 – 2026",
        summary:
            "Engineered multi-stage Docker image size reductions, PostgreSQL performance tuning and automated backup scripts, and a local .eml mail archive inspection utility.",
        stack: ["Docker", "PostgreSQL", "Linux", "Nginx", "Python"],
    },
];

export const skillGroups: SkillGroup[] = [
    {
        category: "AI & Agentic Systems",
        items: [
            "AI Agents & Multi-Step Workflows",
            "Tool Calling & MCP",
            "RAG Pipelines",
            "Structured Outputs (JSON Schema)",
            "LLM Orchestration (OpenAI, Gemini, Llama)",
            "Guardrails & Confidence-Gated Routing",
            "Async Inference Queues",
            "Prompt & Eval Engineering",
        ],
    },
    {
        category: "Backend & Systems",
        items: [
            "Python",
            "Django",
            "Django REST Framework",
            "FastAPI",
            "Django i18n",
            "Go (Gin)",
            "Rust (Axum, Tokio)",
            "Express",
        ],
    },
    {
        category: "Frontend",
        items: [
            "React",
            "Next.js",
            "TypeScript",
            "JavaScript",
            "Tailwind CSS",
            "Shadcn UI",
            "AG Grid",
            "Redux",
        ],
    },
    {
        category: "Data & Messaging",
        items: [
            "PostgreSQL",
            "MySQL",
            "MariaDB",
            "Redis",
            "SQLite",
            "Celery",
            "RabbitMQ",
            "NATS",
            "WebSockets",
        ],
    },
    {
        category: "Cloud & Infrastructure",
        items: [
            "Docker",
            "GitHub Actions",
            "AWS (EC2, SES)",
            "GCP",
            "Cloudflare R2",
            "DigitalOcean",
            "Nginx",
            "Linux",
            "Git",
        ],
    },
];

export const education: EducationEntry[] = [
    {
        degree: "BBA in Finance and Banking",
        institution: "Jashore University of Science and Technology",
        shortName: "JUST",
        period: "Jan 2020 – Dec 2024",
        location: "Jashore, Bangladesh",
        note: "Graduated September 2025 (program timeline extended due to COVID-19).",
    },
    {
        degree: "BBA in Accounting & Information Systems (1 Year)",
        institution: "Government Titumir College, Dhaka",
        shortName: "GTC",
        period: "Dec 2018 – Dec 2019",
        location: "Mohakhali, Dhaka",
        note: "Foundational undergraduate studies prior to majoring in Finance & Banking at JUST.",
    },
];

export const workshops: WorkshopEntry[] = [
    {
        title: "FinTech Workshop (MBA Program) — Workshop Facilitator",
        organization: "Department of Finance and Banking (FB), JUST",
        period: "2025",
        location: "Jashore, Bangladesh",
        summary:
            "Facilitated a 2-day FinTech workshop for 30+ MBA students covering financial technology concepts, digital ledger financial services, and technology-driven financial transformation.",
    },
];

export const certifications: CertificationEntry[] = [
    {
        title: "Data Analysis with Python",
        issuer: "Dept. of Computer Science & Engineering (CSE), JUST · EDGE Project, Bangladesh Computer Council (BCC), ICT Division",
        period: "Jun 2024 – May 2025",
        href: "https://training.edge.gov.bd/certificate-validation?certificate_no=EDGE-DSTS-115-6709-00009",
        note: "Practical training in Python programming, data processing, data analysis, and data visualization.",
    },
    {
        title: "Full Stack Web Development with Python, Django & React",
        issuer: "Ostad",
        href: "https://ostad.app/share/certificate/c29360-asif-faisal",
    },
    {
        title: "Google Cloud Fundamentals: Core Infrastructure",
        issuer: "Google Cloud Training (Coursera)",
    },
];

export const interests: InterestEntry[] = [
    {
        title: "Reading Books",
        description:
            "Enjoy reading reflective, self-development, and educational books.",
    },
    {
        title: "Programming & AI Systems",
        description:
            "Passionate about clean backend engineering, AI agent architectures, and designing practical, durable systems.",
    },
    {
        title: "Traveling & Exploring",
        description:
            "Love discovering new places and experiencing different cultures.",
    },
];

export const archiveEditions: ArchiveEdition[] = [
    {
        version: "v. I",
        title: "Nocturnal Monograph",
        year: "2026",
        current: true,
        summary:
            "An intimate literary and cosmic engineering monograph — italic cover typography, centered Table of Contents, deep-space starfield canvas with a live circling lunar cycle, eye-friendly moonlit sand & shadcn/ui dark stone typography, backend & AI agent essays, static RSS syndication, smart versioned Service Worker caching, and native print CSS.",
        details: [
            "Typeset in Metamorphous, EB Garamond (roman & italic), and JetBrains Mono.",
            "Static Next.js 16 export with zero runtime server dependencies and versioned offline caching.",
            "Lightweight multi-layer HTML5 Canvas galaxy with live lunar phases, eclipses, rotating 3D Planet Earth with oceans, clouds & ships, Earth-to-Moon orbital missions, and Dhumketu comet.",
            "A Living Atlas behind that Earth: press it to descend through the clouds to real mountains, rivers, and cities, mapped from open data.",
        ],
    },
];

export const colophonItems: ColophonEntry[] = [
    {
        label: "Typography",
        value: "Metamorphous (chapter headings), EB Garamond (italic cover & prose), JetBrains Mono (code)",
    },
    {
        label: "Engine",
        value: "Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4",
    },
    {
        label: "Hosting",
        value: "Static HTML export deployed via GitHub Actions to GitHub Pages (github.com/asifisme/asifisme)",
    },
    {
        label: "Audio",
        value: "Erik Satie — Gymnopédie No. 1 (CC0 1.0 Public Domain via Wikimedia Commons)",
    },
    {
        label: "Privacy",
        value: "Zero analytics scripts, zero tracking cookies, zero third-party ads",
    },
    {
        label: "Inspiration",
        value: "Classic printed book typography and Lynn Fisher's lynnandtonic.com (v. XIX)",
    },
];

export const milestones: MilestoneEntry[] = [
    {
        year: "2026",
        title: "Co-Founded CloudSnow (cloudsnow.ca) & AI Agents Practice",
        detail: "Launched and remotely manage a Canada-based software solutions company focused on AI agents, business automation, SaaS platforms, and e-commerce engineering.",
    },
    {
        year: "2026",
        title: "Shipped Production AI Agents, Startup School JUST & Modern LMS",
        detail: "Built typed tool-calling AI automation workflows alongside university community platforms, Labaid Diagnostic mobile APIs/CRM, and this nocturnal monograph.",
    },
    {
        year: "2026",
        title: "Delivered Zila Parishad Pabna Portal & Telecom Analytics Suite",
        detail: "Shipped bilingual public-sector property leasing (market.zppabna.gov.bd), TTR2 telecom fault workspace, and Rust live-chat services.",
    },
    {
        year: "2025",
        title: "Facilitated 2-Day MBA FinTech Workshop at JUST",
        detail: "Led sessions for 30+ MBA students at the Department of Finance & Banking on FinTech concepts and digital ledger financial services.",
    },
    {
        year: "2025",
        title: "Joined Exoveon Ltd. & Graduated BBA in Finance & Banking (JUST)",
        detail: "Engineered multi-tenant SaaS, healthcare APIs, LLM sentiment pipelines, and civic platforms while completing my BBA degree (Sep 2025) and EDGE CSE Python Data Analysis training.",
    },
    {
        year: "2024",
        title: "Engineered HR Double-Entry Accounting & Immutable Wallets at Miicon Solutions",
        detail: "Built a 1,000+ daily journal entry accounting core, hierarchical Chart of Accounts, automated internal bank reconciliation, and append-only customer wallet ledgers.",
    },
];
