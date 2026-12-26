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
    stack: string[];
    href?: string;
    hrefLabel?: string;
    essayHref?: string;
    /** Shown in full on the Work page, and listed on the resume. */
    featured?: boolean;
}

export interface ActiveProjectItem {
    id: string;
    title: string;
    context: string;
    summary: string;
}

export interface ExperimentItem {
    id: string;
    title: string;
    summary: string;
}

export interface SkillGroup {
    category: string;
    items: string[];
}

export interface EducationEntry {
    degree: string;
    institution: string;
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
}

export interface LabelledText {
    label: string;
    value: string;
}

export interface MilestoneEntry {
    year: string;
    title: string;
    detail: string;
}

export const resumeSummary =
    "Full-stack programmer and Co-Founder of CloudSnow, a software company based in Canada. I build AI agents, SaaS platforms, and finance systems, from the database to the screen. My degree in Finance and Banking helps me understand the business behind the code.";

/** Numbers that also appear, with their story, on the Work page. */
export const keyFacts: LabelledText[] = [
    { value: "20+", label: "organizations on platforms I built" },
    { value: "10+", label: "services joined in one API gateway" },
    { value: "30+", label: "MBA students in my FinTech workshop" },
];

export const services: LabelledText[] = [
    {
        label: "AI agents",
        value: "Helpers that answer customers, sort requests, and read documents. A person approves the big decisions.",
    },
    {
        label: "SaaS platforms",
        value: "One system that serves many companies and keeps each one’s data private.",
    },
    {
        label: "Finance systems",
        value: "Accounting, wallets, and payments where every number can be checked.",
    },
];

export const experiences: ExperienceEntry[] = [
    {
        id: "cloudsnow",
        role: "Co-Founder",
        company: "CloudSnow",
        companyUrl: "https://cloudsnow.ca",
        period: "Jun 2026 – Present",
        location: "Mississauga, Canada (remote from Bangladesh)",
        summary:
            "A software company that builds AI agents, SaaS platforms, and online stores.",
        highlights: [
            "Lead the technical side: system design, code, and delivery.",
            "Build AI agents that take over repeated business work.",
            "Manage clients, projects, and daily work across two countries.",
            "Work with Co-Founder and Managing Director Tareque Mohammed, a former IBM and Yahoo engineer.",
        ],
    },
    {
        id: "exoveon",
        role: "Full-Stack Programmer",
        company: "Exoveon Ltd.",
        period: "Jul 2025 – Present",
        location: "Dhaka, Bangladesh (hybrid)",
        summary:
            "Software for healthcare, government, and business clients.",
        highlights: [
            "Built the mobile app APIs and patient feedback system for Labaid Diagnostic.",
            "Built a government property portal in Bengali and English for Zila Parishad Pabna.",
            "Built SaaS platforms for 20+ organizations, and one API gateway for 10+ services.",
            "Set up automatic releases with no downtime on AWS and Google Cloud.",
        ],
    },
    {
        id: "miicon",
        role: "Junior Software Developer",
        company: "Miicon Solutions",
        period: "Jan 2024 – Oct 2024",
        location: "Jashore, Bangladesh",
        summary: "Accounting and wallet systems for business software.",
        highlights: [
            "Built an accounting system that handles 1,000+ journal entries a day.",
            "Built a customer wallet with a full history of every change.",
            "Made bank transactions and accounts match automatically.",
        ],
    },
];

