export type EssayBlock =
    | {
          type: "paragraph";
          text: string;
      }
    | {
          type: "heading";
          text: string;
      }
    | {
          type: "subheading";
          text: string;
      }
    | {
          type: "code";
          language: string;
          filename?: string;
          content: string;
          caption?: string;
      }
    | {
          type: "quote";
          text: string;
          attribution?: string;
      }
    | {
          type: "list";
          ordered?: boolean;
          items: string[];
      };

export interface Essay {
    slug: string;
    title: string;
    /** Says the topic in the words people search for. */
    seoTitle?: string;
    date: string; // ISO YYYY-MM-DD
    year: number;
    summary: string;
    readingTime: string;
    blocks: EssayBlock[];
}

export interface EssayYearGroup {
    year: number;
    essays: Essay[];
}

export const ESSAYS: Essay[] = [
    {
        slug: "architecting-production-ai-agents-with-typed-tool-contracts",
        title: "How I Build AI Agents That Are Safe to Use",
        date: "2026-12-24",
        year: 2026,
        summary:
            "A good demo is easy. A safe product is harder. Here is how I use limits, typed tools, and human approval to make AI agents reliable.",
        readingTime: "4 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Many AI agents look great in a five-minute demo, then fail in the first week of real use. Without limits, an agent can repeat the same step, waste money, or send a refund because it misread a message.",
            },
            {
                type: "paragraph",
                text: "To me, an AI agent is not magic. The model suggests the next step, and normal backend code decides if that step is allowed. The safety comes from the limits around the model.",
            },
            {
                type: "heading",
                text: "Four clear layers",
            },
            {
                type: "paragraph",
                text: "I split the system into four parts: load only this customer’s data, run a fixed number of steps, separate safe tools from risky ones, and save a log of everything.",
            },
            {
                type: "code",
                language: "architecture",
                filename: "production-agent-loop",
                caption: "The model suggests. The code around it decides.",
                content: `Inbound Event / Customer Ticket (tenant_id, trace_id)
      │
      ▼
┌─────────────────────────────────────────────────────────────┐
│  1. Context & RAG Loader (Strict Tenant-Scoped Queries)     │
│     Order history · Policy chunks · Prior conversation      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Bounded Agent State Machine  (max_steps=6 · max_tokens) │
│     Model proposes next typed tool call or final response   │
└──────────────┬───────────────────────────────┬──────────────┘
               │ mode="read"                   │ mode="mutate"
               ▼                               ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│  3a. Safe Read Tool Registry │ │ 3b. Policy & Approval Gate │
│  Zod/Pydantic schema verify  │ │ Confidence >= 0.88 + rules │
│  Timeout + read-only DB role │ │ Else -> Human Review Queue │
└──────────────┬───────────────┘ └─────────────┬──────────────┘
               └──────────────┬────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  4. Structured Output + Immutable Agent Audit Log           │
│     (model_id, prompt_ver, tools_called, latency, cost)     │
└─────────────────────────────────────────────────────────────┘`,
            },
            {
                type: "heading",
                text: "Reading is safe. Changing is not.",
            },
            {
                type: "paragraph",
                text: "The most useful rule is to sort every tool by how much harm it can do. Reading an order status is safe, so it can run by itself. A refund or an email changes something real, so it needs a data check, a key that stops it running twice, and a fixed rule or a person to approve it.",
            },
            {
                type: "code",
                language: "typescript",
                filename: "agent-tool-registry.ts",
                caption:
                    "Each tool says if it reads or changes data, and if a person must approve it.",
                content: `type ToolMode = "read" | "mutate";

interface ToolContract<TArgs, TResult> {
    name: string;
    mode: ToolMode;
    requiresHumanApproval: boolean;
    validate: (raw: unknown) => TArgs;
    execute: (args: TArgs, ctx: AgentContext) => Promise<TResult>;
}

interface AgentContext {
    tenantId: string;
    traceId: string;
    stepCount: number;
    maxSteps: number;
    confidence: number;
}

const MIN_MUTATE_CONFIDENCE = 0.88;

export async function dispatchAgentTool<TArgs, TResult>(
    tool: ToolContract<TArgs, TResult>,
    rawArgs: unknown,
    ctx: AgentContext,
): Promise<{ status: "executed" | "queued_for_human"; data?: TResult }> {
    if (ctx.stepCount >= ctx.maxSteps) {
        return { status: "queued_for_human" };
    }

    // Strict runtime schema validation before any database or API call
    const parsedArgs = tool.validate(rawArgs);

    if (
        tool.mode === "mutate" &&
        (tool.requiresHumanApproval || ctx.confidence < MIN_MUTATE_CONFIDENCE)
    ) {
        await enqueueHumanApproval(ctx.tenantId, ctx.traceId, tool.name, parsedArgs);
        return { status: "queued_for_human" };
    }

    const result = await tool.execute(parsedArgs, ctx);
    await writeAgentAuditLog(ctx, tool.name, tool.mode, "executed");
    return { status: "executed", data: result };
}`,
            },
            {
                type: "heading",
                text: "Rules I follow",
            },
            {
                type: "list",
                items: [
                    "Limit steps, time, and tokens. When a limit is reached, pass the work to a person.",
                    "Search only the current customer’s data, so nothing leaks to another customer.",
                    "Give prompts, tools, and models a version. Test each change on real, anonymized tickets.",
                    "Log every tool call, so anyone can see why the agent answered or stopped.",
                ],
            },
            {
                type: "quote",
                text: "A good AI agent should feel boring to run: clear tools, clear limits, and a person for the big decisions.",
            },
        ],
    },
    {
        slug: "distributed-rate-limiting-and-bot-defense",
        title: "Stopping Bots Without Annoying Real Users",
        seoTitle: "Redis Rate Limiting and Bot Protection Without CAPTCHA",
        date: "2026-12-23",
        year: 2026,
        summary:
            "How to protect login and sign-up forms with Redis rate limits and signed tokens, without a CAPTCHA.",
        readingTime: "4 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Login, sign-up, and contact forms are open to everyone, so bots attack them first. A CAPTCHA can help, but it slows the page and annoys real people. I prefer a few small checks on the server.",
            },
            {
                type: "heading",
                text: "Three small checks",
            },
            {
                type: "paragraph",
                text: "Every request passes three cheap checks before it reaches the main database. Bad requests stop early, so the database stays free during an attack.",
            },
            {
                type: "code",
                language: "architecture",
                filename: "abuse-defense-pipeline",
                caption: "Three checks protect login and the database.",
                content: `Client Request
      │
      ▼
┌──────────────────────────────────────────────────────────┐
│  1. Edge Sliding-Window Limiter  (Redis Lua · Atomic)    │
│     Keyed by IP subnet (/24) + normalized account hash   │
└──────────────────────────┬───────────────────────────────┘
                           │ allowed
                           ▼
┌──────────────────────────────────────────────────────────┐
│  2. Stateless HMAC Challenge & Dwell-Time Verification   │
│     Timing-safe sig · single-use nonce · >= 1.2s dwell   │
└──────────────────────────┬───────────────────────────────┘
                           │ verified
                           ▼
┌──────────────────────────────────────────────────────────┐
│  3. Application Auth / Form Handler  (PostgreSQL Write)  │
└──────────────────────────────────────────────────────────┘`,
            },
            {
                type: "heading",
                text: "Count requests in one step",
            },
            {
                type: "paragraph",
                text: "A common mistake is to count a request and set its expiry in two separate Redis commands. Two requests can then pass at the same moment, or a key can stay forever. One small Lua script does both together, so this cannot happen.",
            },
            {
                type: "code",
                language: "lua",
                filename: "sliding_window.lua",
                caption:
                    "A sliding-window limit that runs as one step inside Redis.",
                content: `-- KEYS[1] = limiter key (e.g. "rl:auth:203.0.113.0/24")
-- ARGV[1] = current epoch ms
-- ARGV[2] = window size ms (e.g. 60000)
-- ARGV[3] = max allowed requests in window
-- ARGV[4] = unique request id (UUID)

local key        = KEYS[1]
local now_ms     = tonumber(ARGV[1])
local window_ms  = tonumber(ARGV[2])
local max_reqs   = tonumber(ARGV[3])
local req_id     = ARGV[4]
local window_min = now_ms - window_ms

-- Prune expired timestamps outside the rolling window
redis.call("ZREMRANGEBYSCORE", key, 0, window_min)

local current = redis.call("ZCARD", key)
if current >= max_reqs then
    local oldest = redis.call("ZRANGE", key, 0, 0, "WITHSCORES")
    local retry_ms = math.max(0, window_ms - (now_ms - tonumber(oldest[2])))
    return { 0, current, retry_ms }
end

redis.call("ZADD", key, now_ms, req_id)
redis.call("PEXPIRE", key, window_ms + 1000)
return { 1, current + 1, 0 }`,
            },
            {
                type: "heading",
                text: "Signed form tokens",
            },
            {
                type: "paragraph",
                text: "Rate limits slow bots down. Signed tokens stop scripts that skip the form. The server signs a time and a random value when the form opens. On submit, it checks the signature, that at least 1.2 seconds passed, and that the token is under 15 minutes old. No database is needed.",
            },
            {
                type: "code",
                language: "typescript",
                filename: "challenge_verifier.ts",
                caption:
                    "Checks the signature, the time spent on the form, and the token age.",
                content: `import crypto from "node:crypto";

const MIN_DWELL_MS = 1200;
const MAX_TOKEN_AGE_MS = 15 * 60 * 1000;

export interface VerifyResult {
  ok: boolean;
  reason?: "malformed" | "invalid_signature" | "too_fast" | "expired";
}

export function verifyChallengeToken(
  token: string,
  secret: string,
  now = Date.now(),
): VerifyResult {
  const [issuedRaw, nonce, sig] = token.split(".");
  if (!issuedRaw || !nonce || !sig) {
    return { ok: false, reason: "malformed" };
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(\`\${issuedRaw}.\${nonce}\`)
    .digest("base64url");

  const validSig =
    sig.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));

  if (!validSig) return { ok: false, reason: "invalid_signature" };

  const elapsed = now - Number(issuedRaw);
  if (elapsed < MIN_DWELL_MS) return { ok: false, reason: "too_fast" };
  if (elapsed > MAX_TOKEN_AGE_MS) return { ok: false, reason: "expired" };

  return { ok: true };
}`,
            },
            {
                type: "heading",
                text: "What if Redis is down?",
            },
            {
                type: "list",
                items: [
                    "Use a small in-memory limit for a while. Do not block every login.",
                    "Tell the user how long to wait with a Retry-After header.",
                    "Count by network and account together, so students or staff who share one network are not locked out.",
                ],
            },
            {
                type: "quote",
                text: "Good protection is quiet. Real users never notice it.",
            },
        ],
    },
    {
        slug: "migrating-realtime-chat-from-python-to-rust",
        title: "Moving Live Chat from Python to Rust",
        seoTitle: "Moving Live Chat from Django to Rust",
        date: "2026-10-18",
        year: 2026,
        summary:
            "Why I kept the main app in Django and moved only the live chat to a small Rust service.",
        readingTime: "4 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Django is great for shops: products, orders, warranty claims, and admin pages are fast to build. Live chat is different. It keeps thousands of connections open, and most of them are quiet.",
            },
            {
                type: "paragraph",
                text: "In Python, those open connections use a lot of memory and can slow down other requests. We did not rewrite the whole app. We moved only the chat to a small Rust service.",
            },
            {
                type: "heading",
                text: "One clear line between the two",
            },
            {
                type: "code",
                language: "architecture",
                filename: "polyglot-chat-topology",
                caption:
                    "Rust runs the chat. Django still owns users and orders.",
                content: `                  ┌──────────────────────────────┐
                  │        Nginx / Edge          │
                  └──────┬────────────────┬──────┘
         /api/v1/*       │                │  /ws/chat/* & /chat/v1/*
                         ▼                ▼
         ┌──────────────────────┐  ┌──────────────────────────┐
         │  Django Core (DRF)   │  │  Rust Chat (Axum+Tokio)  │
         │  Auth · Orders · CTA │  │  JWT Verify · WS Fan-out │
         └──────────┬───────────┘  └──────┬────────────┬──────┘
                    │                     │            │
                    ▼                     ▼            ▼
         ┌──────────────────────────────────┐  ┌──────────────┐
         │  PostgreSQL (Shared Chat Schema) │  │ Redis PubSub │
         └──────────────────────────────────┘  └──────────────┘`,
            },
            {
                type: "paragraph",
                text: "Django creates a short-lived login token. Rust checks that token by itself, saves the message in PostgreSQL, and sends it to the room through Redis. The two services share very little, so both stay easy to maintain.",
            },
            {
                type: "heading",
                text: "Loading old messages fast",
            },
            {
                type: "paragraph",
                text: "Loading messages by page number gets slower as a chat grows, and it can skip or repeat messages. Instead, I ask for “the messages before this one.” With the right index, it stays fast in long chats too.",
            },
            {
                type: "code",
                language: "rust",
                filename: "chat_handler.rs",
                caption:
                    "Loads chat history with a cursor. SQLx checks the query when the code compiles.",
                content: `use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};
use serde::{Deserialize, Serialize};
use sqlx::PgPool;

#[derive(Deserialize)]
pub struct CursorQuery {
    pub before_id: Option<i64>,
    pub limit: Option<i64>,
}

#[derive(Serialize)]
pub struct ChatMessage {
    pub id: i64,
    pub sender_id: i64,
    pub body: String,
    pub created_at: String,
}

pub async fn list_room_messages(
    State(pool): State<PgPool>,
    Path((tenant_id, room_id)): Path<(i64, i64)>,
    Query(params): Query<CursorQuery>,
) -> Result<Json<Vec<ChatMessage>>, StatusCode> {
    let limit = params.limit.unwrap_or(30).clamp(1, 100);

    let messages = sqlx::query_as!(
        ChatMessage,
        r#"
        SELECT id, sender_id, body, created_at::text AS "created_at!"
        FROM chat_messages
        WHERE tenant_id = $1
          AND room_id = $2
          AND ($3::bigint IS NULL OR id < $3)
        ORDER BY id DESC
        LIMIT $4
        "#,
        tenant_id,
        room_id,
        params.before_id,
        limit,
    )
    .fetch_all(&pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(messages))
}`,
            },
            {
                type: "heading",
                text: "What we gain",
            },
            {
                type: "list",
                items: [
                    "Less memory: thousands of open connections fit in tens of megabytes.",
                    "Safe limits: one slow user cannot fill the server’s memory.",
                    "Clear ownership: orders, users, and alerts stay in Django, where changes are quick.",
                ],
            },
            {
                type: "quote",
                text: "Do not rewrite an app that works. Move only the part that is slow.",
            },
        ],
    },
    {
        slug: "designing-multi-tenant-isolation-in-django",
        title: "Keeping Each Customer’s Data Separate in SaaS",
        seoTitle: "Multi-Tenant SaaS in Django and PostgreSQL",
        date: "2026-08-14",
        year: 2026,
        summary:
            "Three ways to separate customer data in one SaaS app, and why I check it in both Django and PostgreSQL.",
        readingTime: "3 min read",
        blocks: [
            {
                type: "paragraph",
                text: "In a SaaS app, many companies share one system. The simple way is to filter every query by company. But with more than twenty companies, background jobs, and exports, one forgotten filter can show private data to the wrong customer.",
            },
            {
                type: "heading",
                text: "Three ways to do it",
            },
            {
                type: "list",
                items: [
                    "One database for each customer: very safe, but costs more and takes more work.",
                    "One schema for each customer: well separated, but updates get slow with many customers.",
                    "Shared tables with strict rules: one database and one update, checked by both Django and PostgreSQL. This is the one I choose.",
                ],
            },
            {
                type: "code",
                language: "architecture",
                filename: "tenant-isolation-flow",
                caption:
                    "The customer ID is checked at every step, from request to database.",
                content: `HTTP / Subdomain / JWT
         │
         ▼
┌────────────────────────────────────────────────────────┐
│  Tenant Middleware                                     │
│  1. Resolve & verify organization -> set ContextVar    │
│  2. Execute SET LOCAL app.current_tenant = '<uuid>'    │
└──────────────────────────┬─────────────────────────────┘
                           │
         ┌─────────────────┴─────────────────┐
         ▼                                   ▼
┌────────────────────────┐      ┌────────────────────────┐
│  Django TenantManager  │      │  PostgreSQL RLS Policy │
│  Fail-closed on unset  │ ───▶ │  Enforces tenant_id on │
│  ContextVar in Python  │      │  all ORM & raw SQL     │
└────────────────────────┘      └────────────────────────┘`,
            },
            {
                type: "heading",
                text: "No customer, no data",
            },
            {
                type: "paragraph",
                text: "The most important rule: if the code does not know which customer it is working for, it must stop with an error. It must never return everyone’s data.",
            },
            {
                type: "code",
                language: "python",
                filename: "tenant_manager.py",
                caption:
                    "A Django base model that stops when no customer is set.",
                content: `from contextvars import ContextVar
from django.db import models

_current_tenant_id: ContextVar[str | None] = ContextVar(
    "current_tenant_id", default=None
)

class TenantIsolationError(RuntimeError):
    """Raised when a scoped query executes without an active tenant."""

class TenantManager(models.Manager):
    def get_queryset(self):
        tenant_id = _current_tenant_id.get()
        if tenant_id is None:
            raise TenantIsolationError(
                "Missing active tenant context for scoped ORM query."
            )
        return super().get_queryset().filter(tenant_id=tenant_id)

class TenantScopedModel(models.Model):
    tenant = models.ForeignKey(
        "tenants.Organization",
        on_delete=models.PROTECT,
        db_index=True,
    )

    objects = TenantManager()
    unscoped = models.Manager()  # Audited escape hatch for platform ops

    class Meta:
        abstract = True`,
            },
            {
                type: "heading",
                text: "The database checks too",
            },
            {
                type: "paragraph",
                text: "Django protects normal queries, but raw SQL can get past it. PostgreSQL Row-Level Security closes that gap. One warning: use SET LOCAL, not SET. Otherwise the next request on a shared connection may see the last customer’s data.",
            },
            {
                type: "code",
                language: "sql",
                filename: "tenant_rls.sql",
                caption:
                    "PostgreSQL refuses rows from other customers, even in raw SQL.",
                content: `ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_invoices ON invoices
    USING (
        tenant_id = NULLIF(CURRENT_SETTING('app.current_tenant', true), '')::UUID
    )
    WITH CHECK (
        tenant_id = NULLIF(CURRENT_SETTING('app.current_tenant', true), '')::UUID
    );`,
            },
            {
                type: "quote",
                text: "Do not only promise that data is separate. Make the database enforce it.",
            },
            {
                type: "paragraph",
                text: "Also put the customer ID in every cache key and file path, and always test with at least two customers.",
            },
        ],
    },
    {
        slug: "bilingual-civic-data-pipelines-and-audit-workflows",
        title: "Turning Government Spreadsheets into Clean Data",
        seoTitle: "Importing Bengali and English Spreadsheets Safely",
        date: "2026-05-19",
        year: 2026,
        summary:
            "What I learned moving market, land, and rent records from Bengali and English spreadsheets into a working system.",
        readingTime: "3 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Government records often live in old spreadsheets. They mix Bengali and English, use different date styles, and have missing payments. Before building new screens, you need a safe way to bring this data in.",
            },
            {
                type: "heading",
                text: "Clean, check, then save",
            },
            {
                type: "paragraph",
                text: "Never import a spreadsheet straight into the live system. First clean the text and numbers. Then check each row and list the errors. Last, save everything together, using a fixed ID such as market, floor, and shop number. If you run it again, nothing is doubled.",
            },
            {
                type: "code",
                language: "python",
                filename: "etl_normalizer.py",
                caption: "Each row is cleaned and checked before it is saved.",
                content: `from dataclasses import dataclass
from decimal import Decimal, InvalidOperation

BENGALI_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")

@dataclass(frozen=True)
class NormalizedShopRow:
    market_code: str
    floor_no: int
    shop_no: str
    arrears_bdt: Decimal

def normalize_decimal(raw: str | int | float | None) -> Decimal:
    if raw is None:
        return Decimal("0.00")
    cleaned = (
        str(raw)
        .translate(BENGALI_DIGITS)
        .replace(",", "")
        .replace("৳", "")
        .strip()
    )
    if not cleaned:
        return Decimal("0.00")
    try:
        return Decimal(cleaned).quantize(Decimal("0.01"))
    except InvalidOperation as exc:
        raise ValueError(f"Unparseable currency value: {raw!r}") from exc`,
            },
            {
                type: "heading",
                text: "Fast search in two languages",
            },
            {
                type: "paragraph",
                text: "Staff search by place, floor, unpaid rent, and part of a name in Bengali or English. The right database indexes keep these searches fast, even on large tables.",
            },
            {
                type: "code",
                language: "sql",
                filename: "civic_indexes.sql",
                caption:
                    "Indexes for common filters and for part-of-name search.",
                content: `CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Fast staff filtering across market -> floor -> active lease state
CREATE INDEX CONCURRENTLY idx_leases_market_floor_status
    ON shop_leases (market_id, floor_id, lease_status)
    WHERE archived_at IS NULL;

-- Sub-10ms partial text search across Bengali & English tenant names
CREATE INDEX CONCURRENTLY idx_tenants_name_trgm
    ON tenants USING GIN (full_name gin_trgm_ops);`,
            },
            {
                type: "heading",
                text: "Records people can trust",
            },
            {
                type: "list",
                items: [
                    "Give every lease and booking clear steps: draft, approved, paid, active, expired.",
                    "Save each receipt as it was on the payment day. Later price changes must not change it.",
                    "Check translation files automatically before each release.",
                ],
            },
            {
                type: "quote",
                text: "People trust a system when every record can be checked and no receipt ever changes.",
            },
        ],
    },
    {
        slug: "zero-downtime-deployments-and-expand-contract-migrations",
        title: "Releasing Updates Without Downtime",
        seoTitle: "Zero-Downtime Releases and PostgreSQL Migrations",
        date: "2025-11-14",
        year: 2025,
        summary:
            "How to update a live app and its database without stopping users: small steps, health checks, and a clean shutdown.",
        readingTime: "3 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Many outages during a release are not caused by bad code. They happen in the short time when the old and new versions use the same database. One blocked table can freeze the whole app.",
            },
            {
                type: "heading",
                text: "Switch slowly",
            },
            {
                type: "code",
                language: "architecture",
                filename: "rolling-cutover",
                caption:
                    "New containers get traffic only when ready. Old ones finish their work first.",
                content: `GitHub Actions (Build SHA Image -> Run Tests -> Push Registry)
                         │
                         ▼
       ┌───────────────────────────────────────────┐
       │ 1. Run Backward-Compatible Expand DDL     │
       └─────────────────────┬─────────────────────┘
                             ▼
       ┌───────────────────────────────────────────┐
       │ 2. Start New Container (:sha) on Slot B   │
       │    Poll /healthz/ready (3x HTTP 200 OK)   │
       └─────────────────────┬─────────────────────┘
                             ▼
       ┌───────────────────────────────────────────┐
       │ 3. Reload Nginx Upstream -> Slot B        │
       │    Send SIGTERM to Slot A (Drain 30s)     │
       └───────────────────────────────────────────┘`,
            },
            {
                type: "heading",
                text: "Change the database in small steps",
            },
            {
                type: "paragraph",
                text: "In PostgreSQL, even a quick table change may have to wait for a slow query. While it waits, every new request waits too, and the app freezes. So set a short time limit, build indexes with CONCURRENTLY, and delete old columns only in a later release.",
            },
            {
                type: "code",
                language: "sql",
                filename: "expand_contract.sql",
                caption:
                    "Step one: add the new column with a short lock limit.",
                content: `-- Fail fast instead of queuing behind long-running queries
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '30s';

-- Phase 1 (Expand): add nullable column without rewriting existing rows
ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS external_reference VARCHAR(64);

-- Build index outside a transaction block to avoid write locks
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_external_ref
    ON orders (external_reference)
    WHERE external_reference IS NOT NULL;`,
            },
            {
                type: "heading",
                text: "One build, easy to undo",
            },
            {
                type: "code",
                language: "yaml",
                filename: "release.yml",
                caption:
                    "The same tested Docker image goes to staging, then to production.",
                content: `jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build and push immutable SHA container
        run: |
          IMAGE="ghcr.io/org/platform-api:\${{ github.sha }}"
          docker build --pull -t "$IMAGE" .
          docker push "$IMAGE"
      - name: Apply expand migrations and rolling cutover
        run: |
          ./scripts/migrate-safe.sh "$IMAGE"
          ./scripts/cutover-with-readiness.sh "$IMAGE"`,
            },
            {
                type: "list",
                ordered: true,
                items: [
                    "Expand: add the new column and keep the old one working.",
                    "Copy: write to both columns, and move old data in groups of 1,000 rows.",
                    "Contract: remove the old column only when no old version is running.",
                ],
            },
            {
                type: "quote",
                text: "You do not need complex tools for this. You need small steps and a clean shutdown.",
            },
        ],
    },
    {
        slug: "building-a-resilient-api-gateway-for-microservices",
        title: "One Safe Door for Many Services",
        seoTitle: "API Gateway for Microservices: What I Learned",
        date: "2025-08-26",
        year: 2025,
        summary:
            "What I learned connecting 10+ services through one API gateway: time limits, circuit breakers, and clear logs.",
        readingTime: "4 min read",
        blocks: [
            {
                type: "paragraph",
                text: "When a platform uses ten or more services, connecting each one separately gets messy. An API gateway gives them one door. It works well as long as it stays simple.",
            },
            {
                type: "heading",
                text: "What the gateway does",
            },
            {
                type: "code",
                language: "architecture",
                filename: "gateway-topology",
                caption:
                    "One place for login checks, time limits, and request tracking.",
                content: `Web / Mobile / Partner Clients
              │
              ▼
┌──────────────────────────────────────────────────────────┐
│  API Gateway Edge (FastAPI / Async HTTP Pool)            │
│  · JWT / API-Key Auth      · X-Correlation-ID Injection  │
│  · Per-Tenant Rate Limits  · Circuit Breaker & Timeouts  │
└──────┬──────────────────────┬────────────────────┬───────┘
       │                      │                    │
       ▼                      ▼                    ▼
┌──────────────┐      ┌──────────────┐     ┌──────────────┐
│ Billing Svc  │      │ Healthcare   │     │ External     │
│ (Internal)   │      │ Booking API  │     │ Vendor APIs  │
└──────────────┘      └──────────────┘     └──────────────┘`,
            },
            {
                type: "heading",
                text: "Slow is worse than broken",
            },
            {
                type: "paragraph",
                text: "A service that fails fast is easy to handle. A service that hangs for 60 seconds can block everything else. So every service gets a time limit and a circuit breaker: after too many errors, the gateway stops calling it for a while and answers right away.",
            },
            {
                type: "code",
                language: "python",
                filename: "gateway_proxy.py",
                caption:
                    "Sends requests on with time limits, safe retries, and a trace ID.",
                content: `import time
import httpx
from fastapi import HTTPException, Request

UPSTREAM_TIMEOUT = httpx.Timeout(connect=1.5, read=5.0, write=4.0, pool=1.5)
IDEMPOTENT_METHODS = {"GET", "HEAD", "OPTIONS", "PUT"}

class CircuitBreaker:
    def __init__(self, failure_threshold: int = 5, cooldown_sec: float = 30.0):
        self.failure_threshold = failure_threshold
        self.cooldown_sec = cooldown_sec
        self.failures = 0
        self.opened_at: float | None = None

    def allow_request(self) -> bool:
        if self.opened_at is None:
            return True
        if time.monotonic() - self.opened_at >= self.cooldown_sec:
            return True  # Half-open probe
        return False

    def record_success(self) -> None:
        self.failures = 0
        self.opened_at = None

    def record_failure(self) -> None:
        self.failures += 1
        if self.failures >= self.failure_threshold:
            self.opened_at = time.monotonic()

async def forward_upstream(
    client: httpx.AsyncClient,
    breaker: CircuitBreaker,
    url: str,
    request: Request,
    trace_id: str,
) -> httpx.Response:
    if not breaker.allow_request():
        raise HTTPException(
            status_code=503,
            detail={"code": "CIRCUIT_OPEN", "trace_id": trace_id},
        )

    headers = {
        "X-Correlation-ID": trace_id,
        "X-Tenant-ID": request.state.tenant_id,
        "Accept": "application/json",
    }

    try:
        response = await client.request(
            method=request.method,
            url=url,
            headers=headers,
            content=await request.body(),
            timeout=UPSTREAM_TIMEOUT,
        )
        if response.status_code >= 500:
            breaker.record_failure()
        else:
            breaker.record_success()
        return response
    except httpx.TimeoutException as exc:
        breaker.record_failure()
        raise HTTPException(
            status_code=504,
            detail={"code": "UPSTREAM_TIMEOUT", "trace_id": trace_id},
        ) from exc`,
            },
            {
                type: "heading",
                text: "Rules I follow",
            },
            {
                type: "list",
                items: [
                    "Keep business rules out of the gateway. Prices and reports belong in their own services.",
                    "Retry only when it is safe to repeat a request, and wait a little longer each time.",
                    "Write one clear log line per request, so problems are quick to find.",
                ],
            },
        ],
    },
    {
        slug: "hybrid-nlp-and-llm-inference-pipelines-at-scale",
        title: "Reading Customer Feedback with AI, at Low Cost",
        seoTitle: "Sorting Customer Reviews with AI at Low Cost",
        date: "2025-04-12",
        year: 2025,
        summary:
            "How to sort customer reviews in many languages with AI, while keeping it cheap, fast, and safe.",
        readingTime: "2 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Do not make a user wait while an AI model thinks. The model can be slow, reach its limit, or fail. I treat it like any outside service that may break.",
            },
            {
                type: "heading",
                text: "Save first, think later",
            },
            {
                type: "paragraph",
                text: "Each review is saved at once, and the AI work runs in the background. Before the model sees it, simple code cleans the text, finds the language, removes private details, and skips copies. This raised accuracy by 12% across languages and cut the cost.",
            },
            {
                type: "code",
                language: "python",
                filename: "triage_router.py",
                caption:
                    "Sure answers go through. Risky or unclear ones go to a person.",
                content: `from dataclasses import dataclass
from typing import Literal

HIGH_RISK_TOPICS = frozenset({"billing_error", "data_loss", "security", "compliance"})
AUTO_TRIAGE_MIN_CONFIDENCE = 0.84

RouteDecision = Literal[
    "escalate_priority_human",
    "queue_standard_review",
    "auto_resolve_tagged",
]

@dataclass(frozen=True)
class InferencePayload:
    category: str
    sentiment: Literal["positive", "neutral", "negative"]
    confidence: float
    language: str
    summary: str

def decide_triage_route(result: InferencePayload) -> RouteDecision:
    # Never auto-close safety, billing, or security incidents regardless of confidence
    if result.category in HIGH_RISK_TOPICS:
        return "escalate_priority_human"

    if result.confidence < AUTO_TRIAGE_MIN_CONFIDENCE:
        return "queue_standard_review"

    return "auto_resolve_tagged"`,
            },
            {
                type: "heading",
                text: "Keeping it accurate",
            },
            {
                type: "list",
                items: [
                    "Save the prompt version, model, and score with every answer.",
                    "Test every week with reviews that people have already checked, in every language.",
                    "Let AI handle the clear 40% of repeated work. Send the rest to people.",
                ],
            },
            {
                type: "quote",
                text: "People trust AI when it knows its limits.",
            },
        ],
    },
    {
        slug: "double-entry-bookkeeping-and-ledger-schema-design",
        title: "Building an Accounting Ledger You Can Trust",
        seoTitle: "Double-Entry Accounting Ledger in PostgreSQL",
        date: "2024-11-03",
        year: 2024,
        summary:
            "How my finance degree shapes the way I store money: every entry balances, and nothing is ever deleted.",
        readingTime: "3 min read",
        blocks: [
            {
                type: "paragraph",
                text: "I studied Finance and Banking, so one mistake stands out to me: storing money as decimal floats that anyone can overwrite. In a system with more than 1,000 journal entries a day, small rounding errors become big problems.",
            },
            {
                type: "paragraph",
                text: "Double-entry bookkeeping solves this. Every payment moves money between at least two accounts, and both sides must be equal. Nothing is overwritten, so every number can be traced.",
            },
            {
                type: "heading",
                text: "Let the database check the balance",
            },
            {
                type: "code",
                language: "sql",
                filename: "ledger_schema.sql",
                caption:
                    "PostgreSQL refuses to save entries that do not balance.",
                content: `CREATE TABLE accounts (
    id         BIGSERIAL PRIMARY KEY,
    code       VARCHAR(32) UNIQUE NOT NULL,
    name       TEXT NOT NULL,
    category   VARCHAR(16) NOT NULL CHECK (
                   category IN ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE')
               ),
    parent_id  BIGINT REFERENCES accounts(id)
);

CREATE TABLE journal_entries (
    id              BIGSERIAL PRIMARY KEY,
    idempotency_key VARCHAR(128) UNIQUE NOT NULL,
    posted_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    memo            TEXT NOT NULL,
    reverses_id     BIGINT REFERENCES journal_entries(id)
);

CREATE TABLE journal_lines (
    id               BIGSERIAL PRIMARY KEY,
    journal_entry_id BIGINT NOT NULL REFERENCES journal_entries(id),
    account_id       BIGINT NOT NULL REFERENCES accounts(id),
    debit_minor      BIGINT NOT NULL DEFAULT 0 CHECK (debit_minor >= 0),
    credit_minor     BIGINT NOT NULL DEFAULT 0 CHECK (credit_minor >= 0),
    CHECK ((debit_minor > 0) <> (credit_minor > 0))
);

CREATE OR REPLACE FUNCTION assert_journal_balanced()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    imbalance BIGINT;
BEGIN
    SELECT COALESCE(SUM(debit_minor) - SUM(credit_minor), 0)
      INTO imbalance
      FROM journal_lines
     WHERE journal_entry_id = NEW.journal_entry_id;

    IF imbalance <> 0 THEN
        RAISE EXCEPTION 'Unbalanced journal_entry %: net delta = %',
            NEW.journal_entry_id, imbalance;
    END IF;
    RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER trg_assert_journal_balanced
    AFTER INSERT OR UPDATE OR DELETE ON journal_lines
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION assert_journal_balanced();`,
            },
            {
                type: "heading",
                text: "Accounts inside accounts",
            },
            {
                type: "paragraph",
                text: "Every company groups its accounts in its own way, for example Expenses, then Payroll, then Salaries. A recursive SQL query can add up any level, so reports work without fixed account levels.",
            },
            {
                type: "list",
                items: [
                    "Store money as whole numbers (paisa or cents) or exact decimals. Never use floats.",
                    "Never edit or delete a posted entry. Fix a mistake with a new, opposite entry.",
                    "Give each payment a unique key, so a repeated bank message cannot pay twice.",
                ],
            },
            {
                type: "quote",
                text: "When the database rejects a wrong balance, the books stay correct every day, not only at month end.",
            },
        ],
    },
    {
        slug: "immutable-customer-wallets-concurrency-and-reconciliation",
        title: "How to Stop Money Being Spent Twice",
        seoTitle: "Wallet System Design: Stop Double Spending",
        date: "2024-07-19",
        year: 2024,
        summary:
            "Two withdrawals at the same moment can break a wallet. Here is how locks, unique keys, and a full history prevent it.",
        readingTime: "3 min read",
        blocks: [
            {
                type: "paragraph",
                text: "A wallet that only updates its balance works fine in tests. In real life, a user may tap twice. Both requests see the same balance, both pass, and the wallet goes below zero with no record of why.",
            },
            {
                type: "heading",
                text: "One change at a time",
            },
            {
                type: "paragraph",
                text: "The fix is to lock one wallet for a very short time. Check if this request was already done, check the balance, save the entry, then update the balance, all as one step. For transfers, always lock the lower wallet ID first, so two transfers never block each other.",
            },
            {
                type: "code",
                language: "python",
                filename: "wallet_service.py",
                caption:
                    "A safe withdrawal: locked, never repeated, and always recorded.",
                content: `from django.db import transaction

class InsufficientFundsError(Exception):
    pass

def debit_wallet(
    *,
    wallet_id: int,
    amount_minor: int,
    idempotency_key: str,
    reference: str,
) -> "WalletLedgerEntry":
    if amount_minor <= 0:
        raise ValueError("Debit amount must be strictly positive.")

    with transaction.atomic():
        # Serialize concurrent mutations for this single wallet row
        wallet = Wallet.objects.select_for_update().get(pk=wallet_id)

        # Return prior result safely on network or webhook retry
        existing = WalletLedgerEntry.objects.filter(
            idempotency_key=idempotency_key
        ).first()
        if existing is not None:
            return existing

        if wallet.cached_balance_minor < amount_minor:
            raise InsufficientFundsError("Insufficient available wallet balance.")

        next_balance = wallet.cached_balance_minor - amount_minor
        entry = WalletLedgerEntry.objects.create(
            wallet=wallet,
            delta_minor=-amount_minor,
            balance_after_minor=next_balance,
            idempotency_key=idempotency_key,
            reference=reference,
        )

        wallet.cached_balance_minor = next_balance
        wallet.save(update_fields=["cached_balance_minor", "updated_at"])
        return entry`,
            },
            {
                type: "heading",
                text: "Check it every night",
            },
            {
                type: "paragraph",
                text: "The saved balance is only for speed. The history of entries is the truth. Every night, a job adds up the history and compares it with the balance. A difference of even one paisa sends an alert.",
            },
            {
                type: "code",
                language: "sql",
                filename: "reconcile_wallets.sql",
                caption:
                    "Finds any wallet where the history and the balance do not match.",
                content: `SELECT
    w.id AS wallet_id,
    w.cached_balance_minor,
    COALESCE(SUM(e.delta_minor), 0) AS ledger_sum_minor
FROM wallets w
LEFT JOIN wallet_ledger_entries e ON e.wallet_id = w.id
GROUP BY w.id, w.cached_balance_minor
HAVING w.cached_balance_minor <> COALESCE(SUM(e.delta_minor), 0);`,
            },
        ],
    },
    {
        slug: "high-concurrency-inventory-and-rbac-architecture",
        title: "Never Selling Stock You Do Not Have",
        seoTitle: "Inventory System Design: Never Oversell Stock",
        date: "2024-03-11",
        year: 2024,
        summary:
            "How to keep stock correct across many warehouses with 200+ product variants, and give each person the right access.",
        readingTime: "3 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Stock systems with many warehouses have two common problems: selling the same item twice when it is busy, and giving staff more access than they need.",
            },
            {
                type: "heading",
                text: "Reserve stock in one step",
            },
            {
                type: "paragraph",
                text: "If the code reads the stock and then updates it, another order can get in between. So I do both in one database step: reduce the stock only if there is enough. The item is held for a short time and returns if the customer does not pay.",
            },
            {
                type: "code",
                language: "sql",
                filename: "reserve_inventory.sql",
                caption: "Checks and reserves the stock in a single SQL query.",
                content: `WITH reserved AS (
    UPDATE warehouse_stock
       SET available_qty = available_qty - $3,
           reserved_qty  = reserved_qty  + $3,
           updated_at    = NOW()
     WHERE warehouse_id  = $1
       AND sku_variant_id = $2
       AND available_qty >= $3
    RETURNING warehouse_id, sku_variant_id, available_qty
)
INSERT INTO stock_reservations (
    warehouse_id, sku_variant_id, order_id, qty, expires_at
)
SELECT warehouse_id, sku_variant_id, $4, $3, NOW() + INTERVAL '15 minutes'
  FROM reserved
RETURNING id;`,
            },
            {
                type: "heading",
                text: "Give access by task",
            },
            {
                type: "paragraph",
                text: "I do not only ask “is this person staff?” I ask “can this person change stock?” The answer is kept in Redis for speed. When an admin changes a role, the version number changes, so the new access works at once.",
            },
            {
                type: "code",
                language: "python",
                filename: "rbac_guard.py",
                caption:
                    "Checks one permission, using a cached list that updates when a role changes.",
                content: `from functools import wraps
from django.core.cache import cache
from rest_framework.exceptions import PermissionDenied

def get_user_capabilities(user) -> frozenset[str]:
    cache_key = f"rbac:t{user.tenant_id}:u{user.id}:v{user.permissions_version}"
    cached = cache.get(cache_key)
    if cached is not None:
        return frozenset(cached)

    caps = frozenset(
        RolePermission.objects.filter(role__users=user)
        .values_list("capability_code", flat=True)
        .distinct()
    )
    cache.set(cache_key, list(caps), timeout=900)
    return caps

def require_capability(capability: str):
    def decorator(view_fn):
        @wraps(view_fn)
        def wrapper(self, request, *args, **kwargs):
            if capability not in get_user_capabilities(request.user):
                raise PermissionDenied(f"Missing capability: {capability}")
            return view_fn(self, request, *args, **kwargs)
        return wrapper
    return decorator`,
            },
            {
                type: "list",
                items: [
                    "Keep available, reserved, and sold stock as separate numbers.",
                    "When a role is removed, block access on the very next request.",
                    "Record who changed the stock, where, and why.",
                ],
            },
        ],
    },
];

