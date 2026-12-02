#!/usr/bin/env python3
"""Move the card of an issue on the project board (ADR 0031). Standard library only.

A skill of Portflow runs it as the first action of the step it starts. It adds the
issue to the board when it is missing and sets its Status to the column of the step.
It finds the project, the field and the option by their names, so it holds no
identifier of the board. It writes the board and never reads a column to decide.

A failure exits with 1 and prints the move to make by hand: the skill goes on and
says so in its handover comment.

Usage:
  board.py ISSUE COLUMN
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys

from checks.common import Failure


PROJECT_OWNER = "whazzark"
PROJECT_NUMBER = 6
PROJECT_URL = f"https://github.com/users/{PROJECT_OWNER}/projects/{PROJECT_NUMBER}"
FIELD = "Status"
# The columns of ADR 0030, in their order on the board.
COLUMNS = ("new", "spec", "design", "ready", "dev", "test", "review", "done")


def gh(*args):
    proc = subprocess.run(["gh", *args], capture_output=True, text=True)
    if proc.returncode != 0:
        raise Failure([f"gh {' '.join(args[:2])} failed: {proc.stderr.strip()}"])

    return proc.stdout


def project_args():
    return (str(PROJECT_NUMBER), "--owner", PROJECT_OWNER)


def find_option(fields, column):
    field = next((field for field in fields if field.get("name") == FIELD), None)
    if field is None:
        raise Failure([f"the board has no field {FIELD}: {PROJECT_URL}"])

    option = next((option for option in field.get("options", []) if option["name"] == column), None)
    if option is None:
        raise Failure([f"the field {FIELD} of the board has no option {column}: {PROJECT_URL}"])

    return field["id"], option["id"]


def move(issue, column, run=gh):
    """Add the issue to the board when it is missing and set its Status to the column."""
    if column not in COLUMNS:
        raise Failure([f"'{column}' is not a column of the board: {', '.join(COLUMNS)}"])

    project = json.loads(run("project", "view", *project_args(), "--format", "json"))
    fields = json.loads(run("project", "field-list", *project_args(), "--format", "json"))["fields"]
    field_id, option_id = find_option(fields, column)
    url = run("issue", "view", str(issue), "--json", "url", "--jq", ".url").strip()
    # item-add returns the item of the issue, whether it was on the board or not.
    item = json.loads(run("project", "item-add", *project_args(), "--url", url, "--format", "json"))
    run(
        "project", "item-edit",
        "--id", item["id"],
        "--project-id", project["id"],
        "--field-id", field_id,
        "--single-select-option-id", option_id,
    )


def build_parser():
    parser = argparse.ArgumentParser(description="Move the card of an issue on the project board")
    parser.add_argument("issue", type=int)
    parser.add_argument("column", help=", ".join(COLUMNS))

    return parser


def main(argv=None, run=gh):
    args = build_parser().parse_args(argv)
    try:
        move(args.issue, args.column, run=run)
    except Failure as failure:
        for problem in failure.problems:
            print(f"error: {problem}", file=sys.stderr)
        if args.column not in COLUMNS:
            return 1

        print(
            f"The card was not moved. Run `python3 scripts/board.py {args.issue} {args.column}` "
            f"again, or set {FIELD} of #{args.issue} to {args.column} by hand on {PROJECT_URL}",
            file=sys.stderr,
        )

        return 1

    print(f"ok: #{args.issue} is in {args.column}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
