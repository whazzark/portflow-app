# 0025. Delivery with imported skills, tickets and two commands

Status: accepted (2026-12-02)

Completed by ADR 0026: the user documentation is the site `apps/docs`, behind the
login. Superseded in part by ADR 0027: `qa-engineer` writes the end-to-end tests by
hand. Superseded in part by ADR 0028: `/discover` and the story map are removed; the
maintainer writes the roadmap by hand. Completed by ADR 0030: the columns of the
project board, left undecided here. Completed by ADR 0032: the human chooses the
mock-up among versions before it is drawn in full. Superseded in part by ADR 0034: the
folder of a mock-up holds its brief only, with the link of its page in Claude Design.
Completed by ADR 0036: every ticket of a spec in one run, left undecided here. Superseded
in part by ADR 0037: `/shape` is now `/define` and `/deliver` is `/develop`. The text below
is kept as it was decided.

Supersedes in part ADR 0008, 0009, 0010 and 0011: the spec is no longer a file merged
by a pull request, an issue is no longer delivered by one code pull request, and the
stages, the agents, the branch paths and the frame change accordingly. What those ADRs
say about human gates, tests first, the guards, the checks of `main` and the sources of
truth this ADR does not name stands.

## Context

The workflow of ADR 0008 to 0011 was written in this repository and has never been
run. It asks the human to start up to six stages per issue, in six sessions, and it
makes the spec a file with its own pull request, its own format and three checks.