export const selectedWork: SelectedWorkItem[] = [
    {
        id: "production-ai-agents-orchestration",
        title: "AI Agents for Business",
        period: "2025 – 2026",
        context: "CloudSnow",
        summary:
            "AI agents that answer support messages, sort requests, and read documents. When the agent is not sure, it asks a person. Every step is logged.",
        stack: ["Python", "FastAPI", "RAG", "MCP", "PostgreSQL"],
        href: "https://cloudsnow.ca",
        hrefLabel: "cloudsnow.ca",
        essayHref:
            "/thoughts/architecting-production-ai-agents-with-typed-tool-contracts/",
        featured: true,
    },
    {
        id: "nextvendors-saas-commerce",
        title: "NextVendors — Online Store Platform",
        period: "2025 – 2026",
        context: "E-commerce SaaS",
        summary:
            "One platform that runs many separate online stores. It covers products, carts, orders, warranty claims, and customer support.",
        stack: ["Django", "Next.js", "PostgreSQL", "Redis", "Rust"],
        essayHref: "/thoughts/migrating-realtime-chat-from-python-to-rust/",
        featured: true,
    },
    {
        id: "zila-parishad-pabna-leasing",
        title: "Zila Parishad Pabna — Government Property Portal",
        period: "2025 – 2026",
        context: "Exoveon Ltd. · Live",
        summary:
            "A public website in Bengali and English for renting markets, shops, land, and Dak Bungalow rooms. Bookings, unpaid rent, and invoices are now online.",
        stack: ["Django", "PostgreSQL", "MySQL"],
        href: "https://market.zppabna.gov.bd",
        hrefLabel: "market.zppabna.gov.bd",
        essayHref:
            "/thoughts/bilingual-civic-data-pipelines-and-audit-workflows/",
        featured: true,
    },
    {
        id: "labaid-healthcare-apis-crm",
        title: "Labaid Diagnostic — Healthcare App and Feedback System",
        period: "2025 – 2026",
        context: "Exoveon Ltd. · Healthcare",
        summary:
            "The APIs behind a patient app: find a doctor, book a visit, pay, and get a receipt. Patients can also scan a QR code to leave feedback, and staff follow each problem until it is solved.",
        stack: ["Django REST Framework", "PostgreSQL", "Mobile APIs"],
        essayHref:
            "/thoughts/building-a-resilient-api-gateway-for-microservices/",
        featured: true,
    },
    {
        id: "double-entry-accounting-wallet",
        title: "Accounting and Customer Wallet System",
        period: "2024",
        context: "Miicon Solutions · Finance",
        summary:
            "A double-entry accounting system that handles 1,000+ entries a day. Every payment balances, and no record is ever deleted.",
        stack: ["Python", "Django", "PostgreSQL"],
        essayHref:
            "/thoughts/double-entry-bookkeeping-and-ledger-schema-design/",
        featured: true,
    },
    {
        id: "multi-tenant-academic-erp",
        title: "School Management System",
        period: "2025 – 2026",
        context: "Education SaaS",
        summary:
            "Online admission, payments, class routines, and notices for many schools, each with its own private space.",
        stack: ["Django", "Next.js", "PostgreSQL"],
        essayHref: "/thoughts/designing-multi-tenant-isolation-in-django/",
    },
    {
        id: "telecom-fault-analytics-workspace",
        title: "Telecom Fault Reports",
        period: "2025 – 2026",
        context: "Telecom",
        summary:
            "A shared online sheet that shows network faults and how long each repair takes.",
        stack: ["Django REST Framework", "Next.js", "AG Grid"],
    },
    {
        id: "snowmail-cloudsnow-deliverability",
        title: "SnowMail — Email Campaigns",
        period: "2025 – 2026",
        context: "CloudSnow",
        summary:
            "Helps business emails reach the inbox, and shows how many people open them.",
        stack: ["Python", "AWS SES", "PostgreSQL"],
    },
    {
        id: "enterprise-operations-inventory-suites",
        title: "Stock, Car Sales, and Pharmacy Systems",
        period: "2024 – 2026",
        context: "Business operations",
        summary:
            "Stock, sales, and billing for several businesses, with 200+ product variants across many warehouses.",
        stack: ["Django", "FastAPI", "PostgreSQL"],
        essayHref: "/thoughts/high-concurrency-inventory-and-rbac-architecture/",
    },
];

export const activeProjects: ActiveProjectItem[] = [
    {
        id: "cloudsnow-ai-agents-automation",
        title: "Marina Management Platform",
        context: "CloudSnow",
        summary: "AI agents and daily operations software for marinas.",
    },
    {
        id: "startup-school-just",
        title: "Startup School JUST",
        context: "Dept. of Finance & Banking, JUST",
        summary: "An online community for the startup program at my university.",
    },
    {
        id: "modern-lms",
        title: "Learning Platform",
        context: "Education",
        summary: "A calm, simple place to find and build online courses.",
    },
    {
        id: "public-works-maintenance-pwd",
        title: "Public Building Records",
        context: "Exoveon Ltd.",
        summary: "Digital maintenance records for public buildings.",
    },
];

