# Git Rules

Same file in every repository. Do not adapt it per repo: repo-specific facts
(base branch, test and lint commands, Linear team) live in `CLAUDE.md`, section **Repo facts**.
`<base>` below means the base branch named there.

## Tarefas pilot

Read [CLAUDE-TAREFAS.md](CLAUDE-TAREFAS.md) before consulting the NAS pilot. Linear remains the official queue until the coordinated cutover; never execute both queues in parallel.

## Before starting
- Always `git fetch` and `git pull` before starting work.
- Always check `git status` and dirty branches before starting work.
- Always open a branch for a new session/work. Automated agents use their prefix
  (`perf/`, `red-team/`, `reviewer/`, `merger/`); the user's sessions use `brpl/`.
- Always push the branch to the remote. Never leave isolated local branches.
- Check for dead/merged branches and worktrees and remove them, so the hard drive does not fill up.

## While working
- Follow Conventional Commits (https://www.conventionalcommits.org/en/v1.0.0/).
- Add, commit, push and open the PR yourself. Do not ask the user to do it.
- Do not merge your own work. Merge happens after the review, by the Merger agent, with a clean context.
- Several agents in the same tree or branch: talk to each other through files in `./agents/chat`.
  Do not clean up files you did not create.
- Save the rationale of the work in `./agents/rationals` (see RATIONAL in `CLAUDE.md`).
- `.git-blame-ignore-revs` lists formatting-only commits. Enable it once per clone:
  `git config blame.ignoreRevsFile .git-blame-ignore-revs`. Mass formatting goes in its own PR,
  with its SHA appended to that file.
- Generated files are committed only together with the change that produced them:
    - Rails: `db/schema.rb` only with your own migration. A lone `M db/schema.rb` is the local
      database re-dumping it: `git checkout -- db/schema.rb`.
    - Node: the lockfile only when dependencies changed, using the repo's package manager.
    - Python: `uv.lock` / `requirements*.txt` only when dependencies changed.
    - Never commit `.env*`, credentials, certificates, virtualenvs, caches, build output,
      databases or real customer data.

## Finishing the job
- Check and update the AI documentation (`CLAUDE.md`, `CLAUDE-*.md`).
- Run the tests, lint and other code standards listed in **Repo facts**, and report the real result.
- Empty/clean/delete files that are now unused, implementation plans and specs.
- Pending actions, tech debt and other todos: create a Linear issue for the next agent,
  following **CLAUDE-LINEAR-ISSUES.md** (title pattern, state, priority, assignee and the mandatory QA criteria).
    - Do NOT create issues for things you can easily fix or that are merely technical: fix them.
    - Keep issues for hard problems, hard jobs and business-rule decisions.

## Mandatory QA before finishing any implementation
- Invoke the agent described in `agents/QA_Agent.md` with the diff/revision, the modules, the Linear cards
  and the target environments. If the repo has no `agents/QA_Agent.md`, run the same QA yourself.
- QA validates business rules, tests and the real flow. Any fix made afterwards requires revalidation.
- The QA agent may update the QA section and comment evidence on existing Linear cards through the
  GraphQL API (`https://api.linear.app/graphql`, token `$LINEAR`), following `CLAUDE-LINEAR-ISSUES.md`.
  The `linear` CLI and the Linear MCP are not used.
- The report separates Local and HML (staging): PASS, FAIL, BLOCKED, NOT_RUN or justified N/A,
  with the revision tested, the evidence and what is pending. Passing locally does not validate HML.
- Without deploy/access, record HML as pending and who resumes it. Never declare QA complete.
- QA does not move cards to Done and does not merge or deploy. That stays with the Merger.

## Finishing the session
Comes after "Finishing the job". Human/interactive sessions only (Claude Code operated by Bruno).
Cron agents have their own rest branch, defined in their own configuration.
- State to the user: "All work here is done, PR is opened".
- Stay on the work branch and ask the user to view/QA it (URL, test login, what to look at).
  Only after their OK go back to the clean branch: dev servers mount this worktree, so switching
  early removes the feature from the screen.
- With a clean tree (a lone generated-file change is discarded first, see above):
    - Main checkout: `git switch <base> && git pull`
    - Worktree N (git refuses the same branch in two worktrees):
      `git switch -C <base>N --track origin/<base> && git pull`
    - Review worktrees left in detached HEAD (`.worktrees/pr*-rev*`) are REMOVED
      (`git worktree remove`), not parked.
- State: "We are back to <base> branch, pulled".
