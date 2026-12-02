# DESIGN: Glyph workbench

Source of truth for UI. Built with the `quiet-ui-taste` skill (`.claude/skills/quiet-ui-taste`) **inside Glyph's own original theme**, which wins where they differ (skill: "if the project has its own design doc or tokens, they win").

## 1. Theme: "framed workbench" (carried over from the original UI)
- Near-black ground, **hairline frames**, **square corners**, hatched "ladder" rails outside the frame on wide screens, small circle ornaments where frame lines meet.
- Wordmark in **Pixelify Sans**, uppercase, tracked: the one personality moment (plus the ASCII "assembling glyph" loader).
- Section labels: 10px uppercase tracked machine-labels, used only for panel section headings.
- Everything else is plain: one accent hue (indigo) used for selection/focus state only; no gradients, no glows.

Deliberate deviations from the skill defaults (because the original theme is the brief):
| Skill default | Glyph | Why |
| --- | --- | --- |
| Tone, not lines; no borders | 1px hairline frames | The framed look is the identity |
| Capsule buttons | Square buttons | Original theme |
| No ALL-CAPS labels | Only for 10px panel headings + wordmark | Original theme, kept to one role |
Everything else (ink levels, one primary action, state coverage, motion tokens, touch, a11y) follows the skill.

## 2. Layout (desktop ≥ 1024px): three regions, each with one job

```
┌───────────────────────────── header 56 ─────────────────────────────────┐
│ ◧ GLYPH [beta]   Create  Discover            Single icon · 24×24 (acct)│
├──────────────┬──────────────────────────────────────┬───────────────────┤
│ HISTORY 300  │ STAGE (flex)                         │ CREATE 320        │
│  history     │  prompt · Preview|Code · bg · guides │  Create           │
│  Prompt      │  canvas (fills height)               │                   │
│  Style tiles │  ────────────────────────────────    │                   │
│  Model       │  Variations   │  Size check          │                   │
│  Fine-tune   │  export bar: Copy SVG React SVG PNG  │                   │
│  [Generate]  │                                      │                   │
├──────────────┴──────────────────────────────────────┴───────────────────┤
│ status 32: Glyph 1 · style · grid · shortcuts                            │
└──────────────────────────────────────────────────────────────────────────┘
```
Feedback history that shaped this (keep when changing the UI):
1. v1 (rounded, icon rail) read as random, so it got a strict grid.
2. A declutter pass (two regions, everything folded away) was **too simple**; the richer v2 was preferred. **Do not collapse compose sections or remove the Library column again** without asking.
3. **No pattern backgrounds.** Dotted/grid canvases read as AI slop. Grounds are flat tone (`--g-bg`, `--g-panel`, `--g-raised`). The only grid allowed is the opt-in **Guides** overlay (off by default), because it is functional.

Rules: each region owns one job; dividers are 1px `--g-line`; Generate is the one filled white button; Library is permanent ≥ 1024 and a tab below; < 768 a 3-tab bar (Create · Result · Library) swaps single full-height regions with Generate pinned; ladder rails (the theme signature) sit outside the frame ≥ 1280.

## 3. Tokens (`app/globals.css`, prefix `--g-`)
| Token | Value | Use |
| --- | --- | --- |
| `--g-bg` | `#0a0a0c` | page / frame ground |
| `--g-panel` | `#0d0d10` | side panels |
| `--g-raised` | `#111116` | fields, tiles, canvas well |
| `--g-hover` | `#18181e` | hover / pressed of raised |
| `--g-line` | `rgb(39 39 42 / .8)` | all hairlines |
| `--g-line-strong` | `#3f3f46` | hover/active edge |
| `--g-ink` | `#f4f4f5` | primary text |
| `--g-ink-2` | `#a1a1aa` (≈7.9:1) | secondary |
| `--g-ink-3` | `#84848f` (≈5:1) | tertiary, hints |
| `--g-accent` | `#818cf8` | selected, focus accent, progress |
| `--g-focus` | `#a1a1aa` | focus ring (neutral, ≥3:1) |
| `--g-ok / --g-danger` | `#34d399 / #f87171` | status only |
Spacing: 4-based (4 8 12 16 24 32). Type: Geist (UI) / Geist Mono (code, kbd, numbers); weights 400/500/600; sizes 10 · 11 · 12 · 13 · 14 · 20/28 headings; `tabular-nums` on numbers.
Radius: 0 for frames/panels/buttons/fields; `9999` only for tiny status chips.

## 4. Components (built once, reused)
`Segmented` (sliding indicator), `StylePicker` (six icon-only options, live glyph samples), `KbdHint`, `CanvasView` (zoom/pan, bg, guides), `VariantStrip`, `SizeCheck`, `ExportBar`, `EmptyStage`, `AsciiLoader`/`PackLoader` (working indicator), `PackView`.
Primary action: **one white square button** per screen (Generate). Everything else secondary (outlined) or ghost.

## 5. Motion (tokens in `globals.css`)
`--g-dur-fast 120ms · --g-dur 200ms · --g-dur-slow 320ms`; `--g-ease-out cubic-bezier(.22,1,.36,1)`.
| Kind | Pattern |
| --- | --- |
| Press | `scale(.98)` 120ms on `:active` (buttons, tiles) |
| Segmented | indicator slides 200ms; first paint does not animate |
| Variants / pack cells arriving | 8px rise + fade 320ms, 40ms stagger (first reveal only) |
| Result swap | canvas crossfades 200ms (key on svg) |
| Popover/select | existing Radix animate-in (fade+zoom) |
| Loading | ASCII loader + indeterminate bar (allowed "working" motion only) |
Reduced motion: transforms removed, opacity fades kept. No idle loops.

