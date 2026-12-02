# Tokens

Define every value once as a CSS custom property (or theme token) and reference it. A "skin" is nothing but a block of re-declared properties, so themes (dark, light, high-contrast, brand) never require touching components. Scope the theme selector so any element can open a theme context (lets you render live theme previews).

## Surfaces (dark ladder, near-neutral)
| Role | Approx value | Use |
|---|---|---|
| panel | `#0e0e0e` | deepest: sidebars, frames around the app |
| app | `#121212` | page ground |
| raised | `#1f1f1f`–`#202020` | cards, rows, menus, composer |
| hover | `#2c2c2c` | hover/pressed of raised |
| control | `#282828` | fields, tracks, pills on any surface |
| inset | `#1b1b1b` | wells, code blocks |
| notice | ink @ 6% over page | banners that would otherwise float as bare words |

Rules:
- Steps are small (≈ 6–8% ink per level). Big jumps read as heavy boxes.
- A control's fill steps **away from its surface in the direction of contrast**: lighter on dark surfaces, a touch darker on light, so it reads without a border.
- Pane dividers, when truly needed, are a **0.5–1px line at ink 8%**, not a coloured border.
- Hairline ring (ink ~10–12%) is allowed **only** around inputs/composers, where an edge signals "type here".
- Light themes: page near-white (`#fcfcfc`), cards a hair different (not pure `#fff` on near-white separated by a faint shadow: pick a tonal step). Shadows only on things that float, and keep them diffuse and low-opacity.
- Dark themes: lift comes from tone. Shadows, if used at all, are for modals/popovers and deeper (30–45% black), never on cards.

## Ink
- Primary: warm or neutral off-white `#f5f5f5` (not `#fff`) on dark; near-black on light.
- Secondary ≈ 65% alpha, tertiary ≈ 55–57% alpha. **Measure** contrast: ≥ 4.5:1 for text on every surface it appears on, including hover states. If tertiary fails on raised-hover, change the token, not the component.
- Don't dim with `opacity` on whole elements for hierarchy; use the ink tokens. (Opacity also fades children, borders and icons unevenly.)

## Colour roles
- **Accent** (one): selection, focus accents, "on" switches, links. Provide an `accent-text` variant that clears AA when used as text on dark.
- **Status**: success `#38d591`-ish green, danger `#ff5667`-ish red, warning `#ff9800`-ish amber. They mean status only. Calm by default: info and warning share a neutral glyph; only errors go red.
- **Focus ring**: a neutral grey (~`#767676`) that hits 3:1 on all surfaces. Not the accent, not browser blue.
- Max one accent hue per product. Saturation moderate. No purple-blue gradient glows.

## Radius ladder
`6 · 8 · 12 · 14 · 16` (+ `9999` for capsules). Typical mapping: thumbnails 6, small controls 8, rows/cards 12, menus/dialogs 14, large sheets 16–20. Buttons, chips, toggles and composers are capsules. Inner radius = outer radius − padding.

## Spacing
4-based scale (4, 8, 12, 16, 24, 32, 48). Group tightly inside a unit, loosely between units (proximity does the work borders would). Set a max readable width for prose (~44rem) and a max column for content, centred; wider windows grow gutters, not line length.

## Type
- One sans family (a clean grotesk/system stack) + one mono for code/data. Check the font actually loads; list concrete mono names before `ui-monospace`.
- ≤ 3 weights (e.g. 400/500/600). UI text untracked; display text tighter (≈ −2 to −5% at large sizes).
- Sentence case. Avoid ALL-CAPS labels except machine status, and avoid eyebrow labels above every heading.
- Tabular numerals for anything that updates or aligns (`font-variant-numeric: tabular-nums`).
- Mobile inputs ≥ 16px so iOS Safari doesn't zoom on focus.

## Starter tokens (own sketch, adapt)
```css
:root {
  --app: #121212; --panel: #0e0e0e; --raised: #1f1f1f; --raised-hover: #2c2c2c;
  --control: #282828; --inset: #1b1b1b;
  --ink: #f5f5f5; --ink-2: color-mix(in srgb, var(--ink) 65%, transparent);
  --ink-3: color-mix(in srgb, var(--ink) 56%, transparent);
  --edge: color-mix(in srgb, var(--ink) 8%, transparent);
  --notice: color-mix(in srgb, var(--ink) 6%, transparent);
  --accent: #1084fe; --accent-text: #7fc0ff; --focus: #767676;
  --ok: #38d591; --danger: #ff5667; --warn: #ff9800;
  --r-1: 6px; --r-2: 8px; --r-3: 12px; --r-4: 14px; --r-5: 16px;
}
[data-theme="light"] { --app: #fcfcfc; --panel: #f5f5f5; --raised: #f4f4f4; --ink: #1c1c1c; /* … */ }
```