Ready-made skills now cover most of that chain. The skills of Matt Pocock
(https://github.com/mattpocock/skills, MIT licence) interview the human along a tree
of decisions, write the spec as an issue, cut it into vertical slices with their
dependencies, and implement test first with a review on two axes. They are
interactive, which was the reason Spec Kit was removed (ADR 0009). Other existing
tools cover what they lack: the test agents of Playwright for end-to-end tests, the
built-in `/security-review` of Claude Code.

This repository is also a place to try agents. A role agent that applies a known
skill, with the rules of Portflow in its own definition, is easier to compare and to
change than an agent whose whole method is written here.

## Decision

- **The skills are imported, not rewritten.** The skills taken from another
  repository are copied into `.claude/skills/` with their origin and licence, and are
  not modified. What is specific to Portflow lives in the agent definitions,
  `CLAUDE.md` and `.claude/rules/`. When a rule of Portflow and an imported skill
  disagree, the rule of Portflow prevails.

- **The spec of a feature is a GitHub issue.** It is drafted from the interview,
  completed by two agents, validated by the human in the conversation, then published.
  There is no `specs/` folder, no spec pull request and no `spec/` branch. Its
  sections, always present and in this order: Problem Statement, Solution, User
  Stories, Acceptance Scenarios (Given / When / Then), Implementation Decisions,
  Testing Decisions, Security Considerations, Out of Scope, Further Notes.

- **A spec is cut into tickets.** A ticket is a sub-issue of the spec: one vertical
  slice, delivered and tested on its own, that says what blocks it. Its sections,
  always present and in this order: Parent, What to build, Mock-up, Acceptance
  criteria, Blocked by. The Mock-up section links to the screens and states of the
  approved mock-up and never copies a label.

- **A section that does not apply contains `None`.** This holds for a spec issue and
  for a ticket of any label, so that an empty section is a judgement, not an omission.
  The security section of a spec is written by the security reviewer, `None` included.

- **One branch and one pull request per ticket**, merged by the human. The branch is
  `<type>/<NNN>-<slug>`, where the type is the label of the ticket and `<NNN>` its
  number. An issue the human wrote by hand (a bug, a chore, a style or documentation
  change) is a ticket without a parent.

- **The issue forms are removed.** Issues are free text. The `tech-lead` agent gives
  a ticket its structure and its label. The labels stay: `feat`, `fix`, `chore`,
  `docs`, `style`, `epic`.

- **Two commands.**

  | Command | Human | Steps | Ends with |
  |---|---|---|---|
  | `/shape` | Present | Interview, spec, mock-up, breakdown | Tickets published |
  | `/deliver` | Absent | Implement, test, review | Pull request of the ticket open |

  The steps of `/deliver` stay available one by one: `/implement`, `/test`, `/review`.
  `/discover` and the story map stay as they are.

- **The steps of a feature.**

  | Step | Led by | Method | Deliverable |
  |---|---|---|---|
  | Interview | The main session, with `product-owner` for the facts | `grill-with-docs` | Decisions; `CONTEXT.md` and ADRs up to date |
  | Spec | The main session, then `product-owner` and `security-reviewer` | `to-spec` | The spec issue |
  | Mock-up, when there is a screen | `designer` | `/design` | `design/<NNN>-<slug>/`, design pull request |
  | Breakdown | `tech-lead` | `to-tickets` | The tickets |
  | Implement | `fullstack-developer`, then the two reviewers of `code-review` | `tdd`, `code-review` | Code, unit and integration tests |
  | Test | `qa-engineer` | The test agents of Playwright | End-to-end and regression tests |
  | Review | `technical-writer`, then `security-reviewer` | `/security-review` | User documentation, security report, pull request |

  The interview, the spec and the validation of the breakdown stay in the main
  session: an agent cannot ask the human a question, nor launch another agent.

- **`/deliver` picks its route from the label of the ticket.**

  | Label | Route |
  |---|---|
  | `feat` | `fullstack-developer`, code review, `qa-engineer`, `technical-writer`, `security-reviewer` |
  | `fix` | `qa-engineer` writes the failing regression test, `fullstack-developer`, code review, `security-reviewer` |
  | `style` | `designer` |
  | `chore` | `fullstack-developer`, code review |
  | `docs` | `technical-writer` |

  It refuses a ticket without a known label or with a missing section. A step it
  leaves out is named in the pull request, with the reason. `security-reviewer`
  always runs on `feat` and `fix`.

- **Seven agents.** `product-owner`, `security-reviewer`, `designer`, `tech-lead`,
  `fullstack-developer`, `qa-engineer`, `technical-writer`. `tech-lead` is new: it
  cuts a spec into tickets, owns their structure, and cuts a ticket again when it
  proves too large; it never changes the scope. `devops-engineer` is removed: a change
  of CI or infrastructure is an ordinary ticket. `code-reviewer` is removed: the two
  reviewers of the `code-review` skill, one on the standards of the repository and
  one on the spec, do its work.

- **The mock-up lives in `design/<NNN>-<slug>/`** at the root of the repository,
  where `<NNN>` is the number of the spec issue: `brief.md` and the export of the
  mock-up. Only a `design/` branch changes it.

- **The gates.**

  | Gate | What the human validates | How it is recorded |
  |---|---|---|
  | Product | What to build and in which order | Discovery pull request merged |
  | Spec | Stories, scenarios and what is out of scope | The spec issue, published after the human's yes |
  | Design | Screens and states | `design/<NNN>-<slug>/` on `main` |
  | Breakdown | The tickets and their order | The tickets, published after the human's yes |
  | Review | Code, tests and documentation of a ticket | Pull request merged |
  | Deploy | Going to production | Manual trigger |

- **Sources of truth.** The behaviour of the product is decided in the spec issue the
  human validated; once a ticket is merged, its tests are what holds that behaviour.
  The labels shown to the user are in the approved mock-ups, under `design/`. The
  other lines of the table of ADR 0011 stand, and a business rule written anywhere
  else is still a note.

- **The frame.** `specs/_TEMPLATE/` and the issue forms leave it, with the checks that
  read a spec file. A `design/` branch may change `design/<NNN>-<slug>/` of its issue;
  every other branch but `chore/` leaves `design/` alone.

- **This ADR is applied by the issues that follow it.** Until they are merged,
  `docs/workflow.md` and `docs/conventions.md` describe the workflow in force.

## Consequences

- The human starts two commands per feature instead of six stages, and reviews
  smaller pull requests, but more of them: one per ticket.
- Two gates are no longer proved by git. A spec and a breakdown are approved in a
  conversation; what remains is the issue. The gates on the mock-up and on the code
  are still merged pull requests, and no agent merges.
- The spec is not versioned and is not kept up to date after the code. What lasts is
  in `CONTEXT.md`, the ADRs, the mock-ups, the tests and the user documentation.
- Traceability by functional requirement (`n/FR-kkk`) and the test report are gone.
  Whether a ticket does what the spec says is judged by the spec reviewer of
  `code-review`, by the tests of `qa-engineer` and by the human.
- The imported skills can be refreshed from their source, since they are not changed
  here. A skill that names `GLOSSARY.md` reads `CONTEXT.md`: the agents are told so.
- The independence of the QA agent rests on its separate context: it is launched by
  the same command as the developer, but does not see the code being written.
- The rule that prevails over a skill is text against text. What must never happen
  stays in the guards and in branch protection.

## Not decided here

- The columns of the project board of ADR 0010, which followed the old stages
  (issue #162).
- The label that tells a spec issue from a ticket, and what the labels the imported
  skills expect become (issue #171).
- Where the user documentation lives and how it is published (issue #177). Until
  then ADR 0014 stands.
- Delivering every ticket of a spec in one run, in parallel where nothing blocks.
