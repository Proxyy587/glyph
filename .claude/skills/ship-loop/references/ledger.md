# Ticket ledger

Goal: any **fresh agent with an empty context** can pick one ticket, finish it, and leave the project in a state the next agent can trust.

## Inputs
`docs/SPEC.md` (required; run spec step (`references/spec.md`) if missing), `docs/DESIGN.md` + `design/refs/` (if UI). Read them fully once. Use templates in `../templates/`.

## Outputs
- `docs/STATE.md`: the **ledger**. Short (≤ ~120 lines). First file any agent reads.
- `docs/tickets/T-XX-<slug>.md`: one file per ticket (so agents load only what they need).
- `docs/PLAN.md` (optional, ≤ 1 page): ordering rationale and module map.

## Planning rules
1. **T-00 is scaffolding:** repo layout, tooling (lint, format, typecheck, test runner), CI/pre-commit, env handling, folder-per-module structure, a README "how to run", and a CLAUDE.md/AGENTS.md of ≤ 40 lines that points at `docs/STATE.md`. Clean structure first enforces clean code later.
2. **Vertical slices.** A ticket delivers one thin, user-visible behaviour end to end (or one end-to-end technical capability), never "all the models" or "all the endpoints".
3. **Contract-first split for FE/BE.** Where a slice needs both, create (a) a contract ticket (types/OpenAPI/schema + mock/fixtures), then (b) a backend ticket and (c) a frontend ticket that can run in parallel against the contract. Never mix FE and BE implementation in one ticket. Small slices that are genuinely one-layer need no split.
4. **Few, deep modules with small interfaces.** Hide complexity behind 1–3 exported functions/types; callers never reach into internals. List modules and their public interface in PLAN.md; each ticket names the module(s) it touches.
5. **Fresh-agent sized:** a ticket touches ≲ 8 files and fits in about 40% of a context window; if not, split it. Include **Do not touch** boundaries.
6. **Every ticket has:** goal (1 line) · blocked-by IDs · **spec files to read** (exact paths/sections) · design refs (frontend: DESIGN.md section + image filenames; implementers must open them) · files/modules owned · acceptance criteria (observable, testable, 3–7 bullets) · verify command(s) · manual test steps (2–6) · out of scope.
7. **Order by risk and dependency:** riskiest unknown first as a spike ticket (time-boxed, outputs a decision, not code). Walking skeleton (thinnest end-to-end path) early.
8. **Parallel safety:** mark tickets that can run simultaneously only if their owned files don't overlap.
9. No ticket depends on information that exists only in chat. If it matters, it is in a file.

## STATE.md contract
Sections in order: *Read order* · *Repo rules (≤10 lines)* · *Board table* (ID, title, layer, status `todo|doing|review|test|done|blocked`, blocked-by, branch) · *Decisions log* (date, 1 line) · *Open questions* · *Handoff note* (what the last session did, what's next, gotchas). Only run step (`references/run.md`) updates it, and only the row/sections it touched.

## After writing
Print the board, the critical path, and which tickets can run in parallel. Ask the user to review T-00 and the first two slices only; then start with run step (`references/run.md`).
