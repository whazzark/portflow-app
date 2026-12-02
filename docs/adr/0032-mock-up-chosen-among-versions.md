# 0032. The mock-up chosen among versions

Status: accepted (2026-12-02)

Completes ADR 0019 and ADR 0025: how the `designer` agent draws a mock-up, and a choice
of the human inside the mock-up step of `/shape`. The gate does not change: the human
merges the design pull request.

## Context

The `designer` agent draws one version of a mock-up (ADR 0019). The human can accept it
or correct it, but has nothing to compare it with: the first idea of the agent becomes
the screen. The design system fixes the components and their look, not the composition
of a screen, its hierarchy and the help it gives while the user works. That is where
versions differ.

Drawing every state of every version would cost three times the work for screens that
are thrown away, and the human would have to read them all.

Nothing says either for which role a mock-up is drawn. The roles of `CONTEXT.md` are
nested: an organization admin has the permissions of an operations admin, who has those
of an operations lead, who has those of an observer.

## Decision

- **Every mock-up starts with an exploration.** The `designer` draws three versions, A, B
  and C, from the same design system and with its components only. It then draws D, which
  starts from the one it finds the most relevant to the feature and borrows from the two
  others. The aim is the same for all: a sober, clean and modern interface.

- **The exploration shows the key states only**: the nominal state of each screen, and a
  state that changes its layout. The versions are compared on one page: one column per
  version, one row per screen, in two bands with the same columns, desktop (1280px)
  above and phone (390px) below.

- **The human chooses in the conversation, before the rest is drawn.** `/design` stops
  after the exploration. The human confirms D, takes another version, or asks for
  changes. The choice is written in the brief.

- **Only the chosen version is drawn in full**, on a page of its own: every state of the
  brief, at both widths. The export in `design/<NNN>-<slug>/mockup/` holds this page only,
  so what is merged stays the one reference for the labels, the code and the tests.

- **A quick win is a proposal.** The designer may add small helps that ease the use of a
  screen. One that only concerns the composition is part of the version. One that adds a
  behaviour the spec does not have is listed for the human, and enters the final version
  only once it is in the spec.

- **A mock-up is drawn for the highest role first, then derived.** The versions are drawn
  for the highest role to which the spec gives access to the screen. The screens of the
  other roles are derived from the chosen version and drawn only where they differ. What
  a role sees and does comes from the spec; what the spec does not settle is a question
  to the human.

- **Changes asked after the exploration are made on the final version.** The versions are
  drawn again only when the human asks for it.

## Alternatives

- **The choice in the design pull request**, with D drawn in full before it: no stop, but
  everything is drawn again when the human prefers another version.
- **Versions for new screens only**: fewer drawings for a small change of an existing
  screen. The maintainer wants the comparison for every mock-up.
- **Drawn for the main user of the screen**: the other roles would be derived by adding
  as well as by removing, and an element added late has had no place in the versions.

## Consequences

- A mock-up takes two runs of the `designer` and one more answer of the human, who is
  present during `/shape`.
- The exploration stays in Claude Design, in the artifact of the mock-up: it is not in
  the repository. The brief keeps the axis of each version, what D borrows and the choice.
- A screen drawn for the highest role can serve badly the role that uses it the most.
  The brief names the main user, and the versions are judged on their task too.
- The agents that read a mock-up (`tech-lead`, `fullstack-developer`, `qa-engineer`,
  `technical-writer`) do not change: they read the export.
- The mock-up of #202, drawn before this ADR, keeps its one version.
