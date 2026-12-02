# 0027. End-to-end tests written by hand

Status: accepted (2026-12-02)

Supersedes in part ADR 0025: the method of the Test step. The rest of ADR 0025 stands.

## Context

The value of the Test step is its independence: `qa-engineer` tests what the spec and
the approved mock-up say, not what the application does. A test must be able to fail
before the application behaves as expected, as the regression test of a bug does
before its fix, and its labels come from the mock-up, not from the screen.

A tool that writes tests by exploring or recording the running application starts
from the other side: its tests describe what the application does. Adapting such a
tool to the rules of Portflow costs more than the first draft of a test it saves.

The suite of `packages/e2e/` and its run in CI already guard against regressions: the
`e2e` job of `.github/workflows/code.yml` runs every end-to-end test on each pull
request that touches the application.

## Decision

- **`qa-engineer` writes the end-to-end and regression tests by hand**, with
  Playwright, from the acceptance scenarios of the spec, the acceptance criteria of
  the ticket and the approved mock-up, following its own definition and
  `.claude/rules/testing.md`.
- **No tool generates or repairs these tests** from the running application.
- **The tests stay in the suite** of `packages/e2e/` and guard against regressions in
  CI.

## Consequences

- Every assertion comes from the spec or the mock-up, and a test can fail before the
  application exists.
- `qa-engineer` spends more effort on each test than a generator would.
- A tool that only helps diagnose a failing test, without writing it, would need its
  own issue.
