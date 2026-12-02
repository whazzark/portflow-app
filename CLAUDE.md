# Portflow

Bulk discharge management for the operating organization of a port site. Monorepo: a
Rust API (`apps/api`), a React SPA (`apps/web`), Playwright tests (`packages/e2e`).

This file loads in every session: it holds only what every session needs. Each other
rule lives where the agent that needs it reads it: `.claude/rules/` loads by itself
when you touch matching files (code, tests, commands), the agents and skills carry
their own steps, and the documents below are read when the task calls for them.

## Read what your task touches

| Before | Read |
|---|---|
| Writing or reading a spec, naming anything | `CONTEXT.md`, the group of your bounded context. Use its terms exactly. The rules its entries mention are notes: only an approved spec decides behaviour |
| Running or continuing a stage (`/issue`, `/define`, `/design`, `/develop`, `/develop-all`, `/implement`, `/test`, `/review`) | `docs/workflow.md`, and the handover comments of the issue |
| A branch, a commit, a pull request, a spec, a convention check | `docs/conventions.md` |
| Touching `apps/`, `packages/` or a structural choice | `docs/architecture.md` and the ADRs it names. Do not contradict an ADR; propose a new one |

## Rules that always apply

1. **Human gates.** A human merges every pull request. Never merge, approve, push to
   `main`, or bypass a hook. If a gate or a guard blocks you, stop and report: do not
   look for another way to run the command.
2. **No code without an approved spec.** On a `feat/` branch, nothing under `apps/` or
   `packages/e2e/` changes before the parent of the ticket is a published spec issue
   (label `spec`) and, when the ticket links a mock-up, before `design-approved` passes
   on that spec issue: the brief of the mock-up is on `main`.
3. **One source of truth.** Behaviour lives in the spec, decisions in ADRs, names in
   `CONTEXT.md`, user-facing labels in the briefs of the approved mock-ups, the API in
   `packages/contracts/openapi.json`. Do not duplicate them, and never settle a business
   rule yourself: ask the human.
4. **Stay in scope.** Change only what the issue asks. Report anything else you notice
   instead of fixing it.
5. **Say what you did not verify.** Never claim a check passed if you did not run it.
6. **The frame is not yours to change.** The files of the frame, listed in
   `docs/conventions.md`, change only on a `chore/` branch, on request. Never edit them
   to get past a check.
7. **Languages.** Everything written to the repository and to GitHub is in English,
   the labels the user sees and `apps/docs` included (ADR 0018, 0026). Talk to the
   human in French.
8. **Small commits.** Commit each change on its own, as you go; never squash or rewrite
   a branch: the pull request is merged by squash.
9. **Portflow prevails over an imported skill.** A skill copied from another
   repository (its folder has an `ORIGIN.md`) is never edited. When it and a rule of
   Portflow disagree (this file, `.claude/rules/`, `docs/`, an ADR, an agent
   definition), follow the rule of Portflow (ADR 0025).

## Agent skills

The skills imported from `mattpocock/skills` read their configuration here.

- **Issue tracker**: GitHub issues of this repository. See `docs/agents/issue-tracker.md`.
- **Triage labels**: `ready-for-agent` becomes `spec` or the type of the ticket. See
  `docs/agents/triage-labels.md`.
- **Domain docs**: the glossary is `CONTEXT.md`, never `GLOSSARY.md`; the ADRs are in
  `docs/adr/`. See `docs/agents/domain.md`.
