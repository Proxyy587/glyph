---
name: work-habits
description: Git and reporting habits: branch per major change, one commit per task, --no-ff merge to main, CHANGELOG entry, short outcome-first reports. Use when starting or finishing a change, committing, merging, or writing an end-of-task summary.
---

# Work habits

## Git
1. Major change: `git switch main && git pull`, then `git switch -c <type>/<topic>` (`feat/ fix/ refactor/ docs/`). Minor edits (typos, one-liners) may go on the current branch.
2. One commit per task or ticket, `type(scope): summary` (imperative; body only for the why). Stage named files, not `git add -A`; check `git status` and `git diff --staged` first.
3. Add a `CHANGELOG.md` line (Keep a Changelog, under Unreleased) in the same commit.
4. Push the branch; when checks pass: `git switch main && git merge --no-ff <branch> && git push`. Push `main` only when asked. Never force-push `main`.

## Reports
Lead with the outcome: done, blocked, or needs a decision. Then at most a few bullets: what changed, what was verified, what's left. State failures and skipped steps plainly with the exact error if short. No restating the request, no narrating tool calls, no closing offers. Reference code as `path:line`.
