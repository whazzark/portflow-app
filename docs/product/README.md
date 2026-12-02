# Product

This folder holds the roadmap of Portflow (ADR 0028): what to build and in which
order. The maintainer writes it by hand, in a free format. `product-owner` and
`/define` read it during the interview of a feature. The roadmap is `roadmap.md`.

The roadmap is approved when the human merges the `docs/` pull request that adds or
changes it: that merge is the product gate. The milestones, the epics and the feature
issues are created only after it.

Each slice of the roadmap, a usable step of the product, is a milestone in GitHub
(ADR 0029, `docs/conventions.md`). Only the milestone being built is broken down into
features; later milestones keep their title and their epics until they are next.

In GitHub, an epic (label `epic`) groups the features of a theme of the roadmap as
native sub-issues (`gh issue create --parent <epic>`). A feature issue, written by the
maintainer, is what `/define` takes: label `feat`, one user action, title
`<Area>: <what the user does>`, a short body.
