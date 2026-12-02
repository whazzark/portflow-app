# 0037. The commands are named define, develop and develop-all

Status: accepted (2026-12-02)

Supersedes in part ADR 0025 and ADR 0036: the names of their commands. What the commands do
does not change.

## Context

ADR 0025 named the two commands of the delivery `/shape` and `/deliver`, and ADR 0036 added
`/deliver-spec`. The names did not say enough: "shape" does not tell what comes out of the
interview, and a command called "deliver" ends with a pull request the human still has to
merge.

## Decision

| Before | Now | What it does |
|---|---|---|
| `/shape` | `/define` | From an idea to a spec, its mock-up and its tickets, with the human |
| `/deliver` | `/develop` | From a ticket to its pull request, without the human |
| `/deliver-spec` | `/develop-all` | Every open ticket of a spec, as one stack of pull requests, without the human |

- The old names are removed, with no alias.
- The ADRs before this one keep the old names: read them with this table.
- A handover posted before the change starts with `## Handover: shape`. It counts as
  `## Handover: define`.
- The other commands keep their names. "Delivery" stays the word for the whole chain, and the
  plan of a run stays the delivery plan.

## Consequences

- `/define` says what is decided, `/develop` what is built, and `/develop-all` that it is the
  same work for every ticket.
- `/develop` contains `/implement`, whose name is close: `/implement` is its step that writes the
  code, before `/test` and `/review`.
- A session started before the change still uses the old names, from its own checkout.
