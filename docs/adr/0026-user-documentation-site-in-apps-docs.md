# 0026. The user documentation as a Starlight site in apps/docs, behind the login

Status: accepted (2026-12-02)

Supersedes ADR 0014: the user documentation is the site `apps/docs`, not the folder
`packages/user-docs/`. Changes one detail of ADR 0013: the user documentation is
deployed, so it lives under `apps/`. Settles the point ADR 0025 left open on where the
user documentation lives and how it is published. ADR 0018 stands: the site is in
English.

Superseded in part by ADR 0028: a how-to guide goes in the folder of the theme of its
epic, not of an activity of the story map. Completed by ADR 0038: the API serves `/docs`
and checks the session, without waiting for the hosting. The text below is kept as it was
decided.

## Context

ADR 0014 put the user documentation in `packages/user-docs/` as plain Markdown, to
become a site later. No page has been written yet. A user reads the documentation
while using Portflow, on an office screen or a field screen, and looks for one thing:
how to do an action, or what a word means. Plain Markdown in the repository gives
them neither navigation nor search, and nothing checks that a link between two pages
still leads somewhere.

The domain vocabulary is decided in `CONTEXT.md`. A glossary page written by hand
would be a second copy of it that drifts.

The documentation describes how an operating organization works its site: what a
discharge, a rotation or a report snapshot is, and who may do what. It is written for
the users of Portflow, not for the public.

## Decision

- **The user documentation is the workspace `apps/docs`** (`@portflow/docs`), a static
  site built with Starlight (https://starlight.astro.build) on Astro. Its pages are
  Markdown under `apps/docs/src/content/docs/`.
- **The pages follow Diátaxis** (https://diataxis.fr): `tutorials/`, `how-to/`,
  `reference/` and `explanation/`. One how-to guide per user action, in the folder of
  its activity of the story map: `how-to/<activity>/<action>.md`.
- **The glossary is generated from the vocabulary file** at each build, into
  `reference/glossary.md`, which is not committed. No page copies a definition of the
  vocabulary file. The generator names that file in one place, so that renaming it
  changes one line.
- **A broken internal link fails the build** (`starlight-links-validator`), and CI
  builds the site on every pull request that touches it.
- **The site is behind the login.** It is served under `/docs`, on the same origin as
  the web app and the API, only to a user with a valid session (ADR 0006). It is not
  public and not indexed.
- **The branches that may change it** are the ones of ADR 0014: the branch of a ticket
  through its documentation step, `chore/`, and `docs/` for a correction outside a
  feature. The paths check allows `apps/docs/` on a `docs/` branch.
- **`technical-writer` writes there**, with Diátaxis as its method. The skill that
  carries that method is imported with the rewrite of the agent (issue #172).

## Consequences

- `CLAUDE.md`, `docs/workflow.md`, `docs/conventions.md`, `docs/architecture.md`,
  `README.md`, the `/doc` skill and the `technical-writer` agent name `apps/docs`.
- `apps/docs` is a workspace with its own toolchain (Astro), built by Turborepo like
  the others. Its CI job runs when `apps/docs/` or the vocabulary file changes; the
  end-to-end job no longer runs for a change of the documentation alone.
- A change of the vocabulary file changes the glossary of the next build, with no pull
  request on the documentation. The rules the entries mention are notes (ADR 0011):
  the glossary shows them as the vocabulary file states them.
- The check of the session for `/docs` is not built yet: it comes with the hosting and
  the deployment of the application, which no ADR decides yet. Until then the site is
  built in CI and not deployed anywhere.
- `fr-coverage` reads `apps/` for tests: a page of the documentation is Markdown, not
  a test file, so it never counts as one.

## Not decided here

- Where the application is hosted, and whether the API or a reverse proxy checks the
  session before it serves `/docs`.
- Whether a page is shown according to the role of the user: every user with a
  session sees the whole site.
