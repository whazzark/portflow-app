# 0031. The skills move the cards of the project board

Status: accepted (2026-12-02)

Supersedes in part ADR 0030: who moves a card. Settles what ADR 0030 left open:
whether the skills move the cards, and with which token. The columns, the path of each
kind of issue and the rest of ADR 0030 stand.

## Context

ADR 0030 gave the board eight columns and decided that the human moves every card,
with two built-in workflows of the project: `new` when an item is added, `done` when
its issue is closed. It named the cost itself: during `/deliver` the human is absent,
so a card does not move between `dev`, `test` and `review`, and the board shows the
last column the human chose, not whose turn it is.

The step that changes whose turn it is always runs in a skill of Portflow: `/shape`,
`/design`, `/implement`, `/test`, `/review`. The skill knows the moment, the issue and
the column. The human's `gh` token already carries the scope `project`, and the board
belongs to the maintainer's account (<https://github.com/users/whazzark/projects/6>),
which the `GITHUB_TOKEN` of a GitHub Action cannot write.

## Decision

- **A skill sets the column of the step it starts.** The move is the first action of
  the step, once its preconditions pass:

  | When | Issue | Column | Who |
  |---|---|---|---|
  | `/shape` starts or resumes on a feature, before its spec is published | The feature | `spec` | `shape` |
  | `/design` starts on a spec issue | The spec issue | `design` | `design` |
  | `/shape` has published and checked the tickets (step 4) | Each ticket | `ready` | `shape` |
  | The same | The spec issue | `dev` | `shape` |
  | `/implement` starts | The ticket | `dev` | `implement` |
  | `/test` starts | The ticket | `test` | `test` |
  | `/review` starts | The ticket | `review` | `review` |

  A ticket sent back by `/test` or by a review returns to `dev` because `/implement`
  starts again: no backward move is written apart. The order of a `fix` ticket,
  `test` before `dev`, follows from the order of its steps.

- **What stays with the human.** Triage of a hand-written issue, `new` to `ready`.
  A card the human moves by hand: the next step that starts sets its own column again.
  Correcting a drift (a closed issue outside `done`, an open pull request outside
  `review`): nothing checks it.

- **What stays with the built-in workflows.** `new` when an item is added, `done`
  when its issue is closed. No skill sets `done` and no skill closes an issue.

- **One script moves a card.** `scripts/board.py <issue> <column>` adds the issue to
  the board when it is missing and sets its `Status`. It finds the project, the field
  and the option by their names, so no skill holds an identifier of the board. The
  skills call this script and never the API of GitHub for the board.

- **The skill in the session moves the card, never a subagent.** `fullstack-developer`,
  `qa-engineer`, `technical-writer`, `designer` and the other agents do not touch the
  board. The imported skills (`to-tickets`, `to-spec`) are not edited (ADR 0025): the
  skill of Portflow that calls them moves the cards after them.

- **The token is the human's `gh` token** in the session, with the scope `project`
  (`gh auth refresh -s project`). No secret, no personal access token, no GitHub
  Action, no GitHub App.

- **A move never blocks a step.** When the script fails (token, network, a column
  renamed), the skill goes on and says so in its handover comment, with the command to
  run by hand. A step is never retried, skipped or stopped because of the board.

- **A skill writes the board and never reads it to decide.** The column is not an
  input of any step: a skill reads the issue, its label, its pull requests and its
  handover comments, as before. A column still says whose turn it is and never proves
  a gate (ADR 0030).

- **Moving a card is not editing a ticket.** The rule of `/deliver` "never edit a
  ticket" covers the title, the body, the labels and the state of the issue, not its
  `Status` on the board.

## Consequences

- During `/deliver` the board shows whose turn it is: `dev`, `test`, then `review`
  with the pull request open.
- `scripts/board.py` is part of the frame (`scripts/`): it changes only on a `chore/`
  branch. It is written, and the skills `shape`, `design`, `implement`, `test` and
  `review` call it, after this ADR is merged.
- A session whose `gh` token lacks the scope `project` leaves the board behind and says
  so in each handover comment; the human refreshes the token or moves the card.
- Two sessions on two tickets move two cards; one ticket is never delivered by two
  sessions at once, so they do not race on a card.
- The board can still drift: a move that failed, a card moved by hand, an issue closed
  without a skill. The human corrects it, as under ADR 0030.

## Not decided here

- The moves caused by an event of GitHub other than closing an issue (a pull request
  opened, merged or closed by hand), beyond the two built-in workflows.
- A check of the drift between the board and the state of GitHub.
