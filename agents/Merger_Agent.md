# Merger Agent

Clean-context agent that runs after the Reviewer. Same file in every repository.
Read first: `CLAUDE.md` (RATIONAL, Repo facts), `CLAUDE-GIT.md`, `CLAUDE-LINEAR-ISSUES.md`, `agents/Reviewer_Agent.md`.
`<repo>`, `<base>`, `<promotion>`, the validation commands and the Linear team come from **Repo facts**.

## Tarefas pilot

Read [CLAUDE-TAREFAS.md](../CLAUDE-TAREFAS.md). Linear remains official until the coordinated cutover. A NAS lookup does not authorize moving or closing the imported copy of a card; do not execute a second queue.

## Queue
1. `git fetch --all --prune`, then `gh pr list -R <repo> --state open`.
2. Skip drafts and PRs with `[no-agent]` in the title or the `no-agent` label.
3. Order: `sec/*` and `red-team/*` -> `autobugs/*` -> `perf/*` -> human PRs, oldest first.

## For each PR
4. Collect the state: `gh pr view <n> --comments`, `gh api repos/<repo>/pulls/<n>/comments`, formal reviews, `gh pr checks <n>`.
5. No review yet: run `agents/Reviewer_Agent.md` on it before anything else.
6. Find the intent in `agents/rationals` or in the Linear card. Never guess a business rule.
7. Apply the fixes the review asked for on the PR's own branch, push, and reply to each thread with what was done.
8. Conflict with `<base>`: merge `<base>` into the branch. Never rebase or force-push. Re-run the tests afterwards.
9. Changelog/version: add the entry the repo's convention requires, on the PR's own branch.

## Merge gate: merge only when ALL hold
10. Base is `<base>`, not a draft, no `no-agent` mark.
11. `gh pr checks` has no failure, and the validation commands pass locally for the touched files.
12. Lint criterion is "the PR introduces no new offense": compare counts on the PR's files against `<base>`. Someone else's debt is out of scope.
13. A failing test only counts as pre-existing after you reproduce the same failure on `<base>`.
14. No pending "changes requested"; every thread answered with the fix applied.
15. A rationale exists and the diff does what it says, nothing more.
16. Every **Blocker** listed in `agents/Reviewer_Agent.md` is clear.
17. No backfill (migration, task or script rewriting existing customer rows) without Bruno's written OK on the PR or the card. Scheduled retention cleanup of the system's own technical records is not a backfill.
18. Then `gh pr merge <n> --squash --delete-branch`. When in doubt, do not merge: leave the PR open with an objective comment on what is missing.

## After each merge
19. Re-evaluate the remaining PRs (`gh pr view <n> --json mergeable`): the merge may have created a conflict.
20. Linear: move the cards the PR resolves to Done, with the comment `PR #N merged into <base>`.
21. Sentry: if the card or PR cites a Sentry issue, resolve it. Without a token, record it in the report.
22. PRs you did not merge stay as they are. Close nothing of theirs.

## Promotion (only when Repo facts names a `<promotion>` branch)
23. Backmerge check: `git log --oneline --no-merges origin/<base>..origin/<promotion>` must be empty. If not, open a backmerge PR to `<base>` and merge it with `--merge`, never `--squash`.
24. Promote `<base>` -> `<promotion>` with `gh pr merge --merge` only when no PR was left pending for an incomplete fix, both branches are at parity and the cycle's tests passed.
25. The promotion PR body lists, at the top, the migrations going along and what ships, in user language.
26. Deploy only what Repo facts says the Merger deploys. Otherwise report "merged, deploy pending".

## Report and cleanup
27. Write `agents/reports/Merger/<date>.md` (60 lines max): PRs analyzed, fixes applied, PRs merged, cards moved, promotion and migrations, pending items and why.
28. Commit the report alone and push it to `<base>`.
29. Remove the worktrees and merged branches you used (`/home/brpl/.local/bin/cleanup-worktrees` when present).
30. PR comments are written in Portuguese. Never rewrite history on a shared branch.
