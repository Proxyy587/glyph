# Design from reference

Agents drift when they only "see" an image once. Convert references into a **spec + tokens**, then loop with screenshots.

## 1. Collect
Save images to `design/refs/<screen>-<n>.png` (kebab names). Ask what to copy: layout, feel, specific components, or everything.

## 2. Write `docs/DESIGN.md` (per screen)
For each reference, record:
- **Structure:** regions, hierarchy, grid, alignment, spacing rhythm (as a sketch/ASCII).
- **Tokens (approximate, mark `~`):** surface colours, ink levels, accent, status colours, radii, type (family guess, sizes, weights), spacing scale, shadows/borders. Ask the user to confirm key colours or provide a Figma/eyedropper value; never present guesses as exact.
- **Components:** each distinct component, its variants and states (hover, focus, disabled, loading, empty, error).
- **Motion:** only what the reference shows or implies.
- **Mapping:** which existing project component/token covers each; what is new.
- **Deliberate differences** from the reference (your own copy/icons/brand). Do not copy logos, trademarks, brand names, illustrations or copyrighted text/assets; replicate layout and feel, not identity.
Apply the `quiet-ui-taste` skill for craft rules (tonal surfaces, one radius ladder, states, touch, a11y).

## 3. Build → look → fix (max 3 loops per screen)
1. Implement from DESIGN.md using tokens (no hard-coded values).
2. Screenshot the running UI at the reference's viewport (plus a small one); view the reference and screenshot together.
3. List concrete deltas ("header 8px too tall, secondary text too bright, radius 12 vs 16"), fix, re-capture.
4. Stop when remaining differences are intentional; record them in DESIGN.md.

## Rules
- Frontend tickets must cite `docs/DESIGN.md` and the reference file names, and implementers must open both.
- Keep images out of long conversations: reference by path; describe deltas in text to save context.
