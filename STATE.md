# STATE

Living tracker for taking Glyph from a prompt-to-SVG icon tool to a marketplace-grade platform.
Analysis lives in [`docs/roadmap/`](docs/roadmap/00-strategy.md). Update this file whenever work lands.

_Last updated: 2026-12-02 (UI rebuild + QA ranking)_

Legend: ✅ done · 🟡 partly done · ⛔ blocked (needs an account/decision from you) · ⬜ not started

---

## 0. Run it

```bash
npm run dev          # http://localhost:3000
npm test             # tsx --test tests/*.test.ts  (21 tests)
npm run typecheck
curl localhost:3000/api/health
```

## 1. Shipped

### Latest: Logo mode, drawing-cursor loader, wider workspace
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
| F7 | Real SVG sanitizer, single module | ⬜ | **Confirmed bug** (see §5). Highest-priority safe-to-do-now item |
| F8 | Tests + golden-prompt harness | 🟡 | Unit tests done; golden set + CI not started |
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

0. **Run `npm run db:push`** to create the Library tables (additive: `community_post`, `community_like`, `community_comment`). I did not touch your database. Also `bun.lock` still lists lucide-react; run `bun install` if you use bun.

1. **Queue provider** (Inngest, Trigger.dev, QStash)?
2. **Object storage** (Cloudflare R2 recommended: no egress fees)?
3. **Stripe account** and whether to start with subscriptions or API credits first.
4. **Name**: "Glyph" is generic; run a trademark/domain search before marketing spend.
5. **Free tier policy**: Quiver shows no free tier; ours is proposed at 60 credits/month.
6. **Branch/commit workflow** for this repo (nothing is committed yet).

## 5. Known issues

- **Stroke control removed from the UI on purpose.** The default trace engine produces filled shapes, so a stroke slider did nothing. It returns when outline (centerline) output exists (doc 08 §2.5).
- QA scores are not persisted; history items opened from the library show no score (needs a column or metadata).
- The Pro model tier is displayed disabled ("Pro · soon").
- Mobile verified at 500px in a headless browser; check a real 390px device or devtools.
- `/dev-preview` (dev-only visual harness) 404s in production.

- **Sanitizer bypass (F7, confirmed by test):** regex stripping lets `<scr<script></script>ipt>` through; the output still contains `<script`. Rendered via `dangerouslySetInnerHTML` in the stage and history. A CSP exists (`script-src 'self' 'unsafe-inline' 'unsafe-eval'`) but allows inline script, so it does not mitigate this. Two divergent `stripUnsafe` copies (`lib/glyph/validator.ts` fuller, `lib/svg-cleanup.ts` minimal).
- `/library` (Discover) is still a placeholder page using the old header style.
- Nothing is committed yet (two sessions of changes in the working tree).

## 6. Competitor notes (QuiverAI)
Public pages reviewed 2026-12-02. `app.quiver.ai` is login-gated; its in-app layout and visual style were **not** verified. See doc 00 §2.

## 7. Suggested next session
0. Commit this work (see work-habits: branch `feat/workbench-ui`, CHANGELOG already updated).
1. F7: replace regex sanitizer with a parser-based allowlist (+ flip the known-gap test).
2. React exporter + pack zip + manifest, and a "React" button in the inspector.
3. Brand Kit v1 (style spec, deterministic normalization, saved kits).
