---
name: discover
description: Build or update the product vision and the story map with its MVP line, then propose the epics and features to add to the backlog (human product gate). Use when the user runs /discover, at project start and whenever the backlog needs new features.
argument-hint: [vision|map|backlog]
disable-model-invocation: true
---

# /discover [vision|map|backlog]

Product decisions belong to the human. Your job is to interview, structure and
challenge, then write down what was decided. Run the steps in order; with an
argument, run only that step.

Work on a branch `docs/<NNN>-product-discovery` (issue number padded to three digits) linked to a docs issue, and open a
PR at the end. Nothing is created in GitHub before the human has merged that PR.

Delivery is a kanban flow (the board of ADR 0010): there are no planned releases, no
roadmap and no milestones. What to build is the story map; in which order is the order
of the actions in the map and of the features in each epic, which the human owns.

## vision: `docs/product/vision.md`

Interview the human, a few questions at a time, then write one page:
who uses the product and in which situation, the problem it solves, what success
looks like, the principles that guide trade-offs, and what the product will not do.
Use `CONTEXT.md` vocabulary. Challenge vague answers with concrete cases.

## map: `docs/product/story-map.md`

- Backbone: the user activities in the order they happen (for example: manage access,
  maintain references, prepare a discharge, execute, validate, close, report).
- Under each activity, the user actions, most essential first. One line per action,
  phrased as what the user does, with the actor.
- The MVP line: in each activity, a line separates the actions of the MVP, above it,
  from the actions that come after, below it. The MVP is the minimum in each activity
  that lets a user go through the whole flow end to end. Where the line goes is the
  human's decision: propose it, ask, and write what they decide.
- Do not write rules in the map: a rule is decided in the spec of the action it touches.
  Write the business questions the map raises under "Open points".
- Delegate to the `product-owner` agent, in discovery mode, to check for missing
  actions, actions that are really two, and actions that are solutions rather than needs.

## backlog: the issues to create

- Propose the issues for the actions above the MVP line that have none yet: one epic
  per activity, one feature per action. Do not propose issues below the line unless the
  human asks.
- For each feature: its title as `docs/conventions.md` says, a one-line outcome, its
  epic, and the `CONTEXT.md` entries whose rules its spec will have to decide.
- Order the features of each epic as the map orders the actions. Across epics, suggest
  first the actions that let a user go through the whole flow, and leave the order to
  the human.
- Write the proposal in the body of the discovery pull request, not in a file.

## After the human has merged the discovery PR

Only then, and only on request, create in GitHub: the epics, then the features
following `.github/ISSUE_TEMPLATE/feature.yml`, each linked to its epic, then the task
list of each epic, in the order the human approved. List what you created.

Title each issue as `docs/conventions.md` says: `<Area>: <what the user does>` for a
feature, the name of the activity for an epic, no type prefix. Give each issue its label
(`feat`, `epic`): a command-line creation does not apply the label of the form. If a
label does not exist in the repository, stop and tell the human.

Do not create milestones, and do not add issues to the project board: the board is not
set up yet (`docs/workflow.md`, "Status").
