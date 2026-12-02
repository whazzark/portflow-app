# 0028. The roadmap as milestones on the project board

Status: accepted (2026-12-02)

Completes ADR 0010: the project board also shows the roadmap. Leaves open what ADR
0025 left open: the columns of the board. Goes back on issue #162, which was never
written as an ADR: "no roadmap, no milestone".

## Context

The MVP is built in slices: each one is a usable step of the product, and the last
one makes the MVP. Someone, human or agent, must be able to see which slice a feature
belongs to, in which order the slices come, and how far each one is.

Issue #162 kept that out of GitHub: an MVP line in the story map, and delivery read
from the board alone. Two things were missing. An agent reads an issue with
`gh issue view`: it then saw no slice at all. And nothing counted the progress of a
slice.

A custom field of the project board would hold the slice, but it lives in the project
only: it is not on the issue, and reading it takes a query on the project. A
milestone lives on the issue, and GitHub counts its closed issues.

## Decision

- **One milestone per slice of the roadmap.** A slice is a usable step of the product,
  named `<order> · <what the user can do>`. A milestone has no due date and is not a
  release: delivery stays a flow, and releases are cut from what is merged.
- **A feature carries one milestone, an epic carries none.** The milestone is on the
  spec issue of the feature and on each of its tickets. An epic is a user activity and
  may span several milestones; a feature is a sub-issue of its epic.
- **The slices are decided in the story map.** `docs/product/story-map.md` names the
  slices in order and draws the MVP line after the last slice of the MVP. The
  milestones are created from it, after the human merged the discovery pull request.
  There is no `roadmap.md`.
- **Only the milestone being built is broken down into features.** Later milestones
  exist with their title and description, and their epics; their features are created
  when they are next.
- **The project board draws the MVP line.** A single-select field `Scope` has the
  values `MVP` and `Post-MVP`. The board has four views: Roadmap (table grouped by
  milestone), Epics (the epics with the progress of their sub-issues), Board (kanban by
  status, for the milestone being built) and MVP line (table grouped by `Scope`). It
  has no date field and no iteration field.

## Consequences

- An agent knows the slice of an issue from the issue itself.
- The product gate does not move: the slices change through a pull request on the
  story map, then the milestones follow. A milestone created or renamed in GitHub
  alone is a drift, and no script checks it.
- `Scope` lives in the project only. It repeats what the story map says, for the
  views; the story map prevails.
- The views of a project cannot be created through the API of GitHub: the human
  creates them once, by hand.
- The columns of the board are still to be decided.
