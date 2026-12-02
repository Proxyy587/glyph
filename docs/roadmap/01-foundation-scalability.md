# 01 · Foundation & scalability

Goal: survive real traffic, real money, and real abuse before building the marketplace on top.

## 1. Findings from the current code

| # | Area | Today | Problem at scale |
| --- | --- | --- | --- |
| F1 | Generation | Runs inside `POST /api/svg`, `maxDuration = 60` | Packs of 8 at concurrency 3 plus image-model latency approach the limit; a timeout wastes the spend and returns nothing. No progress streaming. |
| F2 | Asset storage | SVG text in `svg_generation.generated_svg`; packs and variants in `jsonb` | Row bloat, no CDN, no dedupe, no per-asset URL (needed for embeds, marketplace, sharing). |
| F3 | Rate limiting | Counts `svg_generation` rows for the last minute/hour/day (3 queries, all rows fetched and summed in JS) | Hot path does 3 table scans per request; limits are per-user only; no IP limit; failed attempts only counted for code engine. |
| F4 | Quotas / billing | None. `costUsd` is stored but unused | Cannot sell plans, cap spend, or show usage. |
| F5 | Observability | `console.error` only | No request IDs, no latency/cost/success metrics, no alerting. |
| F6 | Trace cache | `glyph_trace_cache` stores base64 PNG in a text column | Large rows in the primary DB; fine at hundreds, painful at millions. |
| F7 | Safety | Regex-based `stripUnsafe` (two copies: `lib/glyph/validator.ts`, `lib/svg-cleanup.ts`); SVG injected with `dangerouslySetInnerHTML` | Regex sanitizers are bypassable; the two copies diverge (the older one does not strip `foreignObject`, `href`s, `<image>`). Code tab renders user-edited markup. |
| F8 | Tests | None | Engine quality regressions will be silent. |
| F9 | Schema management | One migration folder, `db:push` | Fine now; switch to versioned migrations before production data exists. |
| F10 | Secrets | `.env` present locally | Confirm it is git-ignored and rotate any key that was ever committed. |

## 2. Target architecture

```
Browser ──► Next.js (edge/serverless)
              │  enqueue job, return jobId           ┌───────────────┐
              ├────────────────────────────────────► │  Job queue    │
              │                                       │ (Inngest /    │
   SSE/poll ◄─┤  progress + results                   │  QStash)      │
              │                                       └──────┬────────┘
              ▼                                              ▼
        Postgres (metadata,                          Worker: plan → draw/trace
        ledger, users, packs)                        → validate → QA → optimize
              ▲                                              │
              │                                              ▼
        Redis (rate limit,                            Object storage + CDN
        hot cache, idempotency)                       (R2/S3): svg, png, previews
```

## 3. Work items

### 3.1 Job queue + streaming progress (F1)
- Replace the synchronous route with `POST /api/svg` → `{ jobId }` and `GET /api/svg/jobs/:id` (poll) or SSE stream of stages. Reuse existing `GLYPH_STAGE_LABELS` as real stages.
- Idempotency key per request so double-clicks and retries do not double-charge.
- Per-item results for packs, so one failure does not fail the set and the UI can fill cards as they land.
- **Needs:** account with a queue provider (Inngest, Trigger.dev, or Upstash QStash). Blocked until chosen.

### 3.2 Object storage + CDN (F2, F6)
- Store each final SVG (and a PNG preview) at `assets/{userId}/{generationId}/{n}.svg`; keep only the URL, hash, and byte size in Postgres.
- Content-hash filenames enable dedupe and immutable CDN caching (`cache-control: public, max-age=31536000, immutable`).
- Move trace-cache images to storage keyed by existing cache key.
- **Needs:** R2/S3 bucket + credentials.

### 3.3 Rate limiting (F3)
- Introduce a `RateLimiter` interface; keep the DB implementation as the default, add Redis sliding-window implementation for production.
- Limits derive from the user's **plan** (see `06-business-model.md`), plus a per-IP limiter for unauthenticated routes.
- **Done in this iteration:** plan-based limit table in `lib/plans.ts`; limiter reads the plan table. Redis implementation is blocked on an Upstash/Redis URL.

### 3.4 Credits ledger + metering (F4)
- Append-only `credit_ledger(id, user_id, delta, reason, ref_generation_id, balance_after, created_at)`.
- Debit at job start (hold), settle at completion, refund on failure. Never mutate a balance column directly.
- Unit cost table by engine × model tier × units (single icon, pack item, vectorize, animate).
- **Done in this iteration:** credit costs and plan allowances defined in `lib/plans.ts`. The ledger table and Stripe wiring are specified here but not created (needs a DB migration decision and Stripe account).

### 3.5 Observability (F5)
- Request ID on every API response (`X-Request-ID`) and on every log line.
- Structured JSON logs: route, userId, engine, model, units, durationMs, outcome, costUsd.
- Dashboards: success rate, p50/p95 latency, cost per accepted icon, 429 rate, model error rate. Alerts on success rate < 80% or cost spike.
- **Done in this iteration:** `lib/log.ts`, request IDs + timing in `/api/svg`, `/api/health`. Sentry + dashboards need an account.

### 3.6 Safety (F7)
- Replace regex sanitizing with a real sanitizer (DOMPurify with the SVG profile, or a parser-based allowlist: elements, attributes, no external refs, no `style` url()).
- Deduplicate the two `stripUnsafe` implementations into one module and test against an XSS corpus.
- Render untrusted SVG through `<img src=blob:...>` or a sandboxed iframe where interactivity is not needed (images cannot run script).
- Prompt moderation: blocklist for real brands/trademarks and abusive content before spending tokens.
- **Done in this iteration:** tests that document current sanitizer behavior and known gaps. The replacement sanitizer is queued.

### 3.7 Testing & quality gates (F8)
- Unit tests for validator/cleanup/style-token extraction (zero-dependency `node:test` via `tsx`).
- **Golden prompt set:** 50 prompts × 6 styles rendered nightly; compare path count, bounding box centering, stroke consistency; fail CI on regression.
- E2E smoke (Playwright): sign in, generate (mock provider), export.

### 3.8 Delivery
- CI: typecheck, lint, tests on every PR. Preview deployments per branch.
- Versioned Drizzle migrations (`drizzle-kit generate`), applied in the deploy pipeline, never `push` against production.
- Feature flags (env-driven first) for model tiers and marketplace.

## 4. Acceptance criteria for "Foundation done"
- A pack of 8 completes reliably under 2 min with visible per-item progress.
- No SVG body stored in Postgres for new generations; assets served from CDN URLs.
- Any request can be traced from response header to log line to cost.
- A user cannot exceed their plan's allowance, even by racing requests.
- CI blocks a PR that drops the golden-set pass rate.