export function getAllEssays(): Essay[] {
    return [...ESSAYS].sort((a, b) => b.date.localeCompare(a.date));
}

export function getAllEssaySlugs(): string[] {
    return getAllEssays().map((essay) => essay.slug);
}

export function getEssayBySlug(slug: string): Essay | undefined {
    return ESSAYS.find((essay) => essay.slug === slug);
}

export function getEssaysGroupedByYear(): EssayYearGroup[] {
    const sorted = getAllEssays();
    const groups = new Map<number, Essay[]>();

    for (const essay of sorted) {
        const existing = groups.get(essay.year);
        if (existing) {
            existing.push(essay);
        } else {
            groups.set(essay.year, [essay]);
        }
    }

    return Array.from(groups.entries())
        .sort(([yearA], [yearB]) => yearB - yearA)
        .map(([year, essays]) => ({ year, essays }));
}

export function getAdjacentEssays(slug: string): {
    prev: Essay | null;
    next: Essay | null;
} {
    const sorted = getAllEssays();
    const index = sorted.findIndex((essay) => essay.slug === slug);

    if (index === -1) {
        return { prev: null, next: null };
    }

    return {
        // Older essay ("Previous") and newer essay ("Next")
        prev: index < sorted.length - 1 ? sorted[index + 1] : null,
        next: index > 0 ? sorted[index - 1] : null,
    };
}
