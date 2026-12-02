# Delivery workflow

A feature goes from an idea to tickets with the human present, then each ticket goes
to a pull request without them (ADR 0025). The human starts two commands, answers the
questions, and merges every pull request. `/issue <issue>` picks the command for them.

```
feature issue (label feat, written by the maintainer)
  |  /define: interview, spec, mock-up, breakdown         -- human present
  |
  |-- docs PR        docs/<NNN>-<slug>     CONTEXT.md and ADRs of the interview
  |-- spec issue     label spec            -- gate: the human's yes in the session
  |-- design PR      design/<NNN>-<slug>   -- gate: the human merges the mock-up
  '-- tickets        sub-issues of the spec -- gate: the human's yes in the session
        |
        |  /develop <ticket>: implement, test, review     -- human absent
        v
      code PR        <label>/<NNN>-<slug>  -- gate: the human reviews and merges
        |
        v
production deployment: started by a human
```

`<NNN>` is an issue number padded to three digits: the spec issue for the docs and
design branches, the ticket for a code branch.

## Commands

| Command | Human | Steps | Ends with |
|---|---|---|---|
| `/issue <issue>` | Present | Reads where the issue stands and starts the command that comes next | What that command ends with |
| `/define <issue>` or `/define <idea>` | Present | Interview, spec, mock-up when there is a screen, breakdown | Tickets published |
| `/develop <ticket>` | Absent | `/implement`, `/test`, `/review`, by the route of the label | Pull request of the ticket open |
| `/develop-all <spec>` | Absent | `/develop` for each open ticket, in the order of the delivery plan | One stack of pull requests open |

`/define`, `/develop` and `/develop-all` resume from what they read in GitHub, so each can
be run again after a stop. The steps can also be run one by one: `/design <issue>` for the
mock-up, `/implement`, `/test` and `/review <ticket>` for a ticket. Their steps are in
`.claude/skills/<name>/SKILL.md`.

The ADRs before ADR 0037 call them `/shape`, `/deliver` and `/deliver-spec`.

### `/define`

| Step | Led by | Method | Gate |
|---|---|---|---|
| 1. Interview | The main session, with `product-owner` for the facts | `grill-with-docs` | The human's answers; `CONTEXT.md` and the ADRs in a docs pull request |
| 2. Spec | The main session, then `product-owner` and `security-reviewer` | `to-spec` | The human's yes in the session; the issue is relabelled `spec` and its body becomes the spec |
| 3. Mock-up, when the spec says `Mock-up: yes` | `designer` | `/design`: versions, the human's choice, then the chosen one in full (ADR 0032) | The version chosen in the session; the design pull request, merged by the human |
| 4. Breakdown | `tech-lead` | `to-tickets` | The human's yes in the session; the tickets are published as sub-issues, and their delivery plan as a comment of the spec issue |

The interview, the spec and the validation of the breakdown stay in the main session:
an agent cannot ask the human a question, nor launch another agent.

### `/develop`

The label of the ticket picks the route (ADR 0025):

| Label | Route | Steps |
|---|---|---|
| `feat` | `fullstack-developer`, code review, `qa-engineer`, `technical-writer`, `security-reviewer` | `/implement`, `/test`, `/review` |
| `fix` | `qa-engineer` writes the failing regression test, `fullstack-developer`, code review, `security-reviewer` | `/test`, `/implement`, `/review` |
| `style` | `designer` | `/implement`, `/review` |
| `chore` | `fullstack-developer`, code review | `/implement`, `/review` |
| `docs` | `technical-writer` | `/review` |

`/develop` runs without the human and stops at the open pull request, or at a question
only the human can settle. A step the route leaves out is named in the pull request,
with the reason. `security-reviewer` always runs on `feat` and `fix`.

It refuses a ticket that is not shaped (sections Parent, What to build, Mock-up,
Acceptance criteria, Blocked by, none empty), whose blockers are open, or whose
mock-up is not on `main`.

### `/develop-all`

It delivers the open tickets of a spec without the human, one after the other, as one stack of
pull requests (ADR 0036). Each branch starts from the last ticket delivered, and its pull
request targets that branch; the lowest one targets `main`.

1. **The plan.** `tech-lead` writes the delivery plan with the breakdown: what must be done
   before the run, the order, what is left out. The human approves it in `/define`, which also
   writes the plan of a spec already cut (`/define <spec>`).
2. **Before the run.** The human does what the plan lists first. The run refuses to start while
   one is missing.
