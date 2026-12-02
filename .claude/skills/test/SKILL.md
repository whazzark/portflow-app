---
name: test
description: Have qa-engineer write and run the end-to-end tests of a feat ticket, from its spec and the approved mock-up, independently of the implementation; for a fix ticket, write the failing regression test first. Sends a gap back to development. Use when the user runs /test with a ticket number, or when /deliver runs it.
argument-hint: <ticket-number>
disable-model-invocation: true
---

# /test <ticket>

The deliverables are, on the branch of the ticket, the end-to-end or regression tests
under `packages/e2e/`, and the table of their results in the handover.

The value of this step is independence: the tests come from the spec and the mock-up,
not from the code. `qa-engineer` runs in its own context and never sees the work of
`fullstack-developer`.

| Label | What `/test` does |
|---|---|
| `feat` | After `/implement`: the end-to-end tests of the acceptance criteria |
| `fix` | Before `/implement`: the regression test, which must fail. After the fix, alone: it and the whole suite |
| `chore`, `style`, `docs` | Not on the route: stop |

## 1. Preconditions

- Run the checks of "The ticket" and "The base" in `.claude/skills/deliver/SKILL.md`.
- `feat`: the branch must exist, with a last `## Handover: implement` whose result is
  `done`. Otherwise stop: `/implement <ticket>` comes first. Switch to it and merge
  its base as "The branch" says.
- `fix`: when no branch exists, create it as "The branch" says, move the card as the
  next line says, and go to "Bugs".
- Move the card to `test`, as "The card" in `.claude/skills/deliver/SKILL.md` says.
- Build and start the application as `.claude/rules/testing.md` describes. If it does
  not start, stop: that is a fault of development, sent back as a gap.

## 2. Write and run the tests

Launch `qa-engineer` with the ticket number, its parent spec issue, the brief of the
mock-up and the folder of the screens its Mock-up section names, and
`packages/contracts/openapi.json`. Do not
give it the handovers of `/implement`, the commits of the branch, or anything you know
about the implementation.

- **First run**: it derives its cases from the acceptance criteria of the ticket and
  the acceptance scenarios they come from, writes the tests under `packages/e2e/`, and
  commits them (`test(<context>): ...`).
- **Later run** (tests of the ticket already exist): it runs them as they are. It adds
  a test only for a criterion that has none, or to reproduce a new gap. It does not
  rewrite a test that failed.

It then runs the whole `packages/e2e/` suite and returns its table: criterion, test,
result.

## 3. Sort the results

Run the suite yourself once more and compare with the table. Then, for each line that
does not pass:

- **The application differs from the ticket or the spec**: a gap. The test stays as
  it is.
- **A test of another feature fails**: a regression, handled as a gap.
- **The ticket or the spec is ambiguous, untestable or contradicts itself**: a
  question for the human. Hand over with `Result: blocked`.
- **The test is wrong** (it asserts something the spec does not say): `qa-engineer`
  fixes its test, and the change is written in the handover. Never adjust a test to
  match the application.
- **Not testable end to end** (hardware, a third party, production data): the line
  says `not testable: <reason>` and names the test of the developer under `apps/` that
  covers the criterion. A criterion no test covers at any level is a gap.

## 4. Hand over

Push the tests. Post one comment on the ticket with `gh issue comment`. Its first line
is `## Handover: test`, its second `Result: pass`, `Result: gaps` or
`Result: blocked`. Then:

- the result table: criterion, test, result;
- for each gap: the criterion, the failing test, what was expected, what happened,
  and how to reproduce it;
- the tests `qa-engineer` corrected, with the reason;
- what was not tested, and why;
- the commands run and their real result;
- with `Result: blocked`, the question for the human.

With gaps, the ticket goes back to `/implement`. Run alone, report the same to the
human; the next step of the route is in `.claude/skills/deliver/SKILL.md`.

## Bugs

**Before the fix**, when the branch has no regression test yet: launch `qa-engineer`
with the ticket and, when there is one, the spec the bug contradicts. It writes the
end-to-end test that reproduces the bug and commits it. Run it: it must fail, for the
reason the ticket describes. If it passes, the bug is not reproduced: hand over with
`Result: blocked`. Otherwise push, and hand over with
`Result: regression test failing`, the test, and how it fails.

**After the fix**, run alone: run the regression test and the whole `packages/e2e/`
suite, sort the results as in step 3, and hand over as in step 4.