## 6. States
| Surface | Empty | Loading | Error | Partial/long |
| --- | --- | --- | --- | --- |
| Stage (single) | "Describe an icon" + 4 presets | ASCII loader, stage label, skeleton of final layout | inline notice with retry hint, input kept | 100-char prompt truncates with title |
| Stage (pack) | "One icon per line" + preset set | per-cell skeletons | per-cell error with Retry | partial success banner "5 of 8 drawn" |
| Library | "Nothing yet" (existing) | skeleton rows | existing | existing |
Rate-limit (429): toast + error notice with reset time.

## 7. Interaction & shortcuts
`⌘/Ctrl+↵` generate · `1–4` pick variation · `C` copy SVG · `R` copy React · `D` download SVG · `G` toggle guides · `+ / − / 0` zoom · wheel zoom, drag pan, double-click reset. All have visible hints (title/kbd) and none fire while typing in a field.

## 8. Quality details that make icons *look* better in the UI
- Canvas shows the **real keyline grid** (viewBox cells + padding safe-area) with a toggle, so users see optical centering.
- Variants show a **quality score** (from the server QA pass, see doc 08) and are pre-sorted best-first.
- **Size check** at 16/24/32/48/64 on both dark and light chips, pixel-snapped.
- Copy is exact: no `width/height` baked in, `currentColor` kept, `aria-hidden` option on React export.

## 9. Audit checklist (run before calling a screen done)
Screenshot at 1440×900 and 390×844 · no overlap/clipping · contrast of ink-3 on raised/hover ≥ 4.5 · focus ring visible on every control · every empty/loading/error state reachable · reduced-motion check · tab order follows visual order.

## 10. Icons: custom set, no third-party icon library
All UI icons live in `components/icons/glyphs.tsx` (50 icons, one import point `@/components/icons`). `lucide-react` is removed.
- 24×24 grid, 3px safe margin, **1.5 stroke, square caps, mitered joins**: the same square edge as the rest of the UI.
- `currentColor` only; sized by the caller (default `1em`). Decorative by default (`aria-hidden`).
- Signature: the **angular heart** (`IconHeart`, supports `filled`). Spend personality once.
- Names are semantic (`IconRemix`, `IconSet`, `IconSingle`). Unprefixed names (`Check`, `ChevronDownIcon`, ...) are compatibility aliases for the shadcn primitives in `components/ui`.
- Review sheet: `/dev-preview/icons` (dev only). Add an icon by drawing it on the grid and checking it at 16/20/32px on that sheet.
- `lib/glyph/examples.ts` still contains a few-shot SVG whose class mentions "lucide"; that is model prompt data, not UI.

## 11. Library (community)
Route `/library`. Browse what people shared, like, comment, remix.
- **Feed:** Trending (engagement with time decay) · New · Mine, search over titles and prompts, load more. Cards: square preview (icon, or 2×2 for a set with `+n`), title, author, like and comment counts. Hover/press and rise-in use the shared motion tokens.
- **Post dialog:** large preview, set thumbnails, Copy SVG / React / SVG, like, Remix (opens Create prefilled), author-only remove, comments with composer. Deep link `/library?post=<id>`.
- **Report:** a flag button in the post dialog (not shown on your own posts): spam / inappropriate / copyright / other. Three distinct reports hide a post from the feed.
- **Publish:** `Share` in the export bar (and set header) → title → Share to Library. One post per creation; 30 shares/day; 10 comments/min.
- **States:** loading skeletons, empty (with CTA), search-empty, error + retry, and a "not set up" card when the tables are missing.
- Avatars are square (initial in the pixel font) to match the edge language. Liked state uses the single accent colour.
- Data: `community_post`, `community_like`, `community_comment` (`lib/db/community-schema.ts`). **Run `npm run db:push` once to create them.**
- Seeded preview for screenshots: `/dev-preview/library` (`?s=empty`).

## 12. Logo mode, drawing loader, width
- **Create modes:** Icon · Set · **Logo**. Logo has its own styles (six, with sample marks), a Colours control (Auto, 1–5) instead of Grid, and shows a **Palette** strip (click a swatch to copy its hex), larger size check (24–96px) and PNG at 1024px.
- **Width:** the frame is up to **1520px** (1760 was too wide, 1360 too narrow); History 300, Create 340, the stage takes the rest; the canvas is capped at 540px tall and the icon at 360px; the Library grid stays at 4 columns.
- **Drawing loader** (`components/generator/drawing-loader.tsx`) replaces the ASCII loaders. A cursor with a mono tag draws, in three phases that mirror the pipeline: **Sketch** (ink outline) → **Trace** (accent path with square anchor points) → **Fill** (ink for icons, brand colours for logos). Sets draw a grid of slots one by one. It illustrates the process and is not a progress bar; it never shows the user's own icon. Reduced motion shows the finished drawing, static.
- QA: `/dev-preview?s=loading&loaderT=<ms>` freezes the loader at a time (dev only), e.g. 900 sketch · 2700 trace · 4100 fill.
