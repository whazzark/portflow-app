# 0036. A spec delivered as one stack of pull requests

Status: accepted (2026-12-02)

Superseded in part by ADR 0037: `/deliver-spec` is now `/develop-all`, `/deliver` is
`/develop` and `/shape` is `/define`. The text below is kept as it was decided.

Completes ADR 0025, which left undecided how to deliver every ticket of a spec in one run,
and ADR 0011, whose checks in CI compare every pull request with `main`. The rest of both
stands: one branch and one pull request per ticket, merged by the human, and judged by the
checks of `main`.

## Context

`/deliver` takes one ticket to one pull request and refuses a ticket whose blockers are not
merged. A spec of ten tickets that depend on each other therefore needs the human ten times:
start, review, merge, start the next one. The human wants to start once and review
afterwards.

A ticket that needs the code of another one can only start before its merge if its branch
starts from the branch of that other one. The alternatives:

- **One branch and one pull request for the spec**: no stack to carry, but a diff too large
  to review, and ADR 0025 gives one pull request per ticket.
- **Several stacks in parallel**, one per group of independent tickets: faster, but as many
  worktrees, databases and ports as stacks, and conflicts between them that appear at the
  merge, when no agent is there.
- **One stack, one ticket after the other**: slower, and the only conflicts are with `main`
  and with a correction.

Pull requests are merged by squash. After one is merged, `main` holds its content in a
commit the next branch does not have, so a plain merge of `main` into that branch conflicts
on every line both changed, although nothing disagrees.

## Decision

- **A third command, `/deliver-spec <spec>`**, the human absent. It delivers the open
  tickets of a spec one after the other, in one session, by following `/deliver` for each.
  `/deliver` still takes one ticket to one pull request and does not change for a ticket
  based on `main`.

- **One linear stack.** The first branch starts from `main`, each next one from the last
  ticket delivered, whether it depends on it or not. A pull request targets the branch its
  ticket started from. The base of a ticket is the base of its pull request: the steps, the
  reviews and the checks compare with it. The approved mock-up is always read on `main`.

- **A delivery plan, approved by the human.** `tech-lead` writes it with the breakdown: what
  the human must do before the run, then the order of the tickets. It is not a technical
  plan of each ticket. The human approves it in `/shape`, which publishes it as a comment of
  the spec issue whose first line is `## Delivery plan`; the last one by the owner counts. A
  comment leaves the body of the spec, validated and checked by its sections, as it is. A
  spec already cut gets its plan from `/shape <spec>` too.

- **The run does not start while something is missing before it.** What cannot be delivered
  without the human comes first, with everything it is blocked by: a ticket of the spec that
  blocks such work is delivered alone with `/deliver` and merged before the run. The run
  never pauses in the middle for the human.

- **A blocker outside the spec** takes its place in the stack when `/deliver` can take it
  without the human. Otherwise it is listed before the run.

- **A blocker is satisfied** when its issue is closed, or when its ticket is delivered lower
  in the stack. A ticket based on `main` still needs its blockers closed.

- **A blocked ticket is left out** with those that depend on it. The next independent one
  starts from the last ticket delivered, never from the blocked branch. Once the human has
  answered, `/deliver-spec` takes it again: its branch joins the top of the stack by a merge
  of that top. `/deliver` alone refuses it, since it would fork the stack.

- **The state is in GitHub**: the plan, the pull requests and their bases, the handovers.
  Run again, `/deliver-spec` first carries what changed up the stack, then delivers what is
  left.

- **Changes go up by merges only**, one branch at a time from the bottom: no rebase, no
  force push. `main` enters the stack by its lowest branch only. For a pull request merged
  by squash, that branch merges the head of the pull request, then `main` as it was just
  before the squash, and records the squash commit with `git merge -s ours`: the branch
  already holds all of its content. Only real disagreements conflict.

- **What a change brought up reopens.** A branch whose files changed by the merge has its
  checks run again. A conflict resolved in it is new code: its ticket goes through the
  reviews and the tests of its route again.

- **In CI, the base is the one of the pull request and the checks are still the ones of
  `main`**, except on a `chore/` branch, as before. The author of a pull request may control
  its base, so a green check says that the pull request is correct over its base, and:
  - the base must be `main` or a branch that follows the naming convention;
  - the frame and `design/` are always compared with `main`, whatever the base: a branch
    under another cannot carry a change to them that the one above would be excused for;
  - when GitHub retargets the pull request to `main`, the checks run again against `main`.

- **It never merges.** It ends with the pull requests in the order to review and merge them,
  the questions, and the tickets left out with the reason. The human merges the lowest one,
  the only one that targets `main`, then the next once it targets `main` in its turn.

## Consequences

- The human starts one run per spec and reviews a series of small pull requests, each
  showing its own ticket only.
- An error in a low ticket spreads to those above before anyone reviews it. A correction low
  in the stack costs a merge and a run of the checks for each branch above it.
- Between a merge and the next run of `/deliver-spec`, the next pull request can show a
  conflict, or fail its checks, because it still lacks the squash commit. The run settles
  it.
- Independent tickets wait for each other, in the run and at the merge.
- A spec whose work for the human comes late in the order is delivered in part by `/deliver`
  first, since the run does not pause. #202 is one: #230 is merged, then #204 is done with
  the human, before the run.
- The workflow file itself is read by GitHub from the pull request merged into its base, as
  it already was with `main`: a change to it is caught by the review of the human, not by
  the check. Branch protection and the human remain the lock (ADR 0011).
- `gh pr edit --base` stays blocked by the guard: a pull request gets its base when it is
  created, and only GitHub or the human changes it.

## Not decided here

- Delivering independent tickets in parallel.