export const systemExperiments: ExperimentItem[] = [
    {
        id: "ai-agents-mcp-evals",
        title: "AI agent testing",
        summary: "Tools and tests that keep AI agents predictable.",
    },
    {
        id: "rust-go-services",
        title: "Rust and Go services",
        summary: "Moving busy Python services to faster languages.",
    },
    {
        id: "financial-market-pipelines",
        title: "Market data",
        summary: "Collecting and storing price history from Binance.",
    },
    {
        id: "bilingual-commerce-agency",
        title: "Bengali and English websites",
        summary: "Travel agency sites and the RoddurerShad online store.",
    },
];

export const skillGroups: SkillGroup[] = [
    {
        category: "AI",
        items: [
            "AI Agents",
            "RAG",
            "MCP",
            "Tool Calling",
            "OpenAI",
            "Gemini",
            "Llama",
        ],
    },
    {
        category: "Backend",
        items: [
            "Python",
            "Django",
            "Django REST Framework",
            "FastAPI",
            "Go",
            "Rust",
        ],
    },
    {
        category: "Frontend",
        items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Redux"],
    },
    {
        category: "Data",
        items: ["PostgreSQL", "MySQL", "Redis", "Celery", "RabbitMQ"],
    },
    {
        category: "Cloud",
        items: [
            "Docker",
            "AWS",
            "Google Cloud",
            "Cloudflare",
            "GitHub Actions",
            "Linux",
        ],
    },
];

export const education: EducationEntry[] = [
    {
        degree: "BBA in Finance and Banking",
        institution: "Jashore University of Science and Technology",
        period: "Jan 2020 – Dec 2024",
        location: "Jashore, Bangladesh",
        note: "Completed in September 2025, after COVID-19 delays.",
    },
    {
        degree: "BBA in Accounting (1 year)",
        institution: "Government Titumir College",
        period: "Dec 2018 – Dec 2019",
        location: "Dhaka, Bangladesh",
    },
];

export const workshops: WorkshopEntry[] = [
    {
        title: "FinTech Workshop for MBA Students",
        organization: "Dept. of Finance and Banking, JUST",
        period: "2025",
        location: "Jashore, Bangladesh",
        summary:
            "I led a two-day workshop at JUST for 30+ MBA students on how technology is changing finance.",
    },
];

export const certifications: CertificationEntry[] = [
    {
        title: "Data Analysis with Python",
        issuer: "EDGE Project, Bangladesh Computer Council, and JUST",
        period: "Jun 2024 – May 2025",
        href: "https://training.edge.gov.bd/certificate-validation?certificate_no=EDGE-DSTS-115-6709-00009",
    },
    {
        title: "Full Stack Web Development with Python, Django & React",
        issuer: "Ostad",
        href: "https://ostad.app/share/certificate/c29360-asif-faisal",
    },
    {
        title: "Google Cloud Fundamentals: Core Infrastructure",
        issuer: "Google Cloud, on Coursera",
    },
];

export const milestones: MilestoneEntry[] = [
    {
        year: "2026",
        title: "Co-founded CloudSnow",
        detail: "A software company based in Canada. I work on it from Bangladesh.",
    },
    {
        year: "2025",
        title: "Completed my BBA in Finance and Banking",
        detail: "Finished at JUST in September, while working as a programmer.",
    },
    {
        year: "2025",
        title: "Joined Exoveon Ltd.",
        detail: "Began building healthcare, government, and SaaS software.",
    },
    {
        year: "2025",
        title: "Taught 30+ MBA students",
        detail: "Led a two-day FinTech workshop at my own university.",
    },
    {
        year: "2024",
        title: "Joined Miicon Solutions",
        detail: "Built accounting and wallet systems as a junior developer.",
    },
    {
        year: "2020",
        title: "Started at JUST",
        detail: "Chose Finance and Banking.",
    },
];

export const colophonItems: LabelledText[] = [
    {
        label: "The sky",
        value: "A live night sky with real pictures of the Earth and the Moon from NASA. Press either one to explore its map, or press Mission to choose a flight and follow it.",
    },
    {
        label: "Built with",
        value: "Next.js, React, TypeScript, Tailwind CSS, and MapLibre",
    },
    {
        label: "Fonts",
        value: "Metamorphous, EB Garamond, and JetBrains Mono",
    },
    {
        label: "Music",
        value: "Erik Satie, Gymnopédie No. 1 (public domain)",
    },
    {
        label: "Privacy",
        value: "No ads, no tracking, no cookies",
    },
    {
        label: "Inspired by",
        value: "Classic printed books and lynnandtonic.com",
    },
];