3. **The run.** A ticket that is blocked is left out with those that depend on it; the others
   go on. It ends with the pull requests in the order to review and merge them, the
   questions, and the tickets left out.
4. **The review.** The human merges, by squash, the pull request that targets `main`, and only
   that one. GitHub deletes its branch and retargets the next one to `main`.
5. **Again.** After a merge, a correction or an answer, `/develop-all <spec>` carries the
   change up the stack, by merges only, then delivers what is left. Until then, the next
   pull request can show a conflict or a check that fails.

## Handovers

Each step ends with a comment on its issue whose first line is `## Handover: <step>`
and second line `Result: <result>`: what was done, what was not verified, what the
next step must know. Only the comments of the owner in `.github/CODEOWNERS` are read.

The answer of the human to a `Result: blocked` is a comment too, whose first line is
`## Answer: <step>`. `/issue` writes it; without it, the ticket stays blocked.

Between two gates, the progress of an issue is in its handovers and on its work
branch. No session keeps state the next one needs.

A work branch never rebases: each step merges its base into it when the base has moved:
`origin/main`, or the branch under it in a stack. The skills that open a pull request turn
Auto-fix on when the session offers it: the session is then woken on a CI failure, a
merge conflict or a review comment. It lifts no rule.

## Going back

| When | What happens |
|---|---|
| `code-review` finds a fault | `/implement` sends it back to `fullstack-developer` and reviews again, three rounds at most |
| `/test` finds a gap | `/implement` fixes the application, never the test, then `/test` runs again. `/develop` does it by itself, three returns at most |
| `security-reviewer` finds a blocker | No pull request is opened. `/implement` fixes it, then the steps after it run again |
| The spec is ambiguous or wrong | The ticket is blocked; `/issue <ticket>` puts the question to the human, corrects the spec issue after their yes, records the answer and starts `/develop` again |
| The mock-up must change | `/design <issue>` again, and a new design pull request. A code pull request cannot change `design/`: CI refuses it |
| A ticket is too large | `tech-lead` cuts it again, with the new delivery plan; the scope does not change |

## Issues the human writes by hand

A bug, a chore, a style or documentation change is a ticket without a parent.
`tech-lead` gives it its structure and its label (job 3), then `/develop` takes it:
`/issue <issue>` does both.

- **Bug** (`fix`): `/test` commits the regression test that reproduces it, which must
  fail; `/implement` writes a failing unit test at the level of the fault, then the
  fix; `/review` has `security-reviewer` review the diff and opens the pull request.
- **Style** (`style`): the visual layer of the design system, its tokens and themes,
  and the look of its atoms, molecules and templates. No spec and no mock-up: the
  ticket and `.claude/rules/design-system.md` are its reference. `designer` works it
  test first; the human reviews it in Storybook.
- **Chore** (`chore`): delivered by `/develop`, unless it changes the frame (listed in
  `docs/conventions.md`): that one is done with the human, by hand or on request.
  `chore/` is the only kind of branch that may change the frame, and the only one
  whose own checks run in CI: review it accordingly.
- **Documentation** (`docs`): `technical-writer` does the work; `/review` opens the
  pull request.

## Gates

| Gate | What the human validates | How it is recorded | How it is enforced |
|---|---|---|---|
| Product | What to build and in which order | The roadmap in `docs/product/`, merged by a `docs/` pull request (ADR 0028) | Milestones and feature issues are created after the merge (ADR 0029) |
| Spec | Stories, acceptance scenarios, what is out of scope | The spec issue, label `spec`, published after the human's yes | `/define` publishes only after the yes; `/develop` refuses a ticket whose parent has no label `spec` |
| Design | Screens and states | The brief `design/<NNN>-<slug>/brief.md` on `main`, with the version chosen and the link of the mock-up (ADR 0034) | `conventions.py design-approved`, run by `/define`; `/develop` refuses a ticket whose brief is not on `main`; `conventions.py paths` keeps every other branch out of `design/` |
| Breakdown | The tickets, their order and what is done before the run | The tickets, sub-issues of the spec, and the comment `## Delivery plan`, published after the human's yes | `/define` publishes only after the yes |
| Review | Code, tests and documentation of a ticket | Pull request merged | Branch protection; agents cannot merge |
| Deploy | Going to production | Manual trigger | No agent has production access |

The spec and the breakdown are approved in a conversation: no file proves them, and CI
does not check them. The gates on the mock-up and on the code are merged pull
requests.

