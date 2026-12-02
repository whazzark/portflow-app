# Product

Product decisions live here and change only through a pull request merged by the
human (the product gate). They are written by `/discover`.

| File | Content | Created by |
|---|---|---|
| `vision.md` | Who the product is for, the problem, success, principles, non-goals | `/discover vision` |
| `story-map.md` | User activities in order, and the user actions under each | `/discover map` |

`/discover release` adds the slices to the story map: usable steps of the product, in
order, with the MVP line after the last slice of the MVP.

These files do not exist yet: the first run of `/discover` creates them.

In GitHub (ADR 0028): an epic per activity, a milestone per slice, a feature per
action. Only the milestone being built is broken down into features. Later milestones
keep their title and their epics until they are next.
