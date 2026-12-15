# Linear Cards

Same file in every repository. Applies to the user, interactive sessions and autonomous agents.

## Terminal pilot

See [CLAUDE-TAREFAS.md](CLAUDE-TAREFAS.md) for the shared NAS client and PRC history lookup. These Linear conventions and the official Linear workflow remain in force until the coordinated cutover. Do not execute both queues in parallel.

## Team
| Repositories | Linear team key |
| --- | --- |
| `brpl20/*` (personal) | `BRU` |
| `ProcStudioOrg/*` | `PRC` |

The team of this repository is repeated in `CLAUDE.md`, section **Repo facts**.
Access is through the GraphQL API only (`https://api.linear.app/graphql`, token `$LINEAR`).
The `linear` CLI and the Linear MCP are not used.

## Title
```
[repo] Module -> Description (Author -> Fixer)
```
```Examples
[prc_djean] Monitor -> Supplementary OAB skipped after a 429 (Reviewer -> Claude)
[cnis-importer] Parser -> New CNIS layout breaks the two-column contribution table (Merger -> Bruno)
[psitestes-backend] Checkout -> Business rule for partial stock is unclear (Merger -> Bruno)
```
That is all. No labels, nothing fancy.

- **Author**: who created the issue.
- **Fixer**: who RESOLVES it. One of: AutoBug, BlueTeam, HumanCodeGen, MCPLayer, Merger, Performance,
  Playwright, QA, RedTeam, Reviewer, Fixer, Bruno, Claude.

## States
- BacklogV2 -> what will be implemented in V2 or later
- Backlog -> new cards, the default
- Todo -> accepted, not started
- In Progress -> being worked on
- In Review -> under review / Merger / QA
- Done -> merged

## Priority
- Urgent (1) -> production broken, data leak, agent stopped, or the user blocked.
- High (2) -> bug that hits the user but has a workaround.
- Medium (3) -> default for a common bug and for tech debt with an owner.
- Low (4) -> improvement without a deadline.

## When to create a card
< HARD GATE >

Do not create cards for tech debt: that is an infinite loop. Fix what can be fixed easily, or dispatch
an agent to fix it. Cards are for hard problems, hard jobs and business-rule decisions. What matters most
is that no rule is implemented out of confusion: the rationales saved in `./agents/rationals` record the
dialogue between the user and the AIs working here, and they disambiguate most things.

Do NOT open a card when:
- It already exists. Search by title (and by the Sentry external issue) first. Do not reopen closed cards.
- You can resolve it now and it is within the scope of your run.
- It is a question, not a task. Comment on the existing card.

< /HARD GATE >

## QA criteria (mandatory)
Every card opened by an agent ends with a QA block. Without it nobody can tell whether the card was
resolved or just closed.

```markdown
## QA criteria
- [ ] Reproducible step: <how to reach the problem, from scratch>
- [ ] Expected result: <what must happen after the fix>
- [ ] Evidence: <automated test, screenshot or log that proves it>
```

- **Reproducible by someone else.** "Test the login" is not enough; "log in as a lawyer without a paid
  plan and open /works" is.
- **Verifiable without guessing the intent.** The Merger validates at merge time, with only the card and the diff.
- When an automated test covers the case, cite the file and the test name. It is worth more than prose.

A card without QA criteria must not go to `In Review`.

## When moving to In Review
Comment on the card with the PR link and the command to resume the session:
```
To resume this session:
cd <worktree> && claude --resume <session-id>
```

## Updates by the QA agent
The QA agent may update the card's QA block and comment evidence. Preserve the rest of the card and record
revision, result and evidence separately for Local and HML. Tick only criteria that were executed and proven.
"Validated locally; HML pending" is not a complete validation: HML validation requires checking the deployed
revision. QA does not move cards to Done and does not reopen a merged card: it updates the result and the
pending item on the card itself.
