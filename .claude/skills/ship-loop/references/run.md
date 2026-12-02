# Ticket run

## A. Worker mode (default): one ticket, then stop
1. Read `docs/STATE.md`. Pick the first `todo` ticket whose blockers are all `done` (or the one the user names). If something is `doing` with no live owner, ask before taking it over.
2. Set it `doing` in the board; commit (`chore(state): start T-XX`) so parallel agents see it.
3. Read **only** that ticket file and the spec/design files it lists. For design work, open the listed reference images.
4. Write a ≤ 10-line plan in the ticket's Log. If the ticket is bigger than it looks (> ~8 files), stop and split it (update the board) instead of pushing on.
5. Implement inside the **Owns** paths. Use subagents (Explore) for broad searches to keep this context small. Never read a whole large file; grep then read ranges.
6. Run the **Verify** commands until clean. Check each acceptance criterion; tick them honestly. Anything unmet stays unticked with the reason.
7. Update the ticket's **Manual test** steps if reality differs; set status `test` (user tests) or `review`.
8. Update `docs/STATE.md` (touch only your row, decisions, open questions) and write the **Handoff note**: what changed, what's next, gotchas. Add newly discovered tickets as `todo` rows.
9. Commit (`feat(t-xx): …`, include ledger changes). Do not merge unless the project's workflow says so (see `work-habits`).
10. Finish with a ≤ 6-line report (use `work-habits`): done/blocked, criteria met, how to test, next ticket, and **"run /clear before the next ticket"**.

## B. Context hygiene (always on)
- Budget: aim to finish a ticket within ~50% of the window. At ~60% stop starting new work: finish the current step, write the handoff note, tell the user to `/clear` (or `/compact focus on T-XX`).
- Facts live in files, not chat. If a decision matters tomorrow, it's in the ledger or spec.
- Don't paste or re-read large logs/images; summarise to 5 lines and note the path.
- Keep CLAUDE.md small; it should point to `docs/STATE.md` rather than duplicate it.
- Prefer subagents for research/search/test-triage; they return summaries, not file dumps.

## C. Orchestrator mode ("run the board", "do T-03 to T-06")
Main session stays **thin**: it reads STATE.md and tickets' headers only, never source code.
1. Choose a batch: tickets with all blockers done. Parallelise only if their **Owns** paths are disjoint; give each builder its own git worktree/branch.
2. **Builder subagent** per ticket (fresh context): prompt = "Follow run step (`references/run.md`) worker mode for T-XX", nothing else. It returns a ≤ 10-line report and does **not** edit the board rows of other tickets.
3. **Reviewer subagent** (fresh, read-only) per finished ticket: compares the diff to the acceptance criteria, the spec, the design refs, `quiet-ui-taste` (UI) and obvious security/error-handling holes. Returns findings ranked high/med/low. High findings go back to a builder once; second failure → mark `blocked` and ask the user.
4. Orchestrator (only it) merges branches, resolves conflicts, updates the board, and runs the full verify. Then it produces the **manual test pack** (verify step (`references/verify.md`)) for the user.
5. Stop and ask the user when: an acceptance criterion is ambiguous, a spike returns a decision, two tickets want the same file, or verification fails twice.
6. After each batch print: board snapshot, what the user should test, what's next. Cap at ~3 parallel builders.

## Anti-patterns
Starting a ticket whose blockers aren't done · editing outside Owns · "while I'm here" refactors (add a ticket instead) · marking criteria done without running them · finishing without a handoff note.
