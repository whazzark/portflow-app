# 0028. A roadmap written by hand

Status: accepted (2026-12-02)

Supersedes in part ADR 0025: the line "`/discover` and the story map stay as they
are". Supersedes in part ADR 0026: the folder of a how-to guide is no longer an
activity of the story map. The rest of both ADRs stands.

## Context

ADR 0025 kept `/discover`, which builds a vision, a story map and a roadmap in
`docs/product/` and proposes the issues of the next release. It has never been run.

The maintainer knows the scope of the MVP and prefers to write its roadmap by hand.
`/shape` then details each feature of it: it takes a `feat` issue to a spec issue, a
mock-up and tickets. A story map and a command to build it add a format and a step
that nothing else in the workflow needs.

## Decision

- **`/discover` is removed**, with the story map and the review of it by
  `product-owner`.
- **`docs/product/` stays.** It holds the roadmap the maintainer writes by hand, in a
  free format. `product-owner` and `/shape` read it during the interview.
- **The product gate is the roadmap merged** into `docs/product/` by a `docs/` pull
  request, which the human merges.
- **The label `epic` stays.** An epic groups the features of a theme as native
  sub-issues (`gh issue create --parent <epic>`).
- **A how-to guide goes in the folder of the theme of its epic**:
  `how-to/<theme>/<action>.md` in `apps/docs/src/content/docs/`.
- **A feature issue is written by the maintainer** and is what `/shape` takes: label
  `feat`, one user action, title `<Area>: <what the user does>`, a short body.

## Consequences

- The product decisions are in `docs/product/`, written by the maintainer, with no
  format to keep.
- No agent proposes the features of a release: the maintainer creates the epics and
  the feature issues.
- The user documentation groups its how-to guides by the theme of an epic instead of
  an activity of the story map.
- ADR 0025 and 0026 still mention `/discover` or the story map: their text stays as it
  was decided, with a note under the status line.
