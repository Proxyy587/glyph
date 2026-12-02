# STATE

Living tracker for taking Glyph from a prompt-to-SVG icon tool to a marketplace-grade platform.
Analysis lives in [`docs/roadmap/`](docs/roadmap/00-strategy.md). Update this file whenever work lands.

_Last updated: 2026-12-02 (production hardening)_

Legend: ✅ done · 🟡 partly done · ⛔ blocked (needs an account/decision from you) · ⬜ not started

---

## 0. Run it

```bash
npm run dev          # http://localhost:3000
npm test             # unit tests (DB/e2e suites skip unless opted in)
npm run check        # typecheck + lint + tests
npm run test:db      # real-SQL community tests (throwaway users, cleaned up)
npm run test:e2e     # HTTP flow vs a running server (throwaway account, cleaned up)
npm run typecheck
curl localhost:3000/api/health
```

## 1. Shipped

### Latest: production hardening (community live, sanitizer, moderation)
- **Database pushed.** `community_post/like/comment/report` + indexes exist; existing data untouched (verified). `/api/health` reports `communityTables: true`.
- **Library is live end to end.** Verified by `npm run test:db` (real SQL: trending, search, mine, report-hiding, constraints, cascade) and `npm run test:e2e` (real HTTP session: sign-up → share → like → comment → report → unpublish, then deleted; nothing persists).
- **F7 fixed: allowlist SVG sanitizer** (`lib/svg/sanitize.ts`, 40 attack/regression tests incl. the old nested-tag bypass). Applied to model output, legacy cleaner, every render path, and on publish.
- **Moderation:** Report button (spam / inappropriate / copyright / other); post auto-hides from the feed after 3 distinct reporters (author still sees it). Reports in `community_report`.
- **Security:** CSRF origin check on all community writes; CSP drops `unsafe-eval` in production, allows GitHub/Google avatars, adds `upgrade-insecure-requests`; `app/error.tsx`, `global-error.tsx`, `not-found.tsx`.
- **Ops:** GitHub Actions CI (typecheck, lint, tests, build), `npm run check`, `.env.example` now tracked, README rewritten for deploy, `bun.lock` synced.
- **Verified in a production build** (`next build` + `next start`): pages 200, `/dev-preview` 404, HSTS/CSP headers, all write routes 401 without a session, forged Origin 403.

### Earlier: Logo mode, drawing-cursor loader, wider workspace
- **Logos:** `Logo` tab in Create. Pipeline in `docs/engine/LOGO_ENGINE.md`: brief → 4 concepts → 1 colour sheet (cached) → local colour trace (background removal, palette cleanup, fringe removal, smoothing, vtracer Cutout) → QA rank. Offline-tested on synthetic degraded sheets; **not yet run on a live image model** (needs a budget decision + a golden set to tune thresholds).
- **Loader:** a cursor draws (sketch → trace with anchor points → fill); sets draw a grid.
- **Width:** frame 1360 → 1760px.
- **Open for logos:** wordmark/text composition from real font outlines, knockout holes, per-colour recolouring, a stronger `GLYPH_LOGO_IMAGE_MODEL`, golden set of real sheets.

### Earlier: Library (community), custom icons, History|Stage|Create layout
- **Library** at `/library`: feed, post dialog, likes, comments, remix, publish (`Share`). Backend + UI done; **needs `npm run db:push`** to create 3 tables (not run on your database). Until then the page shows a "not set up" card.
- **Custom icon set** (50 icons, `components/icons`), lucide removed; review sheet `/dev-preview/icons`.
- **Create screen** swapped: History left, Create fields right.
- Specs: `docs/DESIGN.md` §10 icons, §11 Library.

### Earlier: richer layout restored, no pattern grounds
Feedback: declutter pass was too simple, dotted grids look like AI slop. Back to the three-region workbench (compose / stage / library) with flat grounds. Rules recorded in `docs/DESIGN.md` §2 so this is not undone by accident.

### Workbench rebuild (earlier today)
Rebuilt the UI on Glyph's original framed theme with a strict three-region grid (compose / stage / library), per `docs/DESIGN.md` and the copied `quiet-ui-taste` skill. Verified by screenshots at desktop and phone widths (`docs/design/baseline/`).

