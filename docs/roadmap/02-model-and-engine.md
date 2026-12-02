# 02 · Model & engine quality

Honest framing: **Glyph does not have its own foundation model.** It orchestrates models (see `docs/engine/GLYPH_ENGINE.md` and `docs/engine/TRACE_ENGINE.md`). "Improving the model" therefore means improving the _system_ around models, then eventually owning a small specialized one.

## 1. Current pipeline

- **Trace engine (default):** image model draws a binarized sheet → slice → local vectorize → SVGO → 4 variants. Cached by prompt key.
- **Code engine (fallback):** classify (heuristic) → visual plan (curated subject DB or cheap LLM) → LLM writes SVG → validate/repair → optional deterministic animation → SVGO.
- Packs: first icon establishes style tokens (`extractStyleTokens`), the rest are generated with those tokens at concurrency 3.

Strengths: cheap, deterministic repair, good caching. Weaknesses: quality ceiling set by third-party models; no feedback loop; no way to match _an existing_ icon family.

## 2. Improvement tracks

### 2.1 Model tiers (near-term)
| Tier | Intent | Implementation |
| --- | --- | --- |
| Glyph 1 | Fast, cheap, default | Current default models |
| Glyph 1 Pro | Hardest briefs, best consistency | Stronger planner + generator, 2-pass refine, more variants, QA gate on |
| Glyph 1 Draft (optional) | Instant previews | Curated subject DB + cached traces only |

- Tier → model mapping lives in config (`lib/plans.ts` / env), never in the client. The composer already shows the selector; "Pro" is disabled until the tier is wired.
- Credit cost is per tier (Pro costs more); see `06-business-model.md`.

### 2.2 Style lock / Brand Kit (differentiator)
A **style spec** captured once and applied to every generation:
```
{ grid: 24, stroke: 1.5, cap: round, join: round, cornerRadius: 2,
  fill: none|duotone, palette: [...], padding: 2, "optical" rules }
```
- Derive a spec from: user settings, an existing icon (parsed), or a pack's first icon (already partly done via `extractStyleTokens`).
- Enforce deterministically after generation (normalize stroke, caps, joins, grid snap) so consistency does not depend on the model obeying a prompt.
- Persist per user/team as a **Brand Kit**; selectable in the composer; used by marketplace packs so extensions match.

### 2.3 Reference-driven generation
- Upload 1–5 reference icons (SVG or PNG). SVG: parse style spec exactly. PNG: vectorize then parse.
- Inject spec + one rendered reference into the plan stage. Output must pass a style-distance check (stroke, density, corner radius, fill rule).

### 2.4 Auto-QA loop
Render each candidate (resvg/sharp), then score:
1. **Legibility at 16px:** rasterize at 16 and 24, compare against 128px downscale (SSIM or edge-overlap).
2. **Centering:** bounding box center vs. viewBox center, tolerance 0.5 units.
3. **Padding:** min margin ≥ configured padding.
4. **Stroke consistency:** variance of stroke widths across elements.
5. **Complexity:** node count / path length cap per grid size.
6. **Style distance** to the Brand Kit spec.

Policy: auto-regenerate up to N failing candidates before showing results; surface a quality badge and "why" on hover. Log scores to build the golden set.

### 2.5 Subject library & retrieval
- Grow curated recipes (`lib/glyph/subjects.ts`, `examples.ts`) from accepted generations: embed prompts, retrieve nearest recipe, inject as few-shot. Cheaper and better than blank-slate planning.
- Handle brand names safely (render as generic glyph, not the trademarked mark) via policy list.

### 2.6 Editing & animation as model tasks
- **Prompt editing:** "thinner stroke", "add a notification dot". Inputs: current SVG + instruction → patch (prefer structured edits over full rewrite; validate result is still the same family).
- **Animate existing SVG:** deterministic presets first (draw-on, pulse, spin, bounce, morph-lite) applied to groups/paths; LLM-authored keyframes only for custom requests. Always respect `prefers-reduced-motion`.

### 2.7 Own a small model (long-term moat)
Data we can legitimately collect (with consent in ToS): prompt, style spec, all variants, which one the user kept, edits made after export, QA scores.
- Phase A: preference data → rerank variants (cheap classifier).
- Phase B: distill a small LLM / adapter for SVG path generation conditioned on style spec, fine-tuned on accepted outputs.
- Phase C: self-hosted inference for the free tier to cut cost.
Do not start until ≥50k accepted generations and a stable eval set exist.

## 3. Evaluation harness (required before any of the above)
- **Golden set:** 100 prompts across categories (UI, objects, animals, brands-as-generic, actions) × styles.
- **Automated metrics:** the QA scores above, valid-XML rate, path count, bytes after SVGO.
- **Human eval:** blind A/B vs. previous build and vs. a reference set; weekly sample of 50.
- **Regression policy:** no merge that lowers pass rate on golden set by >2 points without sign-off.

## 4. Cost controls
- Cache hit path costs $0; track hit rate per day.
- Cheap models for planning; strong models only for Pro or after QA failure.
- Hard per-request token ceilings; abort and refund on repeated invalid output.
- Log `costUsd` per generation (field exists) and aggregate per user/plan.

## 5. Risks
- Image-model drift changes trace output silently → golden set catches it.
- Over-constraining style makes outputs bland → keep "variation strength" control.
- QA loop multiplies cost → cap retries, cache failures, measure accepted-icon cost not per-call cost.
