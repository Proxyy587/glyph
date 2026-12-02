# Components

Build each of these **once**, as a shared component, then reuse. A second variant should be a prop, not a copy.

## Buttons
- **Primary:** neutral capsule that inverts the surface (light fill + dark text on dark UI, mirror on light). Hover/press slightly darkens fill (~88%) and keeps text. Disabled: tonal fill with low-contrast text, not whole-button opacity.
- **Secondary:** faint tonal capsule + ink text. **Tertiary/ghost:** text + hover tint. **Destructive:** secondary shape with danger ink, confirmed in a dialog; red fill only on the final confirm.
- Icon-only buttons: ≥ 30px desktop / 44px coarse pointer hit area (extend with a pseudo-element if the glyph is small), an accessible label, and a tooltip.
- Disabled things explain why when it isn't obvious.

## Inputs & composers
- Field fill = `control` tone; the only place a hairline ring at rest is welcome. Focus: neutral focus ring, not a colour change that shifts layout.
- Composer/prompt box is a capsule/rounded pill that grows with content on a spring, caps at a max height then scrolls. Controls inside swap in place (mic ↔ send ↔ stop) with the glyph-swap motion; keep the caret metrics stable (no padding/weight changes on inline mentions or links).
- Attachments: tile with upload progress ring; failed state shown in the ring, with retry.

## Switch, segmented, select
- **Switch** for instant settings (applies now, optimistic with rollback on failure, shows busy). **Segmented** for 2–4 short visible choices. **Select pill/listbox** for longer lists. Radio/checkbox only when the context is a form with a Save.
- Keyboard: arrows move in segmented/listbox, Space toggles, Home/End jump.

## Menus, popovers, dialogs
- Menus: tonal surface, no border/shadow in dark; 14px radius; items 8px radius, hover = ink@4–8% tint; keyboard navigable; submenus with an aim-tolerant hover (don't flip highlight while the pointer travels diagonally toward the submenu).
- Dialogs: portal to `body` so they cover everything (a modal opened inside a stacking context leaks bright, clickable chrome around its scrim). Trap and restore focus, Esc closes, click-scrim closes unless unsaved. Test coverage: sample points outside the dialog and assert they hit the scrim.
- Sheets on phones: full-width with drawer curve, grabber optional, safe-area padding.

## Cards, rows, chips, notices
- Card = raised tone, radius 12, **no border/shadow in dark**; one card language across the product (don't mix tonal cards and shadowed cards in one thread).
- Prefer lists with row hover over a grid of boxes. Group by proximity, `divide-y` or whitespace when density is high; don't box every metric.
- **Chip:** small capsule naming a thing inline (model, file, app) with a tiny icon.
- **Notice banner:** `notice` tone surface + one small glyph; words stay ink. Info and warning look calm; only errors are red. Place above the composer/in flow, never floating bare text.

## Toasts & feedback
Confirm actions with a short toast (fade only), support undo for destructive ones, pause the timer on hover/focus, `role=status`/`alert` appropriately. Don't toast what the UI already visibly shows.

## Tables & data
Sticky header on the card's own tone, right-align numerics with tabular figures, row hover only, copy/export actions revealed on hover **and** visible on touch. Charts: one accent + neutrals, labelled directly, real data that adds up.

## Settings screens
Rail of panes + scrolling pane of labelled cards; 900×700-ish dialog on desktop, a pushed stack on phones. Label left, control right, one-line helper text in tertiary ink. Changes apply immediately unless a Save is unavoidable.

## Icons
One set, one stroke width, one size grid. Never emoji. A single custom/pixel set can be the personality moment.
