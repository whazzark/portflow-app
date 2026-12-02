# Delivery workflow

One issue goes through up to three pull requests. A human merges each of them.
The human also starts each stage, one skill per session; inside a stage, the agents
work without waiting, and stop only on a question that is the human's to answer.

```
issue
  |  spec, security review of the spec
  v
spec PR        spec/<NNN>-<slug>        -- gate 1: human merges -->  spec approved
  |  /design (only if ui_impact: yes): brief and mock-up by the designer agent
  v
design PR      design/<NNN>-<slug>      -- gate 2: human merges -->  design approved
  |  development, tests, documentation, review
  v
code PR        feat/<NNN>-<slug>        -- gate 3: human reviews and merges
  |
  v
production deployment: started by a human
```

## Stages

| Stage | Skill | Agents | Deliverable | Ends with |
|---|---|---|---|---|
| Shape | `/shape <issue>` | `product-owner`, `security-reviewer`, `designer` (through `/design`), `tech-lead` | The spec issue, the mock-up, the tickets | Spec and tickets published after the human's yes in the session; design PR merged by the human |
| Design | `/design <issue>` | `designer` | `brief.md`, the mock-up in Claude Design and its export in `design/` | Design PR, merged by the human |
| Deliver | `/deliver <ticket>`, which chains the three steps below by the route of the label | All of theirs | The pull request of the ticket | Code PR, merged by the human |
| Implement | `/implement <ticket>` | `fullstack-developer`, then `code-review` in a new session; `designer` for a `style` ticket | Code, unit and integration tests | Branch pushed |
| Test | `/test <ticket>` | `qa-engineer` | End-to-end and regression tests | Branch pushed, or back to `/implement` |
| Review | `/review <ticket>` | `technical-writer`, `security-reviewer` | `apps/docs/`, the security report | Code PR opened |

`/deliver` runs without the human and stops at the open pull request or at a question
only the human can settle. Its routes are in `.claude/skills/deliver/SKILL.md`
(ADR 0025): `feat` goes through every step, `fix` starts with its failing regression
test, `chore` is implemented and reviewed for code, `style` goes to `designer`, `docs`
to `technical-writer`. A step the route leaves out is named in the pull request.

Each skill ends with a handover comment on the issue, whose first line is
`## Handover: <stage>`: what was done, what was not verified, what the next stage must
know. Run each stage in a fresh session.

The skills that open a pull request turn Auto-fix on when the session offers it: the
session is then woken on a CI failure, a merge conflict or a review comment. It lifts
no rule.

A work branch never rebases: each stage merges `origin/main` into it when `main` has
moved, for example after the design pull request.

## Going back

| When | What happens |
|---|---|
| `code-review` finds a fault | `/implement` sends it back to `fullstack-developer` and reviews again, three rounds at most |
| `/test` finds a gap | `/implement` fixes the application, never the test, then `/test` runs again. `/deliver` does it by itself |
| `security-reviewer` finds a blocker | No pull request is opened. `/implement` fixes it, then the steps after it run again. `/deliver` does it by itself |
| The spec is ambiguous or wrong | The human answers; the change goes through a spec pull request, and the work branch merges it. A code pull request cannot edit `spec.md` or `design/`: CI refuses it |
| A ticket links a mock-up not merged yet | `/deliver` refuses the ticket until the design pull request is merged |

## Bugs

A bug (label `fix`) has no spec of its own. Its branch is `fix/<NNN>-<slug>`.
`/deliver <ticket>` runs its route:

1. `/test` creates the branch and commits the regression test that reproduces the
   bug. It must fail.
2. `/implement` has `fullstack-developer` write a failing unit test at the level of
   the fault, then the fix, and the code review; the regression test passes.
3. `/review` has `security-reviewer` review the diff, then opens the pull request; the
   human reviews and merges.

## Style

A style ticket (label `style`) changes the visual layer of the design system: its
tokens and themes, and the look of its atoms, molecules and templates. It has no spec
and no mock-up: the ticket and `.claude/rules/design-system.md` are its reference. Its
branch is `style/<NNN>-<slug>`.

1. `/deliver <ticket>` runs `/implement`, which launches `designer`, which works the
   ticket test first, and checks the package; then `/review` opens the pull request
   (`style(...)`, `Closes #<ticket>`).
2. The human reviews the result in Storybook and merges, or asks for changes.

## Chores

A chore (label `chore`) is delivered by `/deliver`, on a `chore/` branch, unless it
changes the frame: that one is done with the human, by hand or on request. `chore/` is
the only kind of branch that may change the frame (listed in `docs/conventions.md`),
and the only one whose own checks run in CI: review it accordingly.

## Status

The stages are driven by Claude Code skills, run in an interactive session.

| Skill | State |
|---|---|
| `/shape`, `/design`, `/deliver`, `/implement`, `/test`, `/review` | Written, never run |

A GitHub Project board shows the roadmap, one milestone per slice (ADR 0029). Its
columns, one per stage in ADR 0010 and 0011, are to be decided again (ADR 0025): the
skills do not read or move cards yet.

## Gates

| Gate | What the human validates | How it is recorded | How it is enforced |
|---|---|---|---|
| Product | What to build and in which order | Roadmap merged into `docs/product/` by a `docs/` PR | Milestones and issues are created only after the merge |
| 1. Spec | User stories, requirements and acceptance scenarios | Spec on `main` | `conventions.py spec-approved`, run by the skills and in CI; `conventions.py paths` keeps a code pull request from editing the spec |
| 2. Design | Screens and states | Mock-up export in `design/` on `main` (`brief.md` alone is not enough) | `conventions.py design-approved`, run by the skills and in CI |
| 3. Review | The code | PR merged | Branch protection; agents cannot merge |
| Deploy | Going to production | Manual trigger | No agent has production access |

## Where the state lives

The gates live in git: a feature is "spec approved" because its spec is on `main`.
Between two gates, the progress of an issue is in its handover comments and on its
work branch. No session keeps state the next one needs.

## Roles

| Agent | When | Access |
|---|---|---|
| `product-owner` | Interview and spec | Read-only |
| `security-reviewer` | Spec review, then review of the code pull request | Read-only |
| `designer` | Design stage, and style tickets (`/implement`) | Writes `packages/design-system/` and its end-to-end test, and the brief and the mock-up export in `specs/<NNN>-<slug>/design/` |
| `fullstack-developer` | Development, unit and integration tests first | Writes code and the tests under `apps/`; uses the design system, never edits it |
| `qa-engineer` | End-to-end and regression tests, from the spec and the mock-up | Writes under `packages/e2e/` only, does not read the implementation first |
| `technical-writer` | Documentation, once the tests are green | Writes documentation |
| `tech-lead` | Breakdown of a spec into tickets (ADR 0025), and the structure of a ticket | Reads the code; writes issues, no file |

The `designer` agent draws the mock-up in Claude Design, from the Portflow design
system, which is generated from `packages/design-system` (ADR 0019). The human reviews
it, asks for changes or makes them, and merges the design pull request: gate 2 is theirs.

## Pull requests of an issue

Up to three: spec, design, code. The code is one branch and one pull request, back
end and front end together, never split: the skills find the work branch from the
issue number. What each pull request must contain is in `docs/conventions.md`.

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
