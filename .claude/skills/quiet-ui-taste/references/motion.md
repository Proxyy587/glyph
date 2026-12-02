# Motion

Calm and quick. Motion explains *what changed*, never decorates. Everything is a token.

## Durations (pick only these)
`50 instant · 100 fast · 150 normal · 200 slow · 300 slower` ms; `500` for large drawers/sidebar width changes only. Onboarding or first-time moments may exceed 300 ms because they are rare.

## Easings
- **Default out:** `cubic-bezier(0.22, 1, 0.36, 1)`: most entrances and exits.
- **Menu/popup in:** `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Drawer/sheet:** `cubic-bezier(0.32, 0.72, 0, 1)`.
- **Release overshoot (press):** `cubic-bezier(0.28, 1.4, 0.36, 1)`.
- **Springs** (resize, toggles, list insert): sample a spring into a CSS `linear(...)` easing, ~240–300 ms, ≤ 5% overshoot. A soft no-overshoot spring (~500 ms) suits width changes so neighbours never wobble.
- Never `ease-in` on entrances; accelerate curves only for things leaving fast.

## One pattern per kind
| Kind | Pattern |
|---|---|
| Dialog / modal in | fade + scale from ~0.97 (or rise ~6px), 200–240 ms. Scrim fades ~160 ms. Out: quick fade, ≤ 120 ms |
| Popover / menu / listbox | grows from its trigger: 4px offset toward the trigger + scale 0.97 + fade, ~120 ms. Out: ~80 ms, scale 0.98. Set `transform-origin` to the trigger |
| Submenu | slides 4px out of its parent's edge while fading, 120 ms |
| Pane/page swap | new content rises a few px (optionally from slight blur); in-dialog navigation wipes horizontally 200 ms, old content moves ~30% and fades |
| Press | scale 0.96–0.98 on `:active` in ~120–160 ms; release with the overshoot curve ~200 ms. Dense list rows give less (0.985) |
| Switch | 16px thumb on a 32×20 track, 240 ms travel; thumb stretches slightly while pressed |
| Segmented control | one pill slides to the chosen option (leading edge runs ahead of the trailing edge). First placement and resizes do **not** animate |
| Row insert/remove | height+opacity+4px translate over ~240 ms with a spring |
| Icon/glyph swap | old scales to ~0.5 and fades, new scales in from 0.5, ~200 ms |
| Cards arriving in a list | 8px rise + scale 0.985 → 1, ~320 ms |
| Toasts, tooltips | raw: fade only |

## Implementation notes
- Prefer **transitions with `@starting-style`** for anchored surfaces over keyframes: reopening a menu mid-close reverses from where it is instead of restarting from nothing.
- Animate `transform` and `opacity` (and `filter` sparingly). Don't animate `width/height/top/left` for layout, except via a deliberate spring (composer growth, sidebar).
- Use a `--motion-scale` multiplier so one setting scales all durations.
- Make exit animations real (keep the node mounted until done); never `display:none` mid-animation.
- Stagger siblings only for rare first-time reveals.

## Reduced motion (both system and in-app switch)
Replace movement with fade: dialogs, popovers, cards, row inserts, glyph swaps become opacity-only. Remove press scale, bounce, overshoot, looping decorations. Keep colour fades: *less movement, not less feedback*. Support both `prefers-reduced-motion` and an in-app setting (`data-reduced-motion`).

## Idle motion
No ambient loops (breathing glows, floating cards, shimmering borders). Allowed: loading indicators, a "working" mascot that only runs while work is happening, a typing indicator, a progress stroke. Everything idle has a still equivalent under reduced motion.
