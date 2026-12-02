# Glyph docs

| Path | What | Read when |
| --- | --- | --- |
| [`/STATE.md`](../STATE.md) | Living status: shipped, left, blocked, decisions | Start of every session |
| [`DESIGN.md`](DESIGN.md) | UI source of truth: theme, layout, tokens, motion, states | Touching any UI |
| [`roadmap/`](roadmap) | Strategy and detailed analysis, `00`–`08` | Planning |
| [`roadmap/08-beat-quiver-plan.md`](roadmap/08-beat-quiver-plan.md) | The plan to beat QuiverAI, with metrics and a 90-day sequence | Prioritising |
| [`engine/`](engine) | How generation works (`GLYPH_ENGINE.md`, `TRACE_ENGINE.md`) | Touching `lib/glyph/*` |
| [`design/baseline/`](design/baseline) | Approved screenshots for visual diffing | Before/after UI changes |
| [`WORKFLOW.md`](WORKFLOW.md) | Idea → shipped workflow from skills-kit | Starting new work |

## Code layout

```
app/                     routes (page.tsx renders the workspace; api/svg is the generator)
components/
  generator/             the workbench: compose-panel, stage, canvas-view, variant-strip,
                         size-check, export-bar, pack-view, empty-stage, loaders, style-picker
  shell/                 frame chrome: workspace-header, status-bar, ladder-rail
  history/               library panel (right column)
  widgets/ auth/ cards/  account + sign-in pieces
  ui/                    primitives (shadcn) + segmented, kbd-hint
contexts/                svg-generator-context (single source of UI state)
hooks/                   use-hotkeys, use-mobile
lib/
  glyph/                 engine: planner, generator, validator, qa (scoring), trace/
  export/                pure exporters (react.ts); more to come
  plans.ts log.ts        plan/credit config, structured logging
tests/                   node:test via tsx (npm test)
.claude/skills/          project skills copied from ~/Developer/skills-kit
```

## Project skills (`.claude/skills/`)
Copied from `~/Developer/skills-kit` (copies, not symlinks, so this repo is self-contained): `quiet-ui-taste` (UI craft), `ship-loop` (spec → tickets → verify), `work-habits` (git + reports), `grill-me`, `skill-vetting`. Glyph's own `docs/DESIGN.md` overrides the skill defaults where they differ.
