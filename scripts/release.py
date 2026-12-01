#!/usr/bin/env python3
"""Releases: command line. Standard library only.

The release of a version is described in docs/workflow.md ("Releases") and its format
in docs/conventions.md. The logic is in scripts/checks/releases.py.

Usage:
  release.py prepare [--version X.Y.Z] [--base REF] [--repo OWNER/NAME]
  release.py check [--base REF] [--repo OWNER/NAME]
  release.py notes --tag vX.Y.Z
"""
from __future__ import annotations

import argparse
import sys

from checks.common import Failure
from checks.releases import CHANGELOG, check, notes, prepare


def build_parser():
    parser = argparse.ArgumentParser(description="Releases of the product")
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("prepare", help=f"write the section of the next version in {CHANGELOG} and set it in every manifest")
    p.add_argument("--version", help="the version to release; by default computed from the commits")
    p.add_argument("--base", default="origin/main")
    p.add_argument("--repo", help="the GitHub repository, OWNER/NAME; by default read from the origin remote")

    p = sub.add_parser("check", help=f"check the manifests and, when it changed, the top section of {CHANGELOG}")
    p.add_argument("--base", default="origin/main")
    p.add_argument("--repo")

    p = sub.add_parser("notes", help="print the notes of a release tag")
    p.add_argument("--tag", required=True)
    return parser


def main(argv=None):
    args = build_parser().parse_args(argv)
    try:
        if args.command == "prepare":
            version = prepare(".", args.base, args.version, args.repo)
            print(f"ok: {CHANGELOG} and the manifests are at {version}; "
                  f"commit them as 'chore(release): {version}'")
        elif args.command == "check":
            print(f"ok: release {check('.', args.base, args.repo)}")
        elif args.command == "notes":
            sys.stdout.write(notes(".", args.tag))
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
