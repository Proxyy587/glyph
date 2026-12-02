---
name: grill-me
description: Interview the user relentlessly about a plan, idea or design until every branch of the decision tree is resolved, one question at a time with a recommended answer. Use when the user has a rough idea, says "grill me", "stress-test this", "poke holes", or before writing a spec or plan.
disable-model-invocation: true
---

# Grill me

Turn a vague idea into resolved decisions *before* any spec, ticket or code. Replaces round-trips to another chatbot for "bigger idea" prompts.

## Rules
1. **One question at a time.** Never a list of ten. Wait for the answer.
2. **Always propose your recommended answer** with one line of reasoning, so the user can just say "yes".
3. **Look it up, don't ask.** If the codebase, docs or earlier answers can answer it, read them instead of asking.
4. **Walk the tree in dependency order:** who it's for and the job → core flow → scope cut line (v1 vs later) → data and integrations → tech stack → UX/design constraints → risks/failure cases → how success is tested. Don't ask about a branch whose parent is undecided.
5. **Challenge, kindly.** Point out contradictions, hidden complexity, scope creep, and "what happens when X fails/is empty/is huge".
6. Prefer concrete choices (A/B/C with a default) over open essays. Use AskUserQuestion when the options are discrete.
7. Stop when the remaining questions wouldn't change what gets built. Typically 8–20 questions; say how many are left.

## Output
When done, print a **Decisions list**: `decision · choice · why` (one line each), then **Open questions** and **Explicitly out of scope**. Offer to save it as `docs/decisions.md` and hand it to `ship-loop` (spec step).
