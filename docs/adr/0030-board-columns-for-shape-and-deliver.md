# 0030. The columns of the project board for /shape and /deliver

Status: accepted (2026-12-02)

Changed by ADR 0031: the skills move the cards, each setting the column of the
step it starts. The text below is kept as it was decided.

Supersedes in part ADR 0010: the columns of the board, the path of a bug on it and
who moves a card. Settles what ADR 0025 and ADR 0029 left open: the columns of the
board. The rest of those ADRs stands.

## Context

ADR 0010 gave the board one column per stage: `new`, `spec`, `ready`, `design`,
`active`, `test`, `doc`, `review`, `close`. ADR 0025 replaced the stages with two
commands, `/shape` and `/deliver`, and left the columns undecided. Three things no
longer fit:

- The documentation is not a stage any more: `technical-writer` runs inside `/review`.
- The mock-up comes before the breakdown: `/shape` runs the interview, the spec, the
  mock-up, then the breakdown into tickets.
- One feature is no longer one card. Its spec issue is shaped, then its tickets are
  delivered, each by its own pull request.

The `Status` field of the board still has the default options of GitHub: `Todo`,
`In Progress`, `Done`. ADR 0029 added the Board view, a kanban by status for the
milestone being built, which needs the columns.

## Decision

- **Eight columns**, the options of the `Status` field, in this order:

  | Column | What is in it | Whose turn |
  |---|---|---|
  | `new` | A feature or a ticket that is written and not shaped | Human: triage |
  | `spec` | `/shape` in progress: interview, spec, and the breakdown when there is no mock-up | Human and the session |
  | `design` | Mock-up in progress, or design pull request open, then the breakdown | `designer`, then the human |
  | `ready` | A shaped ticket waiting for `/deliver` | Nobody: the queue |
  | `dev` | `/implement` | `fullstack-developer`, or `designer` for a `style` ticket |
  | `test` | `/test` | `qa-engineer` |
  | `review` | `/review`, then the code pull request open | Review agents, then the human |
  | `done` | Merged | Nobody |

- **The path of each kind of issue.**

  | Issue | Path |
  |---|---|
  | Feature, then its spec issue | `new`, `spec`, `design` when the spec says `Mock-up: yes`, `dev` once its tickets are published, `done` when the last one is closed |
  | Ticket of a spec | `ready`, `dev`, `test`, `review`, `done` |
  | Bug (`fix`) | `new`, `ready`, `test`, `dev`, `review`, `done`: the regression test comes first |
  | Chore, style | `new`, `ready`, `dev`, `review`, `done` |
  | Documentation | `new`, `ready`, `review`, `done` |
  | Epic | No status: it is read in the Epics view |

  A ticket of a spec is shaped when it is published, so it enters the board in
  `ready`. A ticket whose blockers are open stays in `ready`: GitHub shows its
  dependencies, and `/deliver` refuses it.

- **A spec issue waits in `dev` while its tickets are delivered.** It is not worked
  itself: its tickets are. The Board view shows where each of them is.

- **A card goes back in two cases.** `test` to `dev` when `/test` finds a gap, and
  `review` to `dev` when a review or the human sends the ticket back.

- **The human moves the cards.** No skill reads or moves a card. The two built-in
  workflows of the project set `new` when an item is added and `done` when its issue is
  closed; the human turns them on in the project.

- **A column says whose turn it is; it never proves a gate.** The gates stay the
  human's yes in the session for a spec and a breakdown, and a merged pull request for
  a mock-up and for code (`docs/workflow.md`).

## Consequences

- The Board view of ADR 0029 has its columns.
- During `/deliver` the human is absent, so a card does not move between `dev`, `test`
  and `review` by itself: it shows the last column the human put it in. The handover
  comments of the issue remain the place to read the real progress.
- A column that disagrees with GitHub (a closed issue outside `done`, an open pull
  request outside `review`) is a drift the human corrects: nothing checks it.
- The options of `Status` are replaced through the API of GitHub once this ADR is
  merged. The board is empty, so no card loses its status.

## Not decided here

- Whether the skills move the cards, and with which token.
- The automation of the moves caused by a merged pull request, beyond the two built-in
  workflows.
