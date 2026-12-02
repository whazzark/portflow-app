"""Which files each type of branch may change.

A gate is only worth something if what it approved cannot be changed afterwards by
another kind of pull request: a code pull request does not edit the approved mock-up,
a design pull request does not carry code, and the frame itself (guards, checks, the
conventions workflow) changes only on a chore branch.

A branch is judged on what it changes over its base: main, or the branch under it in a
stack (ADR 0036). The base of a pull request is chosen by its author, so the files a gate
protects are compared with main as well, whatever the base.
"""
from .branches import parse_branch
from .common import Failure, git, pad_issue


FRAME = (
    ".claude/hooks/",
    ".claude/settings.json",
    ".claude/settings.local.json",
    ".githooks/",
    "scripts/",
    ".github/workflows/conventions.yml",
    ".github/CODEOWNERS",
    ".github/pull_request_template.md",
)
DESIGN = "design/"
MAIN = "origin/main"
USER_DOCS = "apps/docs/"
# A style branch changes the design system, its end-to-end test, the lockfile when an
# atom pins a dependency, and the rule that documents the design system, so that a token
# and its documentation move in the same pull request. No other rule, and no ADR.
STYLE_PATHS = ("packages/design-system/", "packages/e2e/tests/design-system.spec.ts")
STYLE_FILES = ("pnpm-lock.yaml", ".claude/rules/design-system.md")


def changed_files(base):
    """Files changed on the current branch since it left the base branch."""
    return [f for f in git("diff", "--name-only", f"{base}...HEAD").splitlines() if f]


def problem_for(btype, issue, path):
    if btype == "chore":
        return None
    if path.startswith(FRAME):
        return "the frame (guards, checks, conventions workflow, templates) changes only on a chore/ branch"
    own_design = f"{DESIGN}{pad_issue(issue)}-"
    if btype == "design":
        if not (path.startswith(own_design) and path.count("/") == 2 and path.endswith("/brief.md")):
            return f"a design/ branch changes only the brief of its issue ({own_design}<slug>/brief.md)"
    elif path.startswith(DESIGN):
        return f"a {btype}/ branch does not change {DESIGN}: a mock-up changes through a design pull request"
    elif btype == "docs":
        if not (path.startswith(("docs/", USER_DOCS)) or path in ("README.md", "CONTEXT.md")):
            return f"a docs/ branch changes only docs/, {USER_DOCS}, README.md and CONTEXT.md"
    elif btype == "style":
        if not (path.startswith(STYLE_PATHS) or path in STYLE_FILES):
            return (
                "a style/ branch changes only packages/design-system/, "
                "packages/e2e/tests/design-system.spec.ts, pnpm-lock.yaml "
                "and .claude/rules/design-system.md"
            )
    return None


def check_paths(branch, files, inherited=()):
    """Check the files of the branch, and the protected ones among those it inherits."""
    btype, issue, _ = parse_branch(branch)
    protected = [f for f in inherited if f.startswith((*FRAME, DESIGN)) and f not in files]
    problems = []
    for path in [*files, *protected]:
        reason = problem_for(btype, issue, path)
        if reason:
            problems.append(f"{path}: {reason}")
    if problems:
        raise Failure(problems)
    return len(files)


def check_branch(branch, base, main=MAIN):
    """Check what the current commit changes over its base, as the given branch."""
    inherited = [] if base == main else changed_files(main)
    return check_paths(branch, changed_files(base), inherited)
