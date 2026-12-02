# States, touch and accessibility

## State checklist (each surface)
- **Empty:** says what this is, what to do first, with the primary action. Not "No data".
- **Loading:** skeleton or placeholder with the *final* layout dimensions (no jump). Avoid spinners for content; spinners fine for actions.
- **Error:** inline, near the cause, plain language: what happened, what to try. Keep user input. Retry is one click.
- **Partial/stale:** show what you have; mark what's pending.
- **Long content:** truncate with tooltip or wrap; test 100-char names, no-space strings, RTL, and 10× counts.
- **Disabled/readonly/offline:** visibly different, explained.
- **First run vs. returning:** onboarding hints appear once, scale in from their anchor (never from nothing), and can be dismissed.

## Touch
- Hover-only reveals must also be visible on `(hover: none), (pointer: coarse)`. Define a `touch:` variant and add a lint/test that fails when `opacity-0 group-hover:opacity-100` has no touch counterpart.
- 44×44 minimum targets on coarse pointers; extend hit areas invisibly rather than enlarging glyphs.
- Answer presses with scale/ripple on touch rather than a sticky pressed fill; don't leave `:hover` styles stuck after tap (gate hover styles behind `@media (hover: hover)`).
- Safe areas: pad with `env(safe-area-inset-*)`; use `dvh`, never `100vh`/`h-screen` for full-height. Inputs ≥ 16px.
- Glass/blur chrome on phones: blur + saturation + thin tint + faint rim light, only for chrome that floats over content.

## Keyboard & focus
- Every action reachable by keyboard; logical tab order; arrow-key navigation inside composite widgets.
- Visible `:focus-visible` ring: neutral, ≥ 3:1, with offset; never remove outlines without a replacement.
- Dialogs trap focus and return it to the trigger. Esc closes layered surfaces top-first.

## Semantics
- Use real `button`, `a`, `input`; roles `switch`, `menu`, `listbox`, `dialog` (`aria-modal`), `status`/`alert` where custom.
- Icon-only controls have `aria-label`. Don't convey state by colour alone (add glyph/text).
- Forced-colors mode: don't rely on background-only affordances; keep a fallback that shows text with system colours.

## Contrast
- Text ≥ 4.5:1, large text/UI components ≥ 3:1, on **every** surface and state it can appear. Write a script that computes it from the rendered tokens and run it in CI per theme. Fix the token, not the instance.

## Performance feel
- Pass layout-affecting CSS variables (e.g. a composer's live height) only to the elements that read them, not the whole transcript.
- Virtualise long lists, avoid animating layout, debounce resize observers, lazy-load heavy panes.
