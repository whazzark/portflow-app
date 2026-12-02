# 0035. An epic and a milestone for the design system

Status: accepted (2026-12-02)

Completes ADR 0029: a milestone and an epic may stand outside the roadmap, for the design
system only.

## Context

ADR 0029 has one milestone per slice of the roadmap, and an epic is a theme of it. A `style`
issue takes the milestone of a feature that needs it, and has no parent. So nothing shows
what is planned for the design system: its issues are spread over the slices, or in none.

The design system is not a slice: it is not a step of the product that ends, it changes as
long as screens are built. A component made for the login also serves the screens of the
later slices.

## Decision

- **One epic, "Design system"**, groups the `style` issues as native sub-issues. It is not a
  theme of the roadmap.
- **One milestone, "Design system"**, carries them. It has no order, no due date and no end:
  it stays open. The epic carries no milestone, like the others.
- **The epic is the native parent only.** The section `Parent` of the issue stays `None`: it
  names a spec issue, and `/deliver` reads the behaviour there. A `style` ticket cut from a
  spec keeps the spec issue as its parent, since an issue has one parent.
- **A `style` issue never carries the milestone of a slice.** What a feature needs from the
  design system is a blocking edge: its ticket is blocked by the `style` issue.
- The slices do not change: they are decided in the roadmap, and their milestones are
  created from it.

## Alternatives

- **The milestone of the slice that needs it** (ADR 0029): the progress of a slice counts
  everything it needs, but the work on the design system is never seen together.
- **The epic without a milestone**: the Roadmap view, grouped by milestone, would leave the
  `style` issues in the group of those that have none.

## Consequences

- The progress of a slice no longer counts the `style` issues it needs: the blocking edges
  show them.
- The progress of the milestone "Design system" is not a progress to an end.
- The issues closed before this ADR keep what they had.
