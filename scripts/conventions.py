#!/usr/bin/env python3
"""Repository convention checks: command line. Standard library only.

The rules written in docs/conventions.md are enforced by the modules of
scripts/checks/, and this script is run by the git hooks, by the Claude Code skills
and by CI. The rules it does not check are marked "(not checked)" on that page.

Usage:
  conventions.py branch [NAME]
  conventions.py commit-msg FILE
  conventions.py commits RANGE
  conventions.py pr --branch NAME --title TITLE --body-file FILE [--template FILE]
  conventions.py adrs [--root DIR]
  conventions.py design-approved --issue N [--ref REF]
  conventions.py paths [--branch NAME] [--base REF]
  conventions.py setup [--fix]
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from checks.adrs import check_adrs
from checks.branches import PROTECTED_BRANCHES, parse_branch
from checks.commits import check_commit_msg, check_commits
from checks.common import Failure, git
from checks.gates import check_design_approved
from checks.paths import MAIN, check_branch
from checks.pull_requests import check_pr
from checks.setup import HOOKS_PATH, check_setup, fix_setup


PR_TEMPLATE = ".github/pull_request_template.md"


def build_parser():
    parser = argparse.ArgumentParser(description="Repository convention checks")
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("branch", help="check a branch name")
    p.add_argument("name", nargs="?")

    p = sub.add_parser("commit-msg", help="check a commit message file")
    p.add_argument("file")

    p = sub.add_parser("commits", help="check commit headers in a revision range")
    p.add_argument("range")

    p = sub.add_parser("pr", help="check a pull request title and body")
    p.add_argument("--branch", required=True)
    p.add_argument("--title", required=True)
    p.add_argument("--body-file", required=True)
    p.add_argument("--template", default=PR_TEMPLATE,
                   help="pull request template whose checklist must be kept (skipped when missing)")

    p = sub.add_parser("adrs", help="check that every ADR in docs/adr/ is accepted")
    p.add_argument("--root", default=".")

    p = sub.add_parser("design-approved", help="check that the approved brief of a spec issue is on a git ref")
    p.add_argument("--issue", type=int, required=True, help="the number of the spec issue")
    p.add_argument("--ref", default="origin/main")

    p = sub.add_parser("paths", help="check that the branch changes only what its type allows")
    p.add_argument("--branch")
    p.add_argument("--base", default=MAIN,
                   help="what the branch started from: the branch under it in a stack")

    p = sub.add_parser("setup", help="check that the git hooks of the repository are active")
    p.add_argument("--fix", action="store_true",
                   help=f"set core.hooksPath to {HOOKS_PATH} at the scope git reads, worktree included")
    return parser


def main(argv=None):
    args = build_parser().parse_args(argv)
    try:
        if args.command == "branch":
            name = args.name or git("rev-parse", "--abbrev-ref", "HEAD").strip()
            if name in PROTECTED_BRANCHES:
                print(f"ok: '{name}' is the protected branch")
            else:
                parse_branch(name)
                print(f"ok: branch '{name}'")
        elif args.command == "commit-msg":
            check_commit_msg(args.file)
        elif args.command == "commits":
            check_commits(args.range)
            print("ok: commit headers")
        elif args.command == "pr":
            body = Path(args.body_file).read_text(encoding="utf-8")
            template = Path(args.template)
            check_pr(args.branch, args.title, body,
                     template.read_text(encoding="utf-8") if template.is_file() else None)
            print("ok: pull request title and body")
        elif args.command == "adrs":
            check_adrs(args.root)
            print("ok: ADRs")
        elif args.command == "design-approved":
            print(f"ok: design gate passed ({check_design_approved(args.issue, args.ref)})")
        elif args.command == "paths":
            branch = args.branch or git("rev-parse", "--abbrev-ref", "HEAD").strip()
            count = check_branch(branch, args.base)
            print(f"ok: {count} changed file(s) allowed on '{branch}'")
        elif args.command == "setup":
            if args.fix:
                scope = fix_setup()
                if scope:
                    print(f"fixed: core.hooksPath set to {HOOKS_PATH} at the {scope} scope")
            print(f"ok: git hooks active ({check_setup()})")
    except Failure as failure:
        for problem in failure.problems:
            print(f"error: {problem}", file=sys.stderr)
        return 1
    except OSError as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
