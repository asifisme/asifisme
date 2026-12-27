/**
 * What Asif can be hired for. Every claim here comes from a project on the Work
 * page or from one of the notes, so keep them in step.
 */
export interface Service {
    slug: string;
    /** The short name used in lists and links. */
    name: string;
    /** The heading of its page. */
    heading: string;
    /** For search results. */
    seoTitle: string;
    description: string;
    /** One or two sentences for the lists. */
    short: string;
    intro: string;
    builds: readonly { label: string; value: string }[];
    approach: readonly string[];
    tools: readonly string[];
    questions: readonly { question: string; answer: string }[];
    /** Ids from `selectedWork`. */
    projects: readonly string[];
    /** Slugs of the notes about this kind of work. */
    notes: readonly string[];
}

export const SERVICES: readonly Service[] = [
    {
        slug: "ai-agent-development",
        name: "AI agents",
        heading: "AI Agent Development for Business",
        seoTitle: "AI Agent Developer for Business",
        description:
            "Hire Asif Faisal to build AI agents that answer customers, sort requests, and read documents, with clear limits and a person for the big decisions.",
        short: "Helpers that answer customers, sort requests, and read documents. A person approves the big decisions.",
        intro: "I build AI agents that take over the repeated work in a business. They have clear limits, they keep a record of every step, and when they are not sure, they ask a person.",
        builds: [
            {
                label: "Customer support",
                value: "An agent that answers support messages from your own data and passes the hard ones to your team.",
            },
            {
                label: "Request sorting",
                value: "New messages are read, sorted, and sent to the right place.",
            },
            {
                label: "Document reading",
                value: "The agent reads documents, so your team does not have to start from zero.",
            },
            {
                label: "Customer feedback",
                value: "Reviews in many languages are sorted by AI. Risky or unclear ones go to a person.",
            },
        ],
        approach: [
            "Reading is safe, changing is not. A refund or an email needs a check, and a fixed rule or a person to approve it.",
            "Every agent has a limit on steps, time, and cost. When it reaches one, the work goes to a person.",
            "Every action is logged, so you can see why the agent answered or stopped.",
        ],
        tools: [
            "Python",
            "FastAPI",
            "RAG",
            "MCP",
            "Tool Calling",
            "OpenAI",
            "Gemini",
            "Llama",
            "PostgreSQL",
        ],
        questions: [
            {
                question:
                    "Can the agent do something wrong, like send a refund?",
                answer: "Not by itself. The AI model only suggests the next step. Normal code decides if that step is allowed, and risky steps wait for a fixed rule or a person.",
            },
            {
                question: "Will my customers’ data stay private?",
                answer: "The agent searches only the data of the customer it is helping, not the data of anyone else.",
            },
            {
                question: "How do you know it keeps working well?",
                answer: "Prompts, tools, and models all have versions. I test each change on real tickets with private details removed.",
            },
        ],
        projects: ["production-ai-agents-orchestration"],
        notes: [
            "architecting-production-ai-agents-with-typed-tool-contracts",
            "hybrid-nlp-and-llm-inference-pipelines-at-scale",
        ],
    },
    {
        slug: "saas-development",
        name: "SaaS platforms",
        heading: "SaaS and Web App Development",
        seoTitle: "SaaS Developer: Django and Next.js",
        description:
            "Hire Asif Faisal to build SaaS platforms, web portals, and APIs with Django, Next.js, and PostgreSQL. Built for 20+ organizations so far.",
        short: "One system that serves many companies and keeps each one’s data private.",
        intro: "I build web platforms from the database to the screen. I have built SaaS platforms for 20+ organizations, a government portal, and the APIs behind a healthcare app.",
        builds: [
            {
                label: "SaaS platforms",
                value: "One system for many companies, each with its own private space.",
            },
            {
                label: "Web portals",
                value: "Bookings, payments, invoices, and notices online, in English and Bengali.",
            },
            {
                label: "APIs for mobile apps",
                value: "The part behind the app: accounts, bookings, payments, and receipts.",
            },
            {
                label: "Joining services",
                value: "One API gateway in front of many services, with one place for login checks and logs.",
            },
        ],
        approach: [
            "Each customer’s data is checked twice: once in the app and once in the database.",
            "Updates go out in small steps, so your users can keep working during a release.",
            "Old spreadsheets are cleaned and checked first, and only then moved into the new system.",
        ],
        tools: [
            "Django",
            "Django REST Framework",
            "FastAPI",
            "Next.js",
            "React",
            "TypeScript",
            "PostgreSQL",
            "Redis",
            "Docker",
            "AWS",
            "Google Cloud",
        ],
        questions: [
            {
                question: "Can you improve an app that I already have?",
                answer: "Yes. I do not rewrite an app that works. I move only the part that is slow. For one platform, I kept the main app in Django and moved only the live chat to Rust.",
            },
            {
                question: "Can one customer ever see another customer’s data?",
                answer: "The system is built to stop that. If the code does not know which customer it is working for, it stops with an error, and PostgreSQL refuses the rows as well.",
            },
            {
                question:
                    "Can you move our old spreadsheets into the new system?",
                answer: "Yes. I moved government market, land, and rent records from Bengali and English spreadsheets into a working system.",
            },
        ],
        projects: [
            "zila-parishad-pabna-leasing",
            "labaid-healthcare-apis-crm",
            "multi-tenant-academic-erp",
        ],
        notes: [
            "designing-multi-tenant-isolation-in-django",
            "zero-downtime-deployments-and-expand-contract-migrations",
            "building-a-resilient-api-gateway-for-microservices",
            "bilingual-civic-data-pipelines-and-audit-workflows",
        ],
    },
    {
        slug: "finance-software-development",
        name: "Finance systems",
        heading: "Accounting and Finance Software Development",
        seoTitle: "Accounting and Finance Software Developer",
        description:
            "Hire a developer with a Finance and Banking degree. Asif Faisal builds accounting systems, customer wallets, and payments where every number can be checked.",
        short: "Accounting, wallets, and payments where every number can be checked.",
        intro: "I studied Finance and Banking before I became a programmer, so I understand both the books and the code. I build money systems where every entry balances and nothing is ever deleted.",
        builds: [
            {
                label: "Accounting systems",
                value: "Double-entry books with your own account groups. One system I built handles 1,000+ entries a day.",
            },
            {
                label: "Customer wallets",
                value: "Balances with a full history of every change, checked every night.",
            },
            {
                label: "Bank matching",
                value: "Bank transactions and accounts matched automatically.",
            },
            {
                label: "Rent and invoices",
                value: "Bookings, unpaid rent, invoices, and receipts in one place.",
            },
        ],
        approach: [
            "The database refuses to save an entry that does not balance.",
            "A posted entry is never edited or deleted. A mistake is fixed with a new, opposite entry.",
            "Money is stored as whole numbers or exact decimals, so there are no rounding errors.",
        ],
        tools: ["Python", "Django", "PostgreSQL", "Redis"],
        questions: [
            {
                question: "Can a payment be counted twice?",
                answer: "Each payment has its own unique key. If the same request or bank message comes again, the system knows it and does not pay twice.",
            },
            {
                question: "How do I know that the numbers are right?",
                answer: "Every number can be traced to its entries. For wallets, a nightly job adds up the full history and sends an alert if even one paisa is different.",
            },
            {
                question:
                    "Can it follow the way my company groups its accounts?",
                answer: "Yes. Accounts can sit inside other accounts, for example Expenses, then Payroll, then Salaries, and reports can add up any level.",
            },
        ],
        projects: [
            "double-entry-accounting-wallet",
            "zila-parishad-pabna-leasing",
        ],
        notes: [
            "double-entry-bookkeeping-and-ledger-schema-design",
            "immutable-customer-wallets-concurrency-and-reconciliation",
        ],
    },
    {
        slug: "ecommerce-development",
        name: "Online stores",
        heading: "Online Store and Inventory Development",
        seoTitle: "E-commerce and Inventory Software Developer",
        description:
            "Hire Asif Faisal to build online stores and stock systems: products, orders, live chat, warranty claims, and correct stock across many warehouses.",
        short: "Stores, orders, and stock that stay correct, even on a busy day.",
        intro: "I build online stores and the stock systems behind them. NextVendors, one of my projects, runs many separate online stores on one platform.",
        builds: [
            {
                label: "Online stores",
                value: "Products, carts, orders, and warranty claims, for one store or for many.",
            },
            {
                label: "Stock systems",
                value: "Stock, sales, and billing across many warehouses, with 200+ product variants.",
            },
            {
                label: "Live chat",
                value: "Fast customer chat that stays quick, even with long conversations.",
            },
            {
                label: "Staff access",
                value: "Each person sees and changes only what their job needs.",
            },
        ],
        approach: [
            "Stock is checked and reserved in one step, so two people cannot buy the last item.",
            "Every stock change records who made it, where, and why.",
            "Login and sign-up forms are protected from bots without a CAPTCHA.",
        ],
        tools: ["Django", "Next.js", "FastAPI", "PostgreSQL", "Redis", "Rust"],
        questions: [
            {
                question:
                    "What stops the store from selling an item that is gone?",
                answer: "The database lowers the stock only if there is enough. The item is held for a short time and goes back if the customer does not pay.",
            },
            {
                question: "What happens when a staff member leaves?",
                answer: "When you remove their role, access is blocked on their very next request.",
            },
        ],
        projects: [
            "nextvendors-saas-commerce",
            "enterprise-operations-inventory-suites",
        ],
        notes: [
            "high-concurrency-inventory-and-rbac-architecture",
            "migrating-realtime-chat-from-python-to-rust",
            "distributed-rate-limiting-and-bot-defense",
        ],
    },
];

export const serviceHref = (slug: string): string => `/services/${slug}/`;

export const getService = (slug: string): Service | undefined =>
    SERVICES.find((service) => service.slug === slug);

/** The service that a note is about. */
export const getServiceForNote = (slug: string): Service | undefined =>
    SERVICES.find((service) => service.notes.includes(slug));
