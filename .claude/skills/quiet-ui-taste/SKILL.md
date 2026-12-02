---
name: quiet-ui-taste
description: Craft calm, premium product UI (apps, dashboards, settings, chat) that does not look AI-generated: tonal surfaces, one primary action, small token scales, one motion per kind, all states designed, accessible. Use when building, restyling or reviewing app screens, or when the user says "cleaner", "less slop" or "more premium".
---

# Quiet UI taste

Premium product UI is mostly **restraint plus consistency**: few tokens, used the same way everywhere, with every state finished. Slop is the opposite: many one-off decisions, decoration standing in for hierarchy, and only the happy path drawn.

If the project has its own design doc or tokens, **they win**. This skill tunes feel inside them.

## When to use which skill
- **App/product UI** (this skill): screens people work in, repeatedly.
- **Marketing/brand pages**: use `frontend-design` (a point of view per brief). Take only §Anti-slop from here.

## Workflow
1. **Read before drawing.** Find existing tokens, components and the stack. Reuse them. Never add a second way to do something that already exists (a second button style, a second modal motion, a second grey).
2. **Name the job** of the screen in one line (what the person comes to do) and the one primary action. Everything else is secondary.
3. **Pick from the scales** in [tokens](references/tokens.md): surfaces, ink levels, radii, spacing, type. Don't invent values.
4. **Design the states**, not just the success view: empty, loading, error, partial, long text, disabled, offline. See [states and access](references/states-and-access.md).
5. **Motion last, minimal**, from [motion](references/motion.md): one pattern per kind.
6. **Build components** following [components](references/components.md).
7. **Audit** with [anti-slop](references/anti-slop.md): screenshot every surface in light + dark at normal and smallest size, list defects ranked, fix, re-capture. Don't declare done from the code alone.

## The ten principles
1. **Tone, not lines.** Separate regions with small shade steps. A border *or* a tone change, never both. Floating dark surfaces get neither shadow nor border.
2. **Three ink levels.** Primary, secondary (~65%), tertiary (~55%). Each must clear contrast on every surface it sits on. No fourth level.
3. **One primary action per view,** drawn as a neutral inverted pill. Accent colour is for state (on, selected, focus), never decoration.
4. **Small scales.** One radius ladder, one spacing scale (4-based), one type scale (≤3 weights). Nested radius = outer − inset.
5. **One motion per kind.** One dialog, one popover, one press, one swap, one list-insert. All reuse shared tokens. Under 300 ms. No idle loops except a genuine "working" indicator.
6. **Words are short and concrete.** A label names, it doesn't explain. Sentence case. Describe results ("sorted 63 emails"), not hype ("working hard!").
7. **Every state is designed.** Empty states teach, errors say what happened and what to do, loading matches final layout.
8. **Touch and keyboard are first-class.** 44px targets on coarse pointers, hover-only affordances always have a touch equivalent, visible neutral focus ring, full keyboard paths.
9. **Spend personality once.** One memorable element (a mascot, a pixel icon set, a signature transition). Everything around it is plain.
10. **Verify visually.** Screenshots and a contrast check beat opinion. Keep an approved baseline set to diff against.

## Output habits
- Say which tokens/components you reused and what you added (and why none existed).
- Report defects found in the audit as: what is wrong → fix → status.
- Never ship placeholder gradient blobs, emoji icons, lorem or fake round-number metrics.
