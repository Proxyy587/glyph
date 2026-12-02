# Anti-slop and audit

## Tells of generated UI (check, don't ban blindly)
Visual
- Gradient washes, glows, blurred blobs, neon borders as decoration.
- Identical rounded cards with the same soft grey shadow around every group; cards inside cards.
- One radius on everything regardless of hierarchy; pure `#000`/`#fff` flat extremes with no ladder.
- Purple/blue "AI" palette; several accent colours; rainbow charts.
- Icons in tinted squares; emoji as icons; mixed icon sets/stroke widths.
- Decorative borders **and** shadows **and** fills on the same surface.

Structure
- A hero → logos → three feature cards → testimonial → pricing → CTA sequence regardless of content.
- Centred everything; three equal columns by reflex; bento grids with no reason.
- Eyebrow label above every heading; tracked ALL-CAPS labels; numbered 01/02/03 markers on non-sequences; `A · B · C` meta strings; "WORD — fragment" labels; `→` on every link.
- Accenting a single word of a headline in italic or colour.

Content
- Lorem ipsum, "Jane Doe", round fake metrics (99.9%, 10×, $1,000,000), generic "Seamless/Effortless/Unlock" copy, exclamation marks.
- Hype status text ("Your AI is hard at work!") instead of results.

Motion
- Fade-and-slide-up on every section, hover lift on every card, floating/breathing ambient loops, parallax for its own sake, custom easings per component.

Engineering
- Success state only; no empty/loading/error; hover-only controls; `h-screen`; 12px touch targets; custom focus removal; hard-coded colours that bypass tokens; a fifth font size added "just here".

## What replaces them
Hierarchy through **size, tone, spacing and weight**, not boxes. Real content and real numbers. One signature moment. Consistent tokens. Finished states.

## Audit loop
1. **Capture** every reachable surface (settings panes, dialogs, menus, empty/error/loading states, each first-run step) in **light and dark**, at **normal and smallest** supported size (≈ 300 shots is normal for a real app). Automate it (Playwright/Electron script), with fixtures, never on live user data.
2. **Judge** against: borderless tonal contrast · no stray shadows · one dialog motion + one popover motion · sentence case · inputs in the standard field style · one spacing scale · no overlap/clipping at the smallest size · short copy.
3. **Rank findings** in a table: `# · surface · what is wrong · fix · status` with before/after images.
4. **Fix at the token or primitive** when 2+ places share the defect (e.g. a single `--card` token replaced two card languages).
5. **Save the "after" set as a visual baseline**; add a command that diffs the key surfaces against it.
6. **Guard with tests:** modal-cover check (points outside a dialog hit the scrim), touch-reveal lint, contrast script, focus-trap tests.

### Typical real defects this catches
- A modal opened from inside a stacking context leaves the sidebar/composer bright and clickable.
- A banner with no surface that reads as words floating over content.
- A side panel overlaying chat at the smallest width with no scrim, cutting text mid-word.
- A header row on a different strip colour than its table body.
- Four different dialog open behaviours in one app.
- White cards on a near-white page separated only by shadow, while neighbouring cards are tonal.

## Chanel check
Before finishing, remove one accessory: the extra border, the second accent, the decorative animation.
