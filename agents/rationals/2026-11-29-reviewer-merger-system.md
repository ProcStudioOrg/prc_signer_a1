# 2026-11-29 - Reviewer / Merger system

Origin: direct prompt from Bruno (no Linear card), Claude Code session on 2026-11-29.

## What was asked
- An n8n workflow reviews the PRs of the main repositories. The reviewer prompts were missing.
- Code review is individual: each repository has its own `agents/Reviewer_Agent.md`, written after studying the repository.
- `CLAUDE-GIT.md` is the same in every repository: all follow the same rules.
- `CLAUDE.md` of every repository carries the RATIONAL hard gate (the main gate for the reviewer) and the
  FFD / MF / SSH description, whose reading is mandatory.
- Linear: personal repositories (`brpl20/*`) use team `BRU`; the others use `PRC`.
- Git and Linear rules documented, everything in English.
- Alibaba's open-code-review (`ocr`) is used by the reviewer as a tool, inside the Claude Code context.
- A Merger agent, clean and line by line, 50 lines at most.
- `cnis-importer` and `prc_djean` are the most sensitive repositories and get the highest review effort:
  CNIS parsing must stay precise across layout versions, with a history of files to assert the answer;
  DJEN monitoring must work 100% of the time, with no data loss and no rate limit exceeded, for the
  principal and the supplementary OAB.
- `prc_jur_crawler`: its autonomous agents (daily and fixer, on debian2) are part of the system.

## Decisions made in the session
- Rationales are saved in `agents/rationals/`, as the RATIONAL text says. The empty `agents/prompts/` folder
  created with the scaffolding was renamed to it.
- Repository-specific facts (base branch, validation commands, Linear team, deploy) live in `CLAUDE.md`,
  section "Repo facts", so `CLAUDE-GIT.md`, `CLAUDE-LINEAR-ISSUES.md` and `agents/Merger_Agent.md` stay identical everywhere.
- The reviewer prompt is plain text read by n8n from the base branch; the PR comes with the prompt.
- Each reviewer ends with a "Blockers" list, which the Merger uses as its merge gate.
- The Linear title pattern gained a `[repo]` prefix, because several repositories now share one team.
- The Rails-only rule about `db/schema.rb` became a general rule about generated files.

## Left for Bruno
- Install `ocr` on H1 and decide between its own model key and delegation mode.
- Activate the n8n workflow; add triggers for `psitestes` and `psitestes-backend`.