## Agents

| Agent | When | Access |
|---|---|---|
| `product-owner` | `/define`: the facts of the interview, then the acceptance scenarios of the spec | Read-only |
| `security-reviewer` | `/define`: the Security Considerations of the spec; `/review`: the diff of a ticket | Read-only |
| `designer` | `/design`: the brief and the mock-up; `/implement`: a `style` ticket | Writes `packages/design-system/` and its end-to-end test, and `design/<NNN>-<slug>/` |
| `tech-lead` | `/define`: the breakdown into tickets and the delivery plan; a hand-written issue; a ticket too large | Reads the code; writes issues, no file |
| `fullstack-developer` | `/implement`: code, unit and integration tests first | Writes code and its tests under `apps/`; uses the design system, never edits it |
| `qa-engineer` | `/test`: end-to-end and regression tests, by hand, from the spec and the mock-up (ADR 0027) | Writes under `packages/e2e/` only; does not read the implementation first |
| `technical-writer` | `/review`: the user documentation, once the tests pass | Writes `apps/docs/`, `README.md` and `docs/architecture.md` |

`code-review` is a skill, not an agent: two reviewers in a new session, one on the
standards of the repository and one on the spec. The skills imported from another
repository carry an `ORIGIN.md` and are never edited; a rule of Portflow prevails over
them (ADR 0025).

The `designer` agent draws the mock-up in Claude Design, from the Portflow design
system, which is generated from `packages/design-system` (ADR 0019). It draws versions for
the highest role, at one width (ADR 0033), then the one the human chose in full: every
state, desktop and phone, and the other roles only where the screen changes (ADR 0032).
The screens stay in Claude Design, one canvas per domain; the repository keeps the brief
(ADR 0034).

## Status

| Command | State |
|---|---|
| `/issue`, `/define`, `/design`, `/develop`, `/implement`, `/test`, `/review` | Written, never run |
| `/develop-all` | Written, never run; its merges were tried in a throwaway repository |

A GitHub Project board shows the roadmap, one milestone per slice (ADR 0029), and
whose turn it is on each issue, one column per step (ADR 0030, ADR 0031):

| Column | What is in it | Whose turn |
|---|---|---|
| `new` | A feature or a ticket that is written and not shaped | Human: triage |
| `spec` | `/define` in progress: interview, spec, and the breakdown when there is no mock-up | Human and the session |
| `design` | Mock-up in progress, or design pull request open, then the breakdown | `designer`, then the human |
| `ready` | A shaped ticket waiting for `/develop` | Nobody: the queue |
| `dev` | `/implement` | `fullstack-developer`, or `designer` for a `style` ticket |
| `test` | `/test` | `qa-engineer` |
| `review` | `/review`, then the code pull request open | Review agents, then the human |
| `done` | Merged | Nobody |

A spec issue waits in `dev` while its tickets are delivered. Each skill sets the
column of the step it starts, through `scripts/board.py`: `/define` sets `spec`, then
`ready` on the tickets it publishes and `dev` on their spec issue; `/design` sets
`design`; `/implement`, `/test` and `/review` set `dev`, `test` and `review` (ADR 0031).
The human triages a hand-written issue from `new` to `ready` and corrects a drift; the
built-in workflows of the project set `new` and `done`. A move that fails never blocks
a step: the handover comment says so. No skill reads a column to decide, and a column
never proves a gate.

## Limits

- Keep at most two features waiting for human review.
- Two Claude Code guards and the git hooks catch mistakes; none is a security boundary:
  - `.claude/hooks/guard_git.py` blocks, in Claude Code sessions, the git and gh
    commands that cross a gate: merging, approving, pushing to or rewriting `main`,
    force pushing, skipping or disabling hooks, starting a workflow, changing
    repository settings. It looks for git and gh behind wrappers and in subshells,
    and blocks a git or gh command it cannot parse.
  - `.claude/hooks/guard_edit.py` asks the human before an agent edits the frame:
    the guards, `.claude/settings.json`, `.githooks/`, the convention checks, the CI
    workflows. It does not see a file written through a shell command.
  - `.githooks/` (`pre-commit`, `commit-msg`, `pre-push`) applies to every git
    command of the clone, once `core.hooksPath` is set. The skills set and check it,
    in a worktree too, with `conventions.py setup --fix`.
- Branch protection is the real lock. Because agents push with the owner's account, a
  required approval cannot be used; switching to a bot account later would allow it.
