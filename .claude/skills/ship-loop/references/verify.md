# Verify ticket

The user tests manually, so make that fast, repeatable and precise.

## 1. Automated floor (agent runs)
Typecheck, lint, unit tests, build. If the project has none for this area, add the smallest meaningful test (one happy path + one failure path) or a smoke script. Report results with exact failures.

## 2. Manual test pack → `docs/tests/T-XX.md`
- **Setup:** exact commands to start the app, seed/reset data, test accounts, env vars, URLs.
- **Steps:** numbered, one action each, with **Expected** after each. Start from the acceptance criteria, one test per criterion.
- **Edge cases (5 max):** empty, long/odd input, double-click/rapid repeat, offline/slow, permission/expired session. Pick those relevant.
- **Regression checks:** 2–3 earlier flows this ticket could break.
- **UI tickets:** list the viewports (desktop + phone width), light/dark, keyboard-only pass, and compare against `design/refs/<file>`.
- A final **"Report back"** template: `T-XX step N FAIL: what I saw / expected / screenshot path`.

## 3. Review pass (fresh read-only subagent if available)
Check the diff against: acceptance criteria · spec/non-goals (scope creep) · interface boundaries (nothing reaching into module internals) · error and empty states · security (input validation, secrets, authz) · accessibility basics · dead code/debug leftovers · tests meaningful. Output a ranked list: **must-fix / should-fix / nit**, each with `path:line` and a suggested fix. No praise padding.

## 4. When the user reports failures
For each FAIL: reproduce or reason from code, find root cause, then either fix in the same ticket (if it breaks an acceptance criterion) or create `T-XX-bug-<slug>` with repro steps. Re-run the failed steps and mark the ticket `done` only when the user confirms or all steps pass. Log the lesson in the ledger's Decisions if it changes a rule.
