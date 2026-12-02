# Issue tracker: GitHub

Issues, specs and tickets of Portflow live in the GitHub issues of this repository. Use
the `gh` CLI, run from inside the clone so that it picks the repository from
`git remote -v`. Never file an issue into `mattpocock/skills`.

Where this page and an imported skill disagree, this page prevails; where it and
`docs/conventions.md` or ADR 0025 disagree, they prevail.

## Operations

- **Create an issue**: `gh issue create --title "..." --body-file <file>`. The title is
  `<Area>: <result>` (`docs/conventions.md`), in English.
- **Read an issue**: `gh issue view <n> --json number,title,body,labels,comments`.
- **Make an issue a sub-issue**: `gh issue create --parent <parent> ...`, or
  `gh issue edit <parent> --add-sub-issue <child>`.
- **Milestone**: a feature carries the milestone of its slice, on its spec issue and on
  each of its tickets (ADR 0029): `gh issue create --milestone "<title>" ...`, or
  `gh issue edit <n> --milestone "<title>"`. A `style` issue carries the milestone
  `Design system` and is a sub-issue of the epic of the same name (ADR 0035). Never create,
  rename or close a milestone unless the human asks: the slices are decided in the roadmap of `docs/product/`.
- **Blocking**: GitHub's native issue dependencies, with
  `gh issue create --blocked-by <n>,<n> ...` or
  `gh issue edit <child> --add-blocked-by <blocker>`. The ticket keeps its `Blocked by`
  section all the same (ADR 0025).
- **Comment**: `gh issue comment <n> --body-file <file>`.
- **Labels**: `gh issue edit <n> --add-label "..."`. Only the labels of
  `docs/agents/triage-labels.md`; never create a label.
- Never close or edit a parent issue, and never close an issue: the pull request that
  says `Closes #<n>` does it at merge.

## When a skill says "publish to the issue tracker"

Publish only after the human said yes in the conversation: that yes is the gate of the
spec and of the breakdown (ADR 0025).

- **A spec** (`to-spec`) is one issue, with the sections of ADR 0025, in this order:
  Problem Statement, Solution, User Stories, Acceptance Scenarios, Implementation
  Decisions, Testing Decisions, Security Considerations, Out of Scope, Further Notes.
  These replace the template of `to-spec`.
- **A ticket** (`to-tickets`) is a sub-issue of its spec, with the sections of ADR
  0025, in this order: Parent, What to build, Mock-up, Acceptance criteria, Blocked by.
  These replace the issue template of `to-tickets`; the Blocked by section is kept even
  when the blockers are native dependencies.
- A section that does not apply contains `None`.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue**, comments included.

## Pull requests

The body of a pull request has the sections of `.github/pull_request_template.md`
(`docs/conventions.md`).

**PRs as a request surface: no.**
