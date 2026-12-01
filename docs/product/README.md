# Product

Product decisions live here and change only through a pull request merged by the
human (the product gate). They are written by `/discover`.

| File | Content | Created by |
|---|---|---|
| `vision.md` | Who the product is for, the problem, success, principles, non-goals | `/discover vision` |
| `story-map.md` | User activities in order, the user actions under each, and the MVP line | `/discover map` |

These files do not exist yet: the first run of `/discover` creates them.

There is no roadmap and there are no planned releases: delivery is a kanban flow
(ADR 0010). What to build is the story map; the actions above its MVP line make the
MVP. In which order is the order of the actions in the map and of the features in each
epic, which the human owns.

In GitHub: an epic per activity, a feature per action. Only actions above the MVP line
are turned into issues, by `/discover backlog`, once the discovery pull request is
merged.
