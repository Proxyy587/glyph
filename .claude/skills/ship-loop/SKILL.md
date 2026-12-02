---
name: ship-loop
description: Idea-to-shipped workflow driven by files, not chat: SPEC.md, DESIGN.md, ticket plan with STATE.md ledger, one ticket per fresh session, manual test pack and review. Use when turning an idea into a spec, replicating reference designs, planning or executing tickets ("next ticket", "run the board"), or testing/reviewing a finished ticket.
---

# Ship loop

Each phase ends in a file, so no phase depends on chat history. **Detect the phase, then load only that reference file** (don't read the others).

| If the user wants… | Phase | Read |
|---|---|---|
| a spec from an idea / decisions | research | `references/spec.md` (run `/grill-me` first if key decisions are open) |
| to copy or adapt reference images/screens | design | `references/design.md` |
| a build plan, tickets, STATE.md | plan | `references/ledger.md` (+ `templates/`) |
| to implement ("next ticket", "continue", "run the board") | implement | `references/run.md` |
| to test, review, or report bugs on a ticket | verify | `references/verify.md` |

Not sure which phase? Check what exists: no `docs/SPEC.md` → research; UI refs but no `docs/DESIGN.md` → design; no `docs/STATE.md` → plan; STATE.md has `todo` rows → implement; a ticket in `test`/`review` → verify.

## Core rules (always)
- One ticket per session; finish with a handoff note in `docs/STATE.md`, then tell the user to `/clear`.
- Facts live in files. Keep CLAUDE.md ≤ 40 lines, pointing at `docs/STATE.md`.
- Frontend work must open `docs/DESIGN.md` and the listed reference images; apply `quiet-ui-taste` for craft.
- Never mix frontend and backend implementation in one ticket; connect them with a contract ticket.
- Broad searches go to subagents; keep this context for edits.
