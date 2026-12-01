# 0025. Releases, tags and changelog

Status: accepted (2026-12-01)

Completes ADR 0008 (human gates) and ADR 0010 (delivery stages and board). Supersedes
nothing.

## Context

Delivery is a kanban flow: features are merged one by one, with no planned release.
The human still wants to cut small releases during development, each with a version,
a tag, a changelog and release notes that link to the changes since the previous one.

`main` is protected: nothing is pushed to it except by a pull request merged by the
human. A pull request opened, or a commit pushed, by a workflow with its own token
does not start the other workflows, so the convention checks would never judge it.
Tools that open a release pull request themselves (release-please and the like) also
use a branch name and a body the convention checks refuse.

## Decision

- **A release is a commit, merged like any other.** On a `chore/` branch,
  `python3 scripts/release.py prepare` writes the release commit
  `chore(release): <version>`: the section of the version at the top of
  `CHANGELOG.md`, and the version in every `package.json`, every crate's `Cargo.toml`
  and `Cargo.lock`. The pull request is judged by the usual checks, and the human
  merges it.
- **The changelog is written from the commits, never by hand.** A section lists the
  `feat` and `fix` commits merged on `main` since the previous tag, grouped by type,
  each with its scope and the link to its pull request, and ends with the link that
  compares the two tags. The other types are left out. CI (`release.py check`)
  refuses a changed `CHANGELOG.md` whose top section is not what the commits give,
  and any manifest whose version is not the one at the top of the changelog.
- **The version follows the commits.** A `feat` raises the minor number, a `fix` alone
  the patch number; `--version` overrides it. The first release keeps the version
  the manifests already carry. Major versions are the human's decision.
- **The human publishes the release.** Once the release commit is merged, the human
  publishes the release `v<version>` in GitHub on it. That is the release gate.
- **The notes are a copy of the changelog.** The workflow `release.yml`, started by a
  published release, replaces its notes with the section of its version. It writes
  nothing to the repository. It is part of the frame.

## Consequences

- Each release costs a chore issue and a pull request. A `release/` branch type would
  avoid the issue; it is not added until the cost shows.
- A release commit prepared before another pull request is merged goes stale: CI
  refuses it until `prepare` runs again on the new `main`.
- The application can show the version it serves, read from its manifest.
- Releasing and deploying are separate: a release does not deploy, and deployment
  stays a human action (ADR 0008).
- No guard stops an agent from publishing a release; the rule that only the human
  does is not checked.
