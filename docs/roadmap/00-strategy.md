# 00 · Strategy & positioning

> Status tracker: [`/STATE.md`](../../STATE.md). This document is the _why_; the numbered docs are the _how_.

## 1. Where Glyph is today

Glyph is a prompt-to-SVG icon generator (Next.js 16, Better Auth, Drizzle/Postgres, OpenRouter).

| Capability | State |
| --- | --- |
| Single icon, 4 variants (trace engine) | Working |
| Icon pack up to 8 prompts, style tokens carried across items | Working |
| Styles: outline, solid, rounded, sharp, duotone, animated | Working |
| Controls: grid (16/24/32), stroke, padding | Working |
| Export: copy, SVG, PNG | Working |
| History per account, reopen / delete | Working |
| Auth (email + GitHub), per-user rate limits | Working |
| Code engine (LLM writes SVG) as fallback to trace engine | Working |
| Community library, API, billing, teams | **Placeholder / absent** |

## 2. The competitor: QuiverAI (Arrow 2)

Researched from public pages (quiver.ai, docs.quiver.ai, pricing, Arrow 2 blog). **`app.quiver.ai` is login-gated; its in-app layout, colors and typography were not verified.** Treat anything below about their UI as inference.

- **Products:** text → SVG, image → SVG (vectorize), sketch → vector, icon sets, SVG animation, SVG editing. Use-case tabs: Logos (live), Typography (coming soon), Illustrations, Animations.
- **Models:** Arrow 2 (fast, 131k context) and Arrow 2 Telos (most capable, ~1M context). Both: SVG/text/image in, SVG out, 65k max output.
- **Claims:** fewer, more precise control points; respects spacing and alignment; reference-based variations that keep palette and shape language; micro-animation of existing shapes.
- **Surface area:** web app (Create / Discover / Library), API (`/v1`, sandbox keys, SSE), Node SDK, AI-SDK provider, CLI (`npx quiverai add`, installs creations as React components), MCP server, Cursor/Codex plugins.
- **Pricing:** app plans Go $8 / Plus $20 / Pro $40 per month with weekly usage that resets Monday UTC, no rollover; Enterprise custom. API per-token ($4/$20 per 1M in/out for Arrow 2; $6/$30 for Telos). Prepaid credits, 1 credit = $0.01, volume discounts up to 20%.
- **No free tier found.** (Worth re-checking before we decide ours.)

## 3. Honest assessment

1. **We cannot out-model them head-on.** Arrow is a purpose-trained vector model. Glyph orchestrates third-party models plus a raster-trace pipeline. Competing on "general vector generation quality" is a losing fight for a small team.
2. **We can out-product them on a narrow wedge.** Quiver's emphasis is logos/illustrations/animation. Nothing public says they own _developer-grade icon systems_: consistent sets that install like a package and live in a codebase.
3. **The moat is data + workflow, not weights** (at first): style-locked Brand Kits, installable packs, a marketplace with supply, and a corpus of accepted generations that can later train a small model.

## 4. Wedge: "your icon system, as a package"

> Type what you need. Get a set that looks like one designer drew it, matches your brand, and drops into your repo with one command.

Target users, in priority order:
1. **Indie devs / startups** who need 30–100 icons that don't look like stock Lucide.
2. **Design-system teams** who need to extend an existing set in the same style.
3. **Agencies / template sellers** who want to publish and sell packs (marketplace supply side).

Non-goals (for now): photoreal imagery, full illustration scenes, a general vector editor (Figma/Illustrator), print workflows.

## 5. Success metrics

| Stage | Metric | Target |
| --- | --- | --- |
| Quality | Share of generations where the user keeps variant ≥1 and exports | > 55% |
| Quality | Auto-QA pass rate at 16px before showing the user | > 85% |
| Activation | Visitors who generate within first session | > 40% |
| Retention | Week-4 retained generators | > 20% |
| Unit economics | Median cost per accepted icon | < $0.02 |
| Marketplace | Published packs with ≥1 sale (30 d after launch) | > 25 |

## 6. Principles

- **Style consistency beats single-icon wow.** A set of 40 matching icons is worth more than one gorgeous one.
- **Ship the output, not just the preview.** Every feature should shorten the path from prompt to production code.
- **Cost is a product constraint.** Cache, plan, and validate deterministically before spending tokens (already the philosophy of `docs/engine/GLYPH_ENGINE.md`).
- **Never claim what we haven't built.** UI shows roadmap items as roadmap (the "On the roadmap" row does this today).

## 7. Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Third-party image/LLM model price or policy change | Margin / outage | Multi-provider routing (OpenRouter), per-tier model config, cache |
| Quality plateau on complex subjects | Churn | Auto-QA loop, curated recipes, Pro tier, later fine-tune |
| Marketplace cold start | No supply | Seed with official packs; invite creators; rev-share |
| IP / copyright on generated icons | Legal | Clear license, brand/trademark prompt filter, takedown flow |
| Name "Glyph" is generic and likely contested | Brand | Trademark search before launch spend |
| Abuse (free-tier farming) | Cost | Auth required, per-account + IP limits, credits ledger |