| Area | What | Where |
| --- | --- | --- |
| Layout | Header + 320px compose + flexible stage + 300px library + status bar; ladder rails ≥1280; mobile 3-tab bar | `components/generator/workspace.tsx`, `components/shell/*` |
| Compose | Segmented mode, prompt/pack input with counters, **style tiles with live glyph samples**, model selector, grid + padding, pinned Generate | `components/generator/compose-panel.tsx`, `style-picker.tsx` |
| Stage | Keyline canvas (guides, bg, zoom/pan), Preview/Code, QA-ranked variations (1–4 keys), size check on dark+light, export bar (SVG/React/PNG) | `components/generator/stage.tsx` and siblings |
| States | Empty (with examples), loading (ASCII loader + working bar), error notice, pack partial/failed cells | `empty-stage.tsx`, `stage.tsx`, `pack-view.tsx` |
| Motion | Tokens + one pattern per kind, reduced-motion | `app/globals.css` |
| Quality | Deterministic QA scorer, variants ranked best-first, scores returned by API and shown in UI | `lib/glyph/qa.ts`, `lib/glyph/trace/index.ts` |
| Export | React component exporter + tests | `lib/export/react.ts` |
| Skills | quiet-ui-taste, ship-loop, work-habits, grill-me, skill-vetting copied in | `.claude/skills/` |
| Docs | `docs/README.md` index, `DESIGN.md`, `roadmap/08-beat-quiver-plan.md`, baseline shots | `docs/` |

### Earlier

| Area | What | Where |
| --- | --- | --- |
| UI redesign | Nav rail, "What do you want to create?" hero, composer (mode / style / model / fine-tune), ideas to try, canvas + inspector, Library slide-over | `components/app-rail.tsx`, `composer.tsx`, `stage.tsx`, `generator-layout.tsx` |
| State | `resetWorkspace()` in generator context; empty default prompt | `contexts/svg-generator-context.tsx` |
| Roadmap docs | Strategy, foundation, model, product, distribution, marketplace, business, UX | `docs/roadmap/00–07` |
| Plans & credits config | Plan limits and credit cost table, single source of truth | `lib/plans.ts` |
| Rate limiter | Reads limits from the plan (behaviour unchanged for Free) | `lib/rate-limit.ts` |
| Observability (basic) | Structured JSON logs, `X-Request-ID` + `Server-Timing` on `/api/svg` | `lib/log.ts`, `app/api/svg/route.ts` |
| Health endpoint | DB + key presence, no secrets | `app/api/health/route.ts` |
| Tests | validator, animation, style tokens, plans, QA scoring, React export (21 passing) | `tests/` |
| Fix | Removed stray `w` before `"use client"` that broke compilation | `components/ui/dropdown-menu.tsx` |

## 2. Foundation (doc 01)

| # | Item | Status | Notes |
| --- | --- | --- | --- |
| F1 | Job queue + streaming progress | ⛔ | Pick provider: Inngest / Trigger.dev / QStash |
| F2 | Object storage + CDN for SVG/PNG | ⛔ | Needs R2/S3 bucket + keys |
| F3 | Redis rate limiter, per-IP limits | 🟡 | Plan-based limits done; Redis impl needs Upstash/Redis URL |
| F4 | Credits ledger + Stripe | 🟡 | Costs/plans defined; ledger table + Stripe need migration decision and Stripe account |
| F5 | Observability | 🟡 | Logs + request IDs + health done; Sentry/dashboards/alerts need accounts |
| F6 | Move trace cache images out of Postgres | ⬜ | Depends on F2 |
| F7 | Real SVG sanitizer, single module | ✅ | `lib/svg/sanitize.ts`; old regex strippers removed |
| F8 | Tests + golden-prompt harness | 🟡 | 73 tests + opt-in DB and e2e tests; CI added; golden set of real prompts not started |
| F9 | Versioned migrations in deploy pipeline | ⬜ | |
| F10 | Verify `.env` is untracked, rotate leaked keys | ✅ | `.env` is git-ignored and has no commit history, so nothing leaked via git. Keys exist only locally |

## 3. Features left (by priority)

### P0
- ⬜ Model tiers wired end to end (selector UI exists; "Pro" disabled) — doc 02 §2.1
- ⬜ Brand Kit / style lock — doc 02 §2.2, doc 03 §2.2 (**our wedge**)
- ⬜ Vectorize (image → SVG) UI + endpoint; trace engine already exists — doc 03 §2.1
- 🟡 React component export ✅ (single icon); pack zip + manifest + Vue/Svelte/sprite ⬜ — doc 04 §1

