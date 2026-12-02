# 03 · Product features

Priority: **P0** build next · **P1** needed for market fit · **P2** differentiation later.

## 1. Feature matrix vs. QuiverAI

| Feature | Glyph today | Quiver (public pages) | Priority |
| --- | --- | --- | --- |
| Text → SVG icon | ✅ | ✅ | — |
| Icon set / pack | ✅ (≤8) | ✅ | P1 raise limit, per-item regen |
| Image → SVG (vectorize) | ⚙ engine exists, no UI | ✅ | **P0** |
| Sketch → vector | ❌ | ✅ | P2 |
| Reference-based generation | ❌ | ✅ | P1 |
| Edit existing SVG with a prompt | ❌ | ✅ (named) | P1 |
| Animate existing SVG | partial (animated style) | ✅ | P1 |
| Logos | ❌ | ✅ live | P2 |
| Illustrations | ❌ | ✅ | P2 |
| Typography | ❌ | coming soon | P3 |
| Discover / community feed | placeholder page | ✅ | P1 |
| Library / history | ✅ | ✅ | polish |
| Model tiers | selector UI only | Arrow 2 / Telos | **P0** |
| API + SDK + MCP + CLI | ❌ | ✅ | P1 (see 04) |
| Brand Kit / style lock | ❌ | not found | **P0 (our wedge)** |

## 2. Feature specs

### 2.1 Vectorize (P0)
- Input: PNG/JPG/WebP up to 8 MB (and paste from clipboard). Server-side: downscale, binarize/posterize (modes: line-art, silhouette, N-color), trace (`@neplex/vectorizer`), SVGO.
- Controls: color count, smoothing, speckle filter, corner threshold, "snap to grid".
- Output goes through the same QA, Brand Kit normalization, and export paths as generated icons.
- Edge cases: transparent PNGs, huge images, photographic input (warn: icons work best from flat art).

### 2.2 Brand Kit / style lock (P0)
See `02-model-and-engine.md` §2.2. UI: a "Kit" chip in the composer; kit editor (grid, stroke, caps, radius, palette, fill mode); "Save from this icon". Applies to single, pack, vectorize, and edit.

### 2.3 Pack workflow upgrades (P1)
- Up to 48 icons per set via CSV/JSON/paste of names; staged generation with per-card progress.
- Regenerate one card; swap variant per card; lock cards you like.
- Name/tag every icon (kebab-case name = component name on export); duplicate-name detection.
- Pack-level preview as a real UI mock (toolbar, sidebar, buttons) so users judge icons in context.

### 2.4 Edit with a prompt (P1)
- Select icon → "Edit" box → instruction → result shown as a diff (before/after toggle). Undo/redo stack.
- Structural edits preferred (change attribute, add element) over full regeneration to keep identity.

### 2.5 Manual editing (P1)
- Code tab already exists; add structure tree (layers), per-element stroke/fill/color token controls, node count readout, and optimize/format buttons.
- Path-level editing (move nodes) is P2 and large; consider embedding an existing open-source editor rather than building one.

### 2.6 Animation (P1)
- Presets: draw-on, pulse, spin, bounce, shake, float, morph-lite. Controls: duration, easing, loop, delay, stagger.
- Export: inline CSS, SMIL, Lottie JSON (P2), animated WebP/GIF/WebM (P2).
- Always include a `prefers-reduced-motion` guard (already a product promise).

### 2.7 Color & theming (P1)
- Monochrome `currentColor` stays default. Add palette mapping (replace color → token), light/dark pairs, duotone with CSS variables (`--glyph-primary`, `--glyph-secondary`).

### 2.8 Projects & versions (P1)
- Group sets/assets into **Projects**. Every generation, edit, and kit change is a version; compare two versions; restore.

### 2.9 Sharing (P1)
- Public share link for any set (read-only, OG image), "Remix" creates a copy in the viewer's library.

### 2.10 Logos / illustrations / typography (P2–P3)
Separate generation modes with their own prompts, QA rules, and style specs. Do not ship until icon quality and the marketplace are strong; breadth is where Quiver is ahead and where we should not chase first.

## 3. Accessibility & quality of life
- Auto `<title>`/`<desc>` and `aria-hidden` guidance per export; contrast preview on light/dark.
- Keyboard-first: command palette (⌘K), shortcuts for generate/variant/export, focus-visible states everywhere.
- Undo for destructive actions in Library; bulk select/delete/move.

## 4. Sequencing
1. Model tiers + Brand Kit + Vectorize (P0, one release)
2. Pack upgrades + export formats (04) + sharing
3. Edit-by-prompt + animation presets
4. Discover/marketplace (05)
5. Logos/illustrations (only after retention data says users want them)
