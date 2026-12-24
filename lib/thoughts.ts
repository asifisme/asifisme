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
        title: "Architecting Production AI Agents: Typed Tool Contracts, State Machines & Human Guardrails",
        date: "2026-12-24",
        year: 2026,
        summary:
            "How to move AI agents from fragile prompt demos to reliable production software using bounded state machines, read-vs-write tool permissions, JSON Schema validation, and confidence-gated human escalation.",
        readingTime: "8 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Most AI agent prototypes impress in a five-minute demo and collapse during their first week in production. Give an unconstrained LLM loop raw API keys and vague instructions, and it will eventually burn through token budgets on infinite retry cycles, silently drift from expected JSON shapes, or trigger an irreversible refund, email, or database mutation based on a half-understood customer message.",
            },
            {
                type: "paragraph",
                text: "In production software—whether automating customer support, triaging multilingual feedback, or digitizing operational documents at CloudSnow—an AI agent is not magic. It is a probabilistic reasoning step embedded inside a deterministic backend state machine. The reliability comes from the boundaries you enforce around the model.",
            },
            {
                type: "heading",
                text: "Bounded Agent Execution Architecture",
            },
            {
                type: "paragraph",
                text: "Rather than letting a model decide both control flow and external side effects freely, separate the system into explicit layers: a context loader that injects only tenant-scoped facts, a step-bounded orchestrator, a typed tool registry splitting idempotent reads from approval-gated writes, and an immutable audit ledger.",
            },
            {
                type: "code",
                language: "architecture",
                filename: "production-agent-loop",
                caption:
                    "Deterministic state-machine envelope surrounding probabilistic LLM tool calls.",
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
                text: "Separating Read Tools from Mutating Actions",
            },
            {
                type: "paragraph",
                text: "The single highest-leverage guardrail in any agentic backend is classifying every tool by blast radius. Read tools (fetching an order status, searching verified policy docs, checking appointment availability) are idempotent and safe to execute automatically inside a read-only database transaction. Mutating tools (issuing a refund, updating a lease balance, sending an external email) require schema verification, an explicit Idempotency-Key, and either a deterministic policy pass or human sign-off.",
            },
            {
                type: "code",
                language: "typescript",
                filename: "agent-tool-registry.ts",
                caption:
                    "Typed tool registry enforcing step budgets, read-vs-mutate permissions, and automatic human escalation.",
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
                text: "Engineering Principles That Keep Agents Trustworthy",
            },
            {
                type: "list",
                items: [
                    "Cap every agent run with hard step, wall-clock timeout, and token budgets—when a budget exhausts, degrade gracefully to a human queue with the partial findings attached.",
                    "Ground RAG retrieval strictly inside tenant-isolated queries (PostgreSQL RLS or scoped indexes) so one client's documents can never leak into another tenant's context window.",
                    "Version system prompts, tool schemas, and model IDs like database migrations, and gate every rollout against a golden regression eval suite built from real anonymized tickets.",
                    "Log every tool invocation, latency, and escalation outcome so stakeholders can audit exactly why an agent answered or paused—turning AI from a black box into accountable infrastructure.",
                ],
            },
            {
                type: "quote",
                text: "Great production AI agents feel boring from an operations standpoint: every tool call is typed, every budget is bounded, and every high-stakes action has a human safety valve.",
            },
        ],
    },
    {
        slug: "distributed-rate-limiting-and-bot-defense",
        title: "Designing Distributed Rate Limiting & Zero-Dependency Abuse Defense",
        date: "2026-12-23",
        year: 2026,
        summary:
            "System design for protecting authentication and public submission endpoints using atomic Redis Lua sliding-window rate limiters, HMAC-signed challenge tokens, and graceful degradation.",
        readingTime: "7 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Authentication, enrollment, and contact endpoints sit directly on the open internet, making them the first targets for credential stuffing and automated form abuse. Relegating protection to third-party CAPTCHA iframes adds external network latency, breaks offline/low-bandwidth flows, and punishes real users with repetitive puzzles. From a backend system design standpoint, robust abuse defense is far better built as a layered pipeline: atomic edge rate limiting backed by Redis, stateless cryptographic form challenges, and calm failure semantics.",
            },
            {
                type: "heading",
                text: "Layered Defense Architecture",
            },
            {
                type: "paragraph",
                text: "Each incoming request crosses three inexpensive gates before touching primary application databases or triggering downstream SMTP/auth providers. Cheap rejections stay in memory or Redis so database connection pools remain completely shielded during traffic bursts.",
            },
            {
                type: "code",
                language: "architecture",
                filename: "abuse-defense-pipeline",
                caption:
                    "Three-stage verification pipeline protecting downstream auth and relational write pools.",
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
                text: "Why Atomic Redis Lua Beats Naive Increment-and-Expire",
            },
            {
                type: "paragraph",
                text: "A common concurrency bug in custom rate limiters is executing INCR and EXPIRE as two separate Redis commands—or checking a sorted set in Python before inserting. Under burst concurrency, two workers read the same count simultaneously and both allow the request, or a crash between INCR and EXPIRE leaves a permanent key with no TTL. Packaging the sliding-window check into a single Lua script guarantees strict single-threaded atomicity on the Redis shard.",
            },
            {
                type: "code",
                language: "lua",
                filename: "sliding_window.lua",
                caption:
                    "Atomic sliding-window log rate limiter executed inside Redis with zero race conditions.",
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
                text: "Stateless HMAC Challenges & Dwell-Time Signals",
            },
            {
                type: "paragraph",
                text: "Rate limits throttle volume, while stateless HMAC tokens stop headless scripts from replaying POST requests directly against API routes. When the form renders, the server signs an issuance timestamp and nonce. On submit, the handler enforces constant-time HMAC verification, a minimum human dwell threshold (1.2 seconds), and a strict 15-minute expiration—consuming zero database rows until submission.",
            },
            {
                type: "code",
                language: "typescript",
                filename: "challenge_verifier.ts",
                caption:
                    "Timing-safe HMAC token verification enforcing human dwell bounds and token expiry.",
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
                text: "Operational Tradeoffs: Fail-Open vs. Fail-Closed",
            },
            {
                type: "list",
                items: [
                    "For public registration and login flows, Redis unavailability should fall back to a bounded in-process token bucket rather than taking down authentication entirely.",
                    "Always return Retry-After headers derived from the oldest entry in the sliding window so clients render accurate countdowns without hammering the endpoint.",
                    "Key limiters jointly on client subnet and normalized identifier hash so shared university or office NAT gateways do not lock out legitimate learners.",
                ],
            },
            {
                type: "quote",
                text: "Good abuse defense absorbs spikes quietly at the edge and remains invisible to legitimate traffic.",
            },
        ],
    },
    {
        slug: "migrating-realtime-chat-from-python-to-rust",
        title: "Carving Real-Time Chat Workloads from Django into Rust (Axum + Tokio)",
        date: "2026-10-18",
        year: 2026,
        summary:
            "A pragmatic polyglot architecture study: keeping multi-tenant SaaS domain logic in Django while isolating high-concurrency WebSocket and cursor-paginated chat workloads into a compact Rust service.",
        readingTime: "8 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Python and Django REST Framework excel at shipping rich multi-tenant commerce logic—nested catalogs, order state machines, warranty claims, and admin tooling move rapidly when your ORM and migration graph stay cohesive. Real-time buyer-to-vendor chat follows an opposite runtime profile: thousands of mostly idle WebSocket connections, frequent cursor-based history reads, and low-latency fan-out across rooms.",
            },
            {
                type: "paragraph",
                text: "Inside a multi-worker Python deployment, holding long-lived connections ties up significant resident memory per worker process and introduces noisy tail latency whenever synchronous endpoints and async sockets compete for resources. Rather than rewriting the monolith, we extracted only the connection-heavy chat seam into a focused Rust service built on Axum, Tokio, and SQLx.",
            },
            {
                type: "heading",
                text: "Clean Polyglot Service Seam",
            },
            {
                type: "code",
                language: "architecture",
                filename: "polyglot-chat-topology",
                caption:
                    "Isolating WebSocket fan-out and chat reads in Rust while Django remains the source of truth for identity and commerce.",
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
                text: "Keeping this seam narrow is what makes polyglot systems maintainable. Django still mints short-lived Ed25519/HS256 JWTs carrying user_id, tenant_id, and authorized room scopes. Rust verifies tokens locally with zero round-trips back to Django, writes append-only messages to PostgreSQL, and publishes fan-out events over Redis Pub/Sub so multiple Rust replicas stay synchronized horizontally.",
            },
            {
                type: "heading",
                text: "Keyset Pagination with Compile-Time Checked SQLx",
            },
            {
                type: "paragraph",
                text: "Offset pagination (OFFSET 5000 LIMIT 30) degrades linearly as chat threads grow and produces duplicate or skipped messages whenever a new message arrives mid-scroll. Keyset (cursor) pagination indexed on (tenant_id, room_id, id DESC) executes in constant O(log N) index lookup time regardless of thread depth.",
            },
            {
                type: "code",
                language: "rust",
                filename: "chat_handler.rs",
                caption:
                    "Axum keyset-paginated chat history handler with compile-time SQLx query verification.",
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
                text: "Measured Production Benefits & Boundaries",
            },
            {
                type: "list",
                items: [
                    "Memory density: Tokio's green-task runtime sustains thousands of concurrent WebSocket sessions inside tens of megabytes of RSS without garbage-collection spikes.",
                    "Bounded backpressure: per-connection mpsc channels drop or disconnect slow consumers gracefully instead of letting unread buffers exhaust host RAM.",
                    "Clear ownership: user onboarding, order disputes, and Telegram vendor webhooks stay inside Django where developer iteration speed is highest.",
                ],
            },
            {
                type: "quote",
                text: "The highest-leverage rewrite is never replacing a productive monolith—it is isolating the single hot path whose concurrency model conflicts with your primary runtime.",
            },
        ],
    },
    {
        slug: "designing-multi-tenant-isolation-in-django",
        title: "Multi-Tenant SaaS Architecture: Schema vs. Row-Level Security in PostgreSQL & Django",
        date: "2026-08-14",
        year: 2026,
        summary:
            "Evaluating database-per-tenant, schema-per-tenant, and shared-table isolation in Django SaaS—and combining fail-closed ContextVar managers with PostgreSQL Row-Level Security.",
        readingTime: "8 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Multi-tenancy looks trivial on day one: add a tenant_id foreign key and filter your Django REST Framework viewsets by request.user.tenant_id. Once twenty or more independent client organizations share the platform—running scheduled Celery jobs, asynchronous webhooks, bulk CSV exports, and cached analytics endpoints—relying on developer memory to append .filter(tenant=...) everywhere becomes a structural vulnerability.",
            },
            {
                type: "heading",
                text: "Comparing Isolation Topologies",
            },
            {
                type: "list",
                items: [
                    "Database-per-tenant: maximum blast-radius isolation and per-tenant backups, but multiplies connection pooling overhead, migration runtime, and cloud spend linearly.",
                    "Schema-per-tenant: logical separation inside one Postgres cluster, yet running migrations across dozens or hundreds of schemas quickly turns routine releases into fragile multi-minute lock windows.",
                    "Shared tables + fail-closed ORM scoping + PostgreSQL Row-Level Security (RLS): one migration graph, one PgBouncer pool, and defense-in-depth enforced simultaneously by Python and the database engine.",
                ],
            },
            {
                type: "code",
                language: "architecture",
                filename: "tenant-isolation-flow",
                caption:
                    "End-to-end tenant context propagation across middleware, fail-closed ORM managers, and PostgreSQL RLS.",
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
                text: "Fail-Closed ContextVar Managers in Django",
            },
            {
                type: "paragraph",
                text: "The most critical rule for custom Django managers is to fail closed. When a background Celery worker or management command forgets to bind a tenant context, the manager must raise an explicit isolation error rather than silently returning rows across every organization.",
            },
            {
                type: "code",
                language: "python",
                filename: "tenant_manager.py",
                caption:
                    "Fail-closed Django abstract base model enforcing active ContextVar tenant scope.",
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
                text: "PostgreSQL Row-Level Security & PgBouncer Pitfalls",
            },
            {
                type: "paragraph",
                text: "ORM managers protect standard Django queries, but raw SQL analytics or misconfigured prefetch joins can slip past Python. Binding a transaction-local GUC via SET LOCAL app.current_tenant inside atomic request blocks—and enforcing a FORCE ROW LEVEL SECURITY policy—ensures the database itself refuses cross-tenant reads. Crucially, always use SET LOCAL (never session-wide SET) so PgBouncer transaction pooling never bleeds one tenant's context onto the next pooled connection.",
            },
            {
                type: "code",
                language: "sql",
                filename: "tenant_rls.sql",
                caption:
                    "PostgreSQL RLS policy enforcing strict tenant boundaries even on raw SQL.",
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
                text: "Isolation holds longest when your database engine enforces the exact invariant your application promises.",
            },
            {
                type: "paragraph",
                text: "Finally, prefix every Redis cache key and object-storage path with tenant_id, and seed automated test suites with at least two tenants so any leaked primary-key lookup fails immediately in CI.",
            },
        ],
    },
    {
        slug: "bilingual-civic-data-pipelines-and-audit-workflows",
        title: "Architecting High-Integrity ETL Pipelines & Bilingual Civic Platforms",
        date: "2026-05-19",
        year: 2026,
        summary:
            "System design patterns from digitizing public-sector market, land, and leasing systems: idempotent spreadsheet ETL pipelines, strict RBAC state transitions, and bilingual search indexing.",
        readingTime: "7 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Digitizing public-sector property leasing and revenue registries—like municipal market floors, shop tenant arrears, land records, and Dak Bungalow reservations—rarely begins with greenfield JSON. Real operational history lives inside multi-year Bengali and English spreadsheets filled with merged headers, mixed numerals, inconsistent dates, and partial payment entries. Shipping reliable software requires designing the data ingestion layer with the same rigor as production APIs.",
            },
            {
                type: "heading",
                text: "Idempotent Staging & Validation ETL Pipeline",
            },
            {
                type: "paragraph",
                text: "Importing raw spreadsheets directly into live transactional tables causes partial writes that are miserable to untangle. Instead, treat bulk digitization as a deterministic three-stage ETL workflow: normalize raw encodings and numerals, validate every row into a structured fixture or staging table with row-level error reporting, and apply atomic upserts keyed on stable natural business identifiers (such as market_code + floor_no + shop_no).",
            },
            {
                type: "code",
                language: "python",
                filename: "etl_normalizer.py",
                caption:
                    "Deterministic normalization and schema validation prior to atomic database upserts.",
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
                text: "Composite Indexing & Bilingual Query Performance",
            },
            {
                type: "paragraph",
                text: "Staff officers routinely filter tenant ledgers simultaneously by administrative location, market floor, arrears status, and partial Bengali/English tenant names. Designing selective composite B-Tree indexes alongside trigram (pg_trgm) GIN indexes keeps multi-filter admin tables responsive under millisecond SLAs without full table scans.",
            },
            {
                type: "code",
                language: "sql",
                filename: "civic_indexes.sql",
                caption:
                    "Composite operational indexes and trigram search support for bilingual tenant ledgers.",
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
                text: "Auditable State Transitions & Deterministic Receipts",
            },
            {
                type: "list",
                items: [
                    "Model lease allocations and Dak Bungalow bookings as explicit finite state machines (DRAFT -> APPROVED -> PAID -> ACTIVE -> EXPIRED) guarded by role permissions.",
                    "Record immutable payment-receipt snapshots at settlement time so historical downloadable invoices never mutate if fee schedules change in future fiscal years.",
                    "Validate gettext translation catalogs (.po -> .mo) automatically in CI so duplicate message IDs never break bilingual deployments.",
                ],
            },
            {
                type: "quote",
                text: "Institutional software earns daily trust when every imported row is reproducible and every issued receipt is immutable.",
            },
        ],
    },
    {
        slug: "zero-downtime-deployments-and-expand-contract-migrations",
        title: "Zero-Downtime Releases: Expand-Contract Migrations, Health Probes & Docker Cutovers",
        date: "2025-11-14",
        year: 2025,
        summary:
            "Eliminating deployment outages on PostgreSQL and Docker: lock-safe expand-contract migrations, immutable SHA artifacts, readiness-gated upstream switches, and graceful SIGTERM draining.",
        readingTime: "7 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Most production deployment outages are not caused by syntax bugs—they happen during the thirty-second overlap window when old containers and new containers share the same PostgreSQL database simultaneously. A single blocking ALTER TABLE lock or an unready container receiving live traffic can cascade into connection timeouts across the entire API.",
            },
            {
                type: "heading",
                text: "Rolling Cutover Topology",
            },
            {
                type: "code",
                language: "architecture",
                filename: "rolling-cutover",
                caption:
                    "Readiness-gated container cutover ensuring in-flight requests drain cleanly with zero dropped connections.",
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
                text: "Lock-Safe Expand-Contract Migrations in PostgreSQL",
            },
            {
                type: "paragraph",
                text: "In PostgreSQL, even a fast ALTER TABLE waits for an ACCESS EXCLUSIVE lock. If a slow analytics query is holding a read lock on that table, the waiting ALTER TABLE blocks every subsequent SELECT and INSERT behind it in the lock queue—freezing the application. Always guard DDL with a strict lock_timeout, build indexes CONCURRENTLY, and separate destructive schema drops into a follow-up release.",
            },
            {
                type: "code",
                language: "sql",
                filename: "expand_contract.sql",
                caption:
                    "Safe Phase-1 expand migration using lock_timeout and non-blocking concurrent indexing.",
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
                text: "Immutable Artifacts & Fast Rollback Discipline",
            },
            {
                type: "code",
                language: "yaml",
                filename: "release.yml",
                caption:
                    "Promoting a single SHA-pinned Docker digest from CI through staging to production.",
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
                    "Expand: ship nullable columns or shadow tables while keeping legacy reads/writes intact.",
                    "Backfill & Dual-Write: deploy code writing to both columns and backfill historical rows in throttled batches of 1,000 rows.",
                    "Contract: drop legacy columns only after old containers have exited and production error budgets stay flat.",
                ],
            },
            {
                type: "quote",
                text: "Zero-downtime delivery is less about complex orchestration tools and more about respecting database lock queues and graceful shutdown signals.",
            },
        ],
    },
    {
        slug: "building-a-resilient-api-gateway-for-microservices",
        title: "Designing a Resilient API Gateway: Timeouts, Circuit Breakers & Trace Propagation",
        date: "2025-08-26",
        year: 2025,
        summary:
            "Architectural lessons from integrating 10+ internal and third-party services behind a centralized API Gateway: edge responsibilities, latency budgets, circuit states, and end-to-end tracing.",
        readingTime: "7 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Once an enterprise platform talks to ten or more internal services and external partner APIs, pushing integration logic into frontend clients or duplicating vendor adapters across microservices breeds chaos. A centralized API Gateway restores a clean contract—so long as it enforces strict boundaries and never mutates into a bloated distributed monolith.",
            },
            {
                type: "heading",
                text: "Gateway Topology & Responsibility Boundary",
            },
            {
                type: "code",
                language: "architecture",
                filename: "gateway-topology",
                caption:
                    "Centralized edge gateway enforcing auth, correlation IDs, bounded timeouts, and circuit isolation.",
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
                text: "Bounded Latency Budgets & Circuit Breakers",
            },
            {
                type: "paragraph",
                text: "Slow external vendors destroy availability far faster than crashing ones. A hanging third-party endpoint that takes 60 seconds to fail quickly exhausts async connection pools and starves healthy routes. Every upstream route must declare explicit connect, read, and total timeouts alongside a lightweight circuit breaker (Closed -> Open -> Half-Open) that fails fast when an upstream error rate breaches its threshold.",
            },
            {
                type: "code",
                language: "python",
                filename: "gateway_proxy.py",
                caption:
                    "Async gateway forwarder enforcing strict timeouts, idempotent retries, and trace propagation.",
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
                text: "Non-Negotiable Gateway Rules",
            },
            {
                type: "list",
                items: [
                    "Keep domain business rules out of the gateway: the moment pricing formulas or cross-service DB joins live at the edge, independent service deployments stop working.",
                    "Restrict automatic retries strictly to idempotent methods (or requests carrying an explicit Idempotency-Key) with bounded exponential jitter to avoid retry storms.",
                    "Emit one structured access log per request carrying trace_id, tenant_id, upstream_service, latency_ms, and status_code so cross-service incidents diagnose in seconds.",
                ],
            },
        ],
    },
    {
        slug: "hybrid-nlp-and-llm-inference-pipelines-at-scale",
        title: "Production AI Pipelines: Hybrid NLP Filtering, Async Queues & Confidence-Gated Triage",
        date: "2025-04-12",
        year: 2025,
        summary:
            "Designing cost-controlled, fault-tolerant multilingual feedback pipelines by decoupling Llama LLM inference behind message queues, deterministic NLP preprocessing, and confidence thresholds.",
        readingTime: "6 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Calling an LLM synchronously inside a web request handler is an anti-pattern: inference latency is unpredictable, upstream rate limits cause cascading 500s, and raw multilingual user input burns tokens on noise and PII. When designing production customer-feedback triage pipelines across production SaaS and enterprise client platforms, treating AI inference like any other unreliable external dependency transformed both accuracy and reliability.",
            },
            {
                type: "heading",
                text: "Asynchronous Hybrid Pipeline Architecture",
            },
            {
                type: "paragraph",
                text: "Incoming reviews persist immediately to PostgreSQL and enqueue a lightweight task ID onto Redis/RabbitMQ. Background Celery workers run fast, deterministic preprocessing first—Unicode cleanup, language detection, PII scrubbing, and duplicate hashing—before invoking constrained JSON Llama inference only on novel payloads. That preprocessing step lifted automated multilingual accuracy by 12% while shrinking token spend significantly.",
            },
            {
                type: "code",
                language: "python",
                filename: "triage_router.py",
                caption:
                    "Confidence-gated routing with strict schema validation and automatic human escalation on high-risk signals.",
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
                text: "Keeping Accuracy Honest Under Production Drift",
            },
            {
                type: "list",
                items: [
                    "Persist the prompt_version, model_id, and raw confidence score alongside every classification so regressions trace cleanly to specific rollouts.",
                    "Maintain a weekly golden evaluation slice sampled from human-verified reviews across every supported language.",
                    "Automate the confident ~40% of repetitive quality triage while routing ambiguous or severe edge cases straight to human reviewers.",
                ],
            },
            {
                type: "quote",
                text: "Production AI systems earn operational trust not by claiming 100% autonomy, but by bounding latency, schema contracts, and escalation thresholds.",
            },
        ],
    },
    {
        slug: "double-entry-bookkeeping-and-ledger-schema-design",
        title: "Double-Entry Bookkeeping in PostgreSQL: Designing Immutable Financial Ledgers",
        date: "2024-11-03",
        year: 2024,
        summary:
            "Translating Finance & Banking accounting invariants into PostgreSQL schemas: hierarchical Charts of Accounts, integer minor units, deferred balance constraint triggers, and reversing entries.",
        readingTime: "8 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Coming from a Finance and Banking degree into backend systems engineering makes one flaw jump off the screen instantly: financial tables storing monetary totals as mutable floating-point columns. In an HR accounting engine processing more than 1,000 daily journal entries, floating-point rounding drift or an unbalanced partial write turns payroll reconciliation and tax audits into forensic nightmares.",
            },
            {
                type: "paragraph",
                text: "Double-entry bookkeeping solves this at the data-model level. Every financial event moves value between at least two accounts, and total debits must strictly equal total credits within every atomic transaction. Money is never overwritten—it flows along an auditable, self-verifying graph.",
            },
            {
                type: "heading",
                text: "Relational Ledger Schema & Deferred Balancing Trigger",
            },
            {
                type: "code",
                language: "sql",
                filename: "ledger_schema.sql",
                caption:
                    "Immutable double-entry schema with integer minor units and a deferred PostgreSQL commit-time balance invariant.",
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
                text: "Hierarchical Chart of Accounts Rollups",
            },
            {
                type: "paragraph",
                text: "Because organizations define arbitrary parent-child account trees (for example Operating Expenses -> Payroll -> Engineering Salaries), recursive Common Table Expressions (WITH RECURSIVE) allow generating accurate balance sheets and departmental trial balances directly in PostgreSQL without hardcoding account levels.",
            },
            {
                type: "list",
                items: [
                    "Store monetary values in integer minor units (paisa/cents) or exact NUMERIC(18, 4) for compound jurisdiction tax calculations—never IEEE 754 float.",
                    "Forbid UPDATE and DELETE on posted journal rows; fix human or upstream errors strictly via linked reversing journal entries (reverses_id).",
                    "Enforce unique idempotency_key constraints so retried banking webhooks cannot double-post a disbursement.",
                ],
            },
            {
                type: "quote",
                text: "When your database refuses to commit an unbalanced transaction, financial reconciliation becomes a continuous invariant instead of a monthly rescue operation.",
            },
        ],
    },
    {
        slug: "immutable-customer-wallets-concurrency-and-reconciliation",
        title: "Preventing Double-Spend: Append-Only Wallets, Row Locking & Idempotency Keys",
        date: "2024-07-19",
        year: 2024,
        summary:
            "Why naive balance updates fail under concurrent requests—and how append-only wallet ledgers, deterministic lock ordering, idempotency keys, and reconciliation jobs guarantee exact balances.",
        readingTime: "7 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Updating a wallets.balance column in place works flawlessly in single-user local tests and breaks catastrophically under concurrent production traffic. When two withdrawal requests arrive within the same millisecond—via a double-tap or retried webhook—both read the same initial balance, both pass the sufficient-funds check, and both commit a deduction, driving the wallet negative while erasing all forensic evidence of the race.",
            },
            {
                type: "heading",
                text: "Serialized Row Locking & Deterministic Deadlock Prevention",
            },
            {
                type: "paragraph",
                text: "To guarantee linearizable mutations per wallet without throttling the entire database, lock the target wallet row inside a short transaction using SELECT ... FOR UPDATE, check the idempotency ledger first, verify available funds, append an immutable ledger entry, and update the cached balance checkpoint atomically. For wallet-to-wallet transfers, always acquire row locks in deterministic ascending wallet_id order so simultaneous A->B and B->A transfers can never deadlock.",
            },
            {
                type: "code",
                language: "python",
                filename: "wallet_service.py",
                caption:
                    "Atomic, idempotent wallet debit with row-level serialization and append-only audit entry.",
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
                text: "Continuous Ledger-vs-Checkpoint Reconciliation",
            },
            {
                type: "paragraph",
                text: "The cached_balance_minor column exists strictly for fast reads and lock serialization—the append-only WalletLedgerEntry table remains the sole source of truth. A scheduled reconciliation audit compares SUM(delta_minor) against cached_balance_minor across active wallets every night, alerting immediately if any discrepancy ever reaches a single minor unit.",
            },
            {
                type: "code",
                language: "sql",
                filename: "reconcile_wallets.sql",
                caption:
                    "Reconciliation invariant query flagging any drift between immutable ledger sums and cached checkpoints.",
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
        title: "Multi-Warehouse Inventory Consistency & Granular RBAC in Enterprise Backends",
        date: "2024-03-11",
        year: 2024,
        summary:
            "Preventing overselling across 200+ product variants and multiple warehouses with atomic conditional stock updates, reservation holds, and Redis-cached capability RBAC.",
        readingTime: "7 min read",
        blocks: [
            {
                type: "paragraph",
                text: "Enterprise inventory platforms managing hundreds of product variants across multiple warehouses confront two classic backend failure modes: overselling scarce stock during flash checkouts, and authorization creep where ad-hoc if user.is_staff checks fail to enforce module-level separation across warehouse managers, accountants, and support agents.",
            },
            {
                type: "heading",
                text: "Atomic Conditional Reservation Over Naive Read-Modify-Write",
            },
            {
                type: "paragraph",
                text: "Reading stock_qty into Python, verifying stock_qty >= requested, and issuing an UPDATE leaves a classic time-of-check to time-of-use (TOCTOU) window. Pushing the invariant straight into an atomic conditional PostgreSQL UPDATE—paired with short-lived reservation rows that expire cleanly if checkout abandons—guarantees stock can never drop below zero even under heavy concurrent load.",
            },
            {
                type: "code",
                language: "sql",
                filename: "reserve_inventory.sql",
                caption:
                    "Atomic single-statement stock reservation preventing overselling without long table locks.",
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
                text: "Capability-Based RBAC with Versioned Redis Caching",
            },
            {
                type: "paragraph",
                text: "Checking nested role-permission-module joins on every single REST API request adds unnecessary relational overhead. Modeling authorization around explicit capabilities (such as inventory.stock.adjust or hrms.payroll.approve) and caching each user's resolved capability set in Redis—keyed with a monotonic permissions_version counter incremented whenever an admin modifies a role—delivers O(1) authorization checks with instant revocation.",
            },
            {
                type: "code",
                language: "python",
                filename: "rbac_guard.py",
                caption:
                    "O(1) capability-based RBAC decorator backed by version-invalidated Redis permission sets.",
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
                    "Separate available_qty, reserved_qty, and committed_qty so abandoned carts never permanently lock sellable warehouse inventory.",
                    "Version permission cache keys on user.permissions_version instead of relying on TTL expiration—revoking a role takes effect on the very next request.",
                    "Record every manual stock adjustment with actor_id, warehouse_id, and reason_code for full inventory auditability.",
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