### P1
- 🟡 Auto-QA: scoring + ranking ✅; auto-retry gate, pack consistency, golden set ⬜ — doc 02 §2.4, doc 08 §2
- ⬜ Reference-driven generation — doc 02 §2.3
- ⬜ Pack upgrades: up to 48 icons, per-card regenerate, naming — doc 03 §2.3
- ⬜ Edit-by-prompt, animation presets — doc 03 §2.4, §2.6
- ⬜ Sprite, web component, CDN embeds, CLI — doc 04
- ⬜ Public API + keys + SDK + MCP server — doc 04 §5–6
- ⬜ Discover feed, pack pages, remix, collections — doc 05
- ⬜ Projects and version history — doc 03 §2.8
- 🟡 UI: tokens centralized (`--g-*`) and mobile tabs ✅; light theme, ⌘K palette, compare mode ⬜ — doc 07, doc 08 §4

### P2+
- ⬜ Paid packs + Stripe Connect payouts — doc 05 §6
- ⬜ Figma plugin, VS Code extension — doc 04 §4
- ⬜ Logos, illustrations, typography — doc 03 §2.10
- ⬜ Own small model (needs ≥50k accepted generations) — doc 02 §2.7

## 4. Decisions needed from you


1. **Queue provider** (Inngest, Trigger.dev, QStash)?
2. **Object storage** (Cloudflare R2 recommended: no egress fees)?
3. **Stripe account** and whether to start with subscriptions or API credits first.
4. **Name**: "Glyph" is generic; run a trademark/domain search before marketing spend.
5. **Free tier policy**: Quiver shows no free tier; ours is proposed at 60 credits/month.
6. **Branch/commit workflow** for this repo (nothing is committed yet).

## 5. Before / at launch (needs you, not code)

1. **Production env:** `BETTER_AUTH_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` must all be the **public https URL**. Your `.env` has `BETTER_AUTH_URL=http://localhost:3000` and `NEXT_PUBLIC_APP_URL=http://glyph.abhijee.com` (http). With those, sign-in redirects, OAuth callbacks, sitemap and canonical URLs will be wrong in production.
2. **GitHub OAuth app:** callback `{BETTER_AUTH_URL}/api/auth/callback/github`.
3. **Run `npm run db:push`** against the *production* database (the push I ran used the DB in your local `.env`; if that is also production, you are done).
4. **Logos on a live image model:** pipeline is tested offline only. Run ~20 real prompts, tune thresholds, pick `GLYPH_LOGO_IMAGE_MODEL`.
5. **Legal/UX copy:** Terms/Privacy pages and a content policy for shared work (reporting exists; no policy page yet).

## 6. Known limitations (accepted for launch)
- CSP still allows `'unsafe-inline'` scripts (Next bootstrap); a nonce setup would tighten it.
- Moderation is report + auto-hide; reviewing reports is done in SQL (no admin UI).
- Generation runs in one request (≤60 s); queue/streaming, object storage, Redis rate limiting and billing remain on the roadmap (doc 01).
- Rate limits are counted from the DB, fine at launch scale.
- `docs/engine/TRACE_ENGINE.md` is in `.gitignore` (by your earlier rule) so it is not in git.

## 7. Known issues

- **Stroke control removed from the UI on purpose.** The default trace engine produces filled shapes, so a stroke slider did nothing. It returns when outline (centerline) output exists (doc 08 §2.5).
- QA scores are not persisted; history items opened from the library show no score (needs a column or metadata).
- The Pro model tier is displayed disabled ("Pro · soon").
- Mobile verified at 500px in a headless browser; check a real 390px device or devtools.
- `/dev-preview` (dev-only visual harness) 404s in production.

- ~~Sanitizer bypass (F7)~~ fixed; see Latest.
- `/library` (Discover) is still a placeholder page using the old header style.
- Nothing is committed yet (two sessions of changes in the working tree).

## 8. Competitor notes (QuiverAI)
Public pages reviewed 2026-12-02. `app.quiver.ai` is login-gated; its in-app layout and visual style were **not** verified. See doc 00 §2.

## 9. Suggested next session
1. Fix the production env URLs (§5.1) and deploy; run `/api/health`.
2. Run ~20 real logo prompts, tune `lib/glyph/logo/*` thresholds, choose `GLYPH_LOGO_IMAGE_MODEL`.
3. Brand Kit v1 (style spec) and Vectorize, per `docs/roadmap/08-beat-quiver-plan.md`.
