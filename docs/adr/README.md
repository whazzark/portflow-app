# Architecture decision records

One file per structural decision: `NNNN-short-title.md`, with Status, Context,
Decision and Consequences. An accepted ADR is not edited to change the decision; a
new ADR supersedes it. A short note under the status line says what a later ADR
superseded or completed; the text below it stays as it was decided.

An ADR is accepted when the human merges the pull request that adds it; not merging
it is the refusal. So the author of that pull request, agent or human, writes the
status line `Status: accepted (YYYY-MM-DD)` in it, with the date it is written. No one
changes that line afterwards: a later ADR that supersedes or completes it adds the
note under it. There is no "proposed" status: an ADR under discussion lives only on
its branch. `conventions.py adrs` refuses any other status line in `docs/adr/`.

Agents must not contradict an accepted ADR. When a change needs a different
decision, they draft a new ADR and stop for the human.

| ADR | Decision |
|---|---|
| 0001 | Modular monolith in a monorepo |
| 0002 | Rust back end with hexagonal architecture and DDD |
| 0003 | OpenAPI contract generated from the API |
| 0004 | React single-page application |
| 0005 | PostgreSQL for jobs and sessions; no Redis, no Kafka |
| 0006 | Session cookie authentication |
| 0007 | Server-sent events for real-time updates |
| 0008 | Agent-driven delivery with human gates |
| 0009 | Spec format and numbering |
| 0010 | Delivery stages and project board |
| 0011 | Protected frame and sources of truth |
| 0012 | Design system and atomic design |
| 0013 | A packages folder for the end-to-end tests and the user documentation |
| 0014 | The user documentation in packages/user-docs |
| 0015 | Problem details for errors, and every response documented |
| 0016 | The contract in packages/contracts |
| 0017 | openapi-fetch with query key factories |
| 0018 | English for the interface and the user documentation |
| 0019 | The design system as a package, shown in Storybook and synced with Claude Design |
| 0020 | Zod at the edge of the web app |
| 0021 | Forms with TanStack Form and Zod, outcomes in toasts |
| 0022 | One density and two themes |
| 0023 | Data tables with TanStack Table |
| 0024 | The values of a form's controls |
| 0025 | Delivery with imported skills, tickets and two commands |
| 0026 | The user documentation as a Starlight site in apps/docs, behind the login |
| 0027 | End-to-end tests written by hand |
| 0028 | A roadmap written by hand; /discover removed |
| 0029 | The roadmap as milestones on the project board |
| 0030 | The columns of the project board for /shape and /deliver |
| 0031 | The skills move the cards of the project board |
| 0032 | The mock-up chosen among versions |
| 0033 | The versions of a mock-up compared at one width |
| 0034 | The mock-up as a brief and a link, one canvas per domain |
| 0035 | An epic and a milestone for the design system |
| 0036 | A spec delivered as one stack of pull requests |
| 0037 | The commands are named define, develop and develop-all |
| 0038 | The API serves the user documentation and checks the session |

Domain decisions taken in the previous repository (immutable report snapshots,
activity log scope, rotation corrections, capacity compliance, and others) are not
copied here. Re-decide each one in the spec or ADR of the feature that needs it.
`CONTEXT.md` still mentions many of them inside its definitions: there they are notes
that a spec may confirm, change or drop, not decisions.
