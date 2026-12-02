# Logo engine: image → colour trace

Same strategy as the icon trace engine (`TRACE_ENGINE.md`): **one paid image, everything after is local and free**. Logos add colour handling, which is where most of the work is.

```
brief ─► describe (cheap LLM, ~$0.0003)  4 distinct logo concepts
      ─► sheet     (1 image, cached)     2×2 colour sheet on white
      ─► per cell  (local, ~190 ms each)
           foreground mask (distance from median border colour)
           → drop specks / frames / grid lines, flag clipped
           → matte on pure white, crop, fit to padded square, lanczos upscale to 768²
           → quantise (sharp palette) → merge near colours → snap to flat palette
           → majority filter (kills thin anti-aliasing bands)
           → drop colours with no solid core (fringe)      ← the quality-critical step
           → soft-vote smoothing (blur each colour mask, argmax)
           → colour trace (vtracer, Cutout) → drop the white matte path → SVGO
      ─► QA score + rank best-first (kind "logo")
```

## Why each step exists (found by testing, not guessed)
| Problem seen | Cause | Fix |
| --- | --- | --- |
| Full-canvas coloured rectangle + blended layers (`#dd7d3a`) | vtracer **Stacked** mode invents layers | Use **Cutout**: emits only real flat regions |
| 34 KB SVG for a circle with a triangle | anti-aliasing/JPEG shades each became a path | palette merge + majority filter + core test → 7 KB |
| Thin dark ring around shapes on dark backgrounds | fringe colour survived as its own palette entry | keep a colour only if ≥20% of its pixels sit in a solid 7×7 block |
| Wobbly circle edge | JPEG noise at the boundary | soft-vote smoothing (σ≈2.2 px) |
| White background baked in | matte is a path too | drop the near-white path covering ≥90% of the canvas |

Interior white shapes (a white triangle inside an orange disc) stay as white fills, not transparent holes. Good enough for most logos; true knockouts are a later refinement.

## Controls
- **Style:** minimal · geometric · emblem · mascot · abstract · monogram (prompt clause + concept briefing).
- **Colours:** Auto (up to 5) or exactly 1–5 (white matte excluded).
- **Padding:** outer margin, same 24-grid scale as icons.

## Model choice
`GLYPH_LOGO_IMAGE_MODEL` overrides the image model for logos only (falls back to `GLYPH_IMAGE_MODEL`). Logos are far more sensitive to the image model than icons are: a stronger model is the single biggest quality lever. Set it deliberately and compare outputs with the golden set.

## Cost
One image per request (4 concepts), cached by brief+style+colours. Re-generate moves to the next roll. Local work is CPU only (~0.8 s per request for four cells). Credit cost in `lib/plans.ts` (`logo`: 8 credits Glyph 1).

## Verified vs not verified
- ✅ Offline tests (`tests/logo-trace.test.ts`) on a synthetic 2×2 sheet of four coloured logos, JPEG-degraded to mimic model output: all cells trace, brand colours survive, noise adds no extra colours, matte removed (corner pixel transparent), colour cap honoured, QA ≥ 70.
- ❌ **Not yet run against a live image model.** Real output (shading, text artefacts, off-white backgrounds, gradients) will need threshold tuning on a golden set of real sheets. That is the next job, and it needs an API budget decision.

## Known limits
- **No text.** Image models garble lettering, so the prompt forbids it (monogram excepted). Wordmarks should be composed from real font outlines on top of a traced symbol (planned).
- Gradients and shadows are flattened to the nearest flat colours by design.
- No knockout holes (see above); no per-region recolouring UI yet.
