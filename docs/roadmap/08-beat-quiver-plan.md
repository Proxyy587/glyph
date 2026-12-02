# 08 · The plan to beat QuiverAI

> One page of intent, then the work. Companion to `00-strategy.md` (why), `STATE.md` (status) and `docs/DESIGN.md` (UI).
> Quiver facts come from their public pages (Dec 2026). Their in-app UI is login-gated and **not verified**. Where we say "better", it is a bet we must prove with the metrics in §6, not a claim.

## 1. The bet

We do not win by being a smaller Arrow. We win on the three things the brief names: **icon quality, cost/performance, and UI/UX**, aimed at one customer, a developer or designer who needs a *consistent icon system* to ship.

| Pillar | Quiver's public position | Glyph's angle | How we prove it |
| --- | --- | --- | --- |
| **Icon quality** | Trained vector model; claims fewer control points, good spacing | Pipeline that *guarantees* grid, padding, stroke consistency, and verifies legibility at 16px, then ranks | QA score distribution, blind A/B vs Arrow output on the same 100 prompts |
| **Cost / performance** | Per-token API ($4/$20 per 1M in/out), usage-based plans | 1 paid image → 4 variants (already), cache first, deterministic QA ($0), cheap planner only when needed | Cost per *accepted* icon; p50/p95 time to first icon |
| **UI / UX** | Create / Discover / Library; prompt-first | Workbench built for icons: keylines, size check, React export, shortcuts, packs as first-class | Time-to-first-export, task success in 5-user tests, Lighthouse/INP |

## 2. Quality: what "massively great" means, measurably

An icon is good when it is **recognizable at 16px, optically centered, consistent with its siblings, and light**. We turn that into numbers and enforce it.

### Already shipped
- `lib/glyph/qa.ts`: renders each variant and scores coverage, blob count, thin-feature loss at small size, centering, edge margin, and node count. Variants are **ranked best-first**; the UI shows a *Best* tag and score. Tested (`tests/qa.test.ts`).
- Trace pipeline already normalizes each cell to a padded square before vectorizing.

### Next, in order of leverage
1. **QA gate with auto-retry.** If the best variant scores < 70, re-roll once (cache-busted) before showing results. Cost: ≤ 1 extra image on weak prompts only. Target: median best-score ≥ 88.
2. **Grid snapping + node reduction.** Post-process traced paths: snap anchor points to a 0.25-unit grid, merge collinear segments, round to 2 decimals → fewer nodes, crisper at 16px, smaller files. (Target: −30% bytes at equal QA.)
3. **Optical corrections.** Compensate visual weight (circles overshoot squares by ~3%); re-center on *ink centroid* rather than bbox when they disagree by > 0.3 units.
4. **Style spec / Brand Kit.** Capture stroke, caps/joins, radius, fill mode once; normalize every output to it deterministically. This is the "set that looks like one designer drew it" feature Quiver does not advertise.
5. **Stroke/outline output, not only filled traces.** Today the default engine traces filled shapes. Add a centerline pass for outline styles so users get real editable strokes (`stroke-width`, `stroke-linecap`) and the Stroke control becomes meaningful.
6. **Pack consistency score.** For sets, score style distance between siblings and regenerate outliers.
7. **Golden set + CI.** 100 prompts × 6 styles, nightly, fail on regression > 2 pts.
8. **Preference data → reranker → small model** (doc 02 §2.7), only after ≥ 50k accepted generations.

## 3. Cost and performance

| Lever | Status | Effect |
| --- | --- | --- |
| One image → 4 variants | ✅ | ~4× cheaper per variant than one call each |
| Shared sheet cache (`glyph_trace_cache`) | ✅ | repeat prompts cost $0 |
| Deterministic QA/ranking | ✅ | better results with no extra model spend |
| Cheap planner/describer model | ✅ | pennies per call |
| Semantic cache (embed prompt → nearest cached sheet) | ⬜ | "rocket" vs "a rocket ship" share one result |
| Curated instant recipes for top ~300 subjects | ⬜ | 0-cost, sub-second for the most common prompts |
| Job queue + streaming (cards appear as they finish) | ⛔ needs provider | no timeouts; perceived speed |
| Object storage + CDN for assets | ⛔ needs provider | smaller DB rows, instant history |
| Model tiering (cheap default, Pro on demand/after QA fail) | ⬜ | margin protection |
| Per-request cost logging → dashboards | 🟡 logs exist | find the expensive 5% of prompts |

