# Domain docs

How the imported skills (`grill-with-docs`, `domain-modeling`, `to-spec`, `to-tickets`,
`tdd`, `codebase-design`, `code-review`, `pr`) read and write the domain documentation
of Portflow. Where this page and an imported skill disagree, this page prevails.

## The glossary is `CONTEXT.md`

Portflow has one glossary, `CONTEXT.md` at the root of the repository, with one group
of terms per bounded context (`docs/architecture.md`). It is what the skills call
`GLOSSARY.md`, and this repository is a single glossary with several groups, not the
multi-context layout of the skills.

- Wherever a skill says `GLOSSARY.md`, read and write `CONTEXT.md`.
- Never create `GLOSSARY.md` or `GLOSSARY-MAP.md`, at the root or in a folder.
- A new term goes in the group of its bounded context, in the format `CONTEXT.md`
  describes in its Language section: the term in bold, its definition, an `_Avoid_`
  line. Its rule there is a note, never a decision: only an approved spec decides
  behaviour.

## The ADRs are in `docs/adr/`

The format and the rules of an ADR are in `docs/adr/README.md`, not in the
`ADR-FORMAT.md` of `domain-modeling`:

- Each ADR has the sections Status, Context, Decision and Consequences, and the status
  line `Status: accepted (YYYY-MM-DD)` (`python3 scripts/conventions.py adrs`).
- An accepted ADR is never deleted nor edited to change its decision: a new ADR
  supersedes it, and a note under the status line of the old one says so.
- A change that contradicts an accepted ADR stops for the human, with a new ADR drafted.
- A new ADR is added to the table of `docs/adr/README.md`.

## Before exploring, read these

- `CONTEXT.md`, the group of the bounded context you work in.
- `docs/adr/README.md`, then the ADRs that touch the area you work in.
- `docs/architecture.md` before touching `apps/` or `packages/`.
