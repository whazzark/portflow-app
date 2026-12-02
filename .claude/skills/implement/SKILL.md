---
name: implement
description: Implement a ticket on its branch, test first, with fullstack-developer, then review it on two axes with code-review, in a new session, and send the findings back until none is left; designer for a style ticket. Also fixes what /test or /review sends back. Does not open the pull request. Use when the user runs /implement with a ticket number, or when /deliver runs it.
argument-hint: <ticket-number>
disable-model-invocation: true
---

# /implement <ticket>

The deliverables are, on the branch of the ticket: the code, its unit and integration
tests committed before it, and `packages/contracts/openapi.json` up to date. End-to-end
tests belong to `/test`, the documentation and the pull request to `/review`.

| Label | Implemented by | Reviewed by |
|---|---|---|
| `feat`, `fix`, `chore` | `fullstack-developer` | `code-review`, in a new session |
| `style` | `designer` (job 1) | The checks of step 4 |
| `docs` | Not on the route: stop, the ticket goes to `/review` | |

## 1. Preconditions

- Run the checks of "The ticket", "The base" and "The branch" in
  `.claude/skills/deliver/SKILL.md`. `<base>` below is the one it gives: `origin/main`, or the
  branch under this one in a stack.
- For a `fix` ticket: the branch exists and carries the failing regression test, named
  in the last `## Handover: test` (`Result: regression test failing`). Otherwise stop:
  `/test <ticket>` comes first.
- A `chore` that changes the frame (`docs/conventions.md`, "What a branch may change"):
  stop, it is done with the human.
- Move the card to `dev`, as "The card" in `.claude/skills/deliver/SKILL.md` says.

### When the branch already has work

Read what asks for more work, from the owner's handovers after the last
`## Handover: implement`, or from what `/deliver` passes you:

- `## Handover: test` with `Result: gaps`: each gap, its failing test, and how to
  reproduce it;
- `## Handover: review` with `Result: blockers`: the blockers of `security-reviewer`;
- from `/deliver-spec`, the changes the owner asked for on the pull request, with their links.

A gap or a blocker is fixed in the application. The test that found it is not
modified.

## 2. Implement

Launch the agent of the label with:

- the ticket number, its parent spec issue when there is one, and the branch;
- when its Mock-up section is not `None`, the path of the brief and the folder of the screens;
- on a later run, the gaps or blockers to fix, in your own words, with the failing
  tests;
- for a `fix` ticket, the failing regression test;
- for a `style` ticket, the job (job 1).

It reads the ticket itself and commits on the branch, each failing test before the
code it covers. When it reports a question only the human can settle, hand over with
`Result: blocked` (step 5) and stop.

## 3. Code review

Not for a `style` ticket. `code-review` runs in a new session, so that the review
starts from the diff, the ticket and the standards, and never from what this session
knows of the work: the reports of the developer, its decisions, the earlier rounds.

Commit the work first: the new session reads the same checkout. Write the brief to a file outside the repository:

- run the `code-review` skill, with the fixed point `<base>`;
- the spec: the ticket, and its parent spec issue when there is one
  (`gh issue view <n> --json title,body`);
- the standards: `CLAUDE.md`, `docs/conventions.md` (Commits), `docs/architecture.md`
  and the ADRs it names, and the rules of `.claude/rules/` for the areas the diff
  touches, on top of what its own search finds;
- read only: change no file, commit nothing, post nothing;
- report the two axes as the skill says, each finding with its file and line and one
  of the kinds of the table below.

Give it nothing else: no report of the developer, no finding of an earlier round.
Then start the session from the root of the repository, the brief on its standard
input, read only:

```bash
claude -p --no-session-persistence --permission-mode default \
  --allowedTools "Read,Grep,Glob,Skill,Agent,Bash(git diff:*),Bash(git log:*),Bash(git rev-parse:*),Bash(git show:*),Bash(gh issue view:*)" \
  --disallowedTools "Edit,Write,NotebookEdit" \
  < <brief> > <report>
```

It takes several minutes: run it in the background and wait for it to end. If it
fails or returns no report, hand over with `Result: blocked` and stop: do not review
in this session instead.

Sort its findings:

| Finding | What happens |
|---|---|
| Spec: missing, partial or wrong | A fault |
| Spec: behaviour the ticket did not ask for | A fault: removed, unless the ticket asks for it |
| Standards: breach of a documented standard | A fault |
| Standards: a smell of its baseline | A judgement call: the developer fixes it within the ticket or says why not |

Send the faults and the judgement calls back to `fullstack-developer`, then run
`code-review` again, in a new session each round. At most three rounds; a fault left after the third: hand over
with `Result: blocked` and stop. A finding you think is wrong is kept for the pull
request, with the reason, and never silently dropped. A finding that asks for a
business rule or an ADR blocks.

## 4. Check

Run these yourself; do not rely on the reports of the agents:

- the full checks of each area the branch touches (build, lint, format, unit and
  integration tests), as `.claude/rules/workspace.md` and the rule of the area say;
- for a `fix` ticket, the regression test: it passes now;
- for a `style` ticket, the checks of `.claude/rules/design-system.md`, the build of
  `build:claude-design`, the end-to-end test of the design system when a template
  changed, and `pnpm build --filter @portflow/web` and `pnpm lint --filter
  @portflow/web`: the app still builds against the package;
- `python3 scripts/conventions.py commits <base>..HEAD`;
- `python3 scripts/conventions.py paths --base <base>`: the branch changed only what it may;
- `git log --oneline <base>..HEAD`: every `feat(...)` or `fix(...)` commit comes
  after the `test(...)` commit that covers it;
- no commit of `fullstack-developer` touches `packages/e2e/`
  (`git log --oneline <base>..HEAD -- packages/e2e/`).

If a check fails, send the agent back with the output; it counts as a round of step 3.
A test is never weakened without a reason written in the handover, for the pull
request.

## 5. Hand over

Push the branch. Do not open the pull request. Post one comment on the ticket with
`gh issue comment`. Its first line is `## Handover: implement`, its second
`Result: done`, `Result: blocked` or `Result: blockers` (a fault left that the
developer could not fix). Then:

- the acceptance criteria of the ticket, each with the test that covers it;
- the seams the developer chose, and its decisions, one line each;
- the findings of `code-review`, round by round: fixed, or kept with the reason; the
  judgement calls left for the human;
- the gaps or blockers fixed, on a later run;
- each test weakened, with its reason;
- the commands run and their real result, and what was not run;
- for back-end work, the "Rust notes" of the developer;
- for a `style` ticket, the values left for the human to settle and each public name
  renamed;
- with `Result: blocked`, the question for the human;
- anything out of scope that was noticed.

Run alone, report the same to the human; the next step of the route is in
`.claude/skills/deliver/SKILL.md`.