**Performance budgets (enforced in CI later):** LCP < 1.5 s on the create page; INP < 100 ms; first-load JS for `/` < 180 KB gz; time-to-first-icon p50 < 12 s cold, < 1 s cached; no layout shift when results arrive (stage reserves height; skeletons mirror final layout).

## 4. UI / UX plan

Done (see `docs/DESIGN.md`): framed workbench, compose / stage / library regions, style tiles with live glyphs, canvas with keylines and backgrounds, QA-ranked variations with keyboard 1-4, size check on dark+light, export bar incl. **React component**, ASCII working loader, empty/error states, mobile tab bar, motion tokens, reduced-motion.

Next:
1. **Streaming results**: tiles fill as each variant/pack item lands (needs queue).
2. **Compare mode**: two variants side by side at 24px and 48px.
3. **Edit by prompt** on the canvas ("thinner", "add a dot") with undo/redo.
4. **Command palette (⌘K)**: new, switch style, open library, export.
5. **Library upgrades**: search, multi-select, projects, restore deleted.
6. **Onboarding**: instant first result from cache on a sample prompt so a new user sees quality in < 2 s.
7. **Light theme + tokenized colors** (tokens already centralized in `--g-*`).
8. **Visual regression baseline**: Playwright at 1440×900 and 390×844, diffed in CI (`docs/design/baseline/`).
9. **Accessibility pass**: screen-reader announcements for generation progress, contrast script per theme.

## 5. Product surface that makes it a platform
Order matters; each unlocks the next. Detail in docs 03–06.
1. Exports: React ✅ → Vue/Svelte/Solid, sprite, web component, zip + manifest.
2. Brand Kit, Vectorize, model tiers (P0 bundle).
3. CLI + CDN embeds + public API + MCP (distribution).
4. Discover + pack pages + remix (acquisition via SEO).
5. Paid packs and payouts (marketplace).

## 6. Metrics that decide whether we are better

| Metric | Today | Target (90 d) | Measured by |
| --- | --- | --- | --- |
| Median best-variant QA score | unmeasured in prod | ≥ 88 | `scores` logged per generation |
| Blind preference vs Arrow on 100 prompts | not run | ≥ 50% prefer Glyph on icon prompts | weekly 50-sample human eval |
| Cost per accepted icon | unmeasured | < $0.02 | `cost_usd` ÷ accepted |
| p50 time to first icon (cold / cached) | unmeasured | < 12 s / < 1 s | request timing (`Server-Timing`) |
| Time to first export for a new user | unmeasured | < 90 s | analytics funnel |
| INP / LCP on `/` | unmeasured | < 100 ms / < 1.5 s | Lighthouse CI |

Unmeasured means we do not have the data yet. The first job is instrumenting these.

## 7. 90-day sequence

| Weeks | Focus | Exit criteria |
| --- | --- | --- |
| 1–2 | Measure and harden: log QA scores, golden set v1, replace sanitizer, CI | Dashboard shows QA/cost/latency; sanitizer test flipped green |
| 3–4 | Quality v2: QA gate + retry, grid snap, node reduction, centroid centering | Median score ≥ 85; bytes −25% |
| 5–6 | Brand Kit + stroke (centerline) output + model tiers | A 12-icon set passes style-distance check |
| 7–8 | Vectorize + more exporters + zip/manifest | Image → SVG in the app; Vue/Svelte/sprite exports |
| 9–10 | Queue + streaming + storage/CDN (needs accounts) | 8-icon set streams in < 40 s with no timeouts |
| 11–12 | CLI, API keys, public pack pages, Discover | First external users install a pack via CLI |

## 8. What we will not do
- Chase logos, illustrations or typography before icons are best-in-class.
- Claim parity with Arrow's model. We compare outputs, then publish the numbers.
- Add features without a metric and a finished state set (empty/loading/error).
