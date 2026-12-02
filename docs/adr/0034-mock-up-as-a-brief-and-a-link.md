# 0034. The mock-up as a brief and a link, one canvas per domain

Status: accepted (2026-12-02)

Supersedes in part ADR 0019, 0025 and 0032: the mock-up is no longer exported into the
repository, and the versions are no longer kept once the final one is drawn. The gate does
not change: the human merges the design pull request.

## Context

The folder of a mock-up holds its brief and the export of its screens (ADR 0025). The
export of the login (#202) is 1.3 MB, of which 1.2 MB is a copy of the design system that
`packages/design-system` already holds. Git keeps it in its history even once it is deleted,
and each mock-up would add its own. The screens are 24 kB.

The export was there so that anyone could read the mock-up, since a canvas of Claude Design
is private to its owner. The maintainer is the only developer of Portflow, and owns the
canvases.

Each mock-up also has a canvas of its own. With several features per domain, that is dozens
of links and no view of the screens of a domain together. A canvas holds 512 files and 40
pages: the login used 89 files, of which 17 for the version chosen. The versions set aside
are what fills it.

## Decision

- **The repository keeps the brief only**: `design/<NNN>-<slug>/brief.md`. It holds the
  labels, the states, the roles, the version chosen and the link of the mock-up. No export,
  no copy of the design system.
- **The merge of the brief approves the mock-up**: the brief of the spec issue is on `main`,
  with its lines `Version chosen:` and `Mock-up:`. The brief is the reference for the labels
  and the states; the canvas, for what they look like. When they disagree, the brief wins and
  the gap goes to the human.
- **One canvas per domain, one page per feature.** The canvas of a domain is named
  `Portflow - <title of the epic>`, and the page of a feature `<feature> #<spec issue>`. One
  more page, `Components`, holds the files the screens share, which are not screens.
- **Only the final version is kept.** The versions to compare are drawn on a page of the same
  canvas, `<feature> #<spec issue> (exploration)`, removed with its files once the version
  chosen is drawn in full. The brief says which version was chosen and why, not what the
  others were.
- **The approved brief holds only what the delivery reads.** The notes that served to draw it
  (context of use in detail, UX rules copied from the repository, widths, questions) are removed
  once the mock-up is reviewed. An open question is answered by the human first.
- **The session gives the screens to the agents that cannot open Claude Design.** It saves
  the sources of the page outside the repository and passes them the folder.

## Alternatives

- **The export without the copy of the design system**: 50 kB per feature, and a frozen
  trace of what was approved. One more step and one more copy to keep in line with the
  canvas, for one reader who can open the canvas.
- **The export deleted once the screens are built**: the history of Git keeps its weight, and
  each feature needs one more pull request.
- **A page of the screens attached to the issue** (`gh issue artifact`): one more copy, and a
  command in preview.
- **One canvas for the whole product**: full after some twenty features, and one mistake
  reaches every mock-up.
- **One canvas per feature**: no limit to watch, dozens of links, no view of a domain.
- **The versions kept in a canvas of their own**: a trace of the choice, which nobody reads
  once the screen is approved, and a second link per feature.

## Consequences

- A screen can change in Claude Design after its approval, and no check sees it. Only a run
  of `/design` changes the page of an approved feature, and it goes through a design pull
  request.
- The delivery of a ticket with a screen needs a session that can open the canvases of the
  maintainer. If someone joins the project, the canvases are shared with them, or the export
  comes back by a new ADR.
- The pages of a domain share one copy of the design system. Updating it for a new feature
  changes the look of the older pages: they follow the design system, and are no longer
  exactly what was approved.
- A version set aside is lost, but for the history of the canvas in Claude Design. Going back
  to one means drawing it again.
- A canvas near its limit is split by a new one, `Portflow - <title of the epic> 2`.
