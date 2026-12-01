# Product

Product decisions live here and change only through a pull request merged by the
human (the product gate). They are written by `/discover`.

| File | Content | Created by |
|---|---|---|
| `vision.md` | Who the product is for, the problem, success, principles, non-goals | `/discover vision` |
| `story-map.md` | User activities in order, the user actions under each, and the line of the release being built in each activity | `/discover map`, `/discover release` |

The first run of `/discover` created them (issue #157). The release being built is the
MVP.

In GitHub: a milestone per release, an epic per activity that has an action above the
line, a feature per action above the line. Actions below the line stay in the story
map until a later release draws its own line.
