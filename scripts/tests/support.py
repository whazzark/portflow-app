"""Shared fixtures for the convention check tests.

Importing this module puts scripts/ on the import path, so it must be imported first.
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

VALID_BODY = """## Issue

Refs #12

## Spec

#12

## Summary

Adds the mock-up of the weighing screen.

## Requirements covered

N/A

## Tests

N/A

## QA report

N/A

## Rust notes

N/A

## Checklist

- [x] Conventions pass locally
"""


def run_git(cwd, *args):
    subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True)


def make_repo(test):
    """Create a temporary git repository with one commit on main; removed after the test."""
    tmp = tempfile.TemporaryDirectory()
    test.addCleanup(tmp.cleanup)
    repo = Path(tmp.name)
    run_git(repo, "init", "-q", "-b", "main")
    run_git(repo, "config", "user.email", "test@example.com")
    run_git(repo, "config", "user.name", "Test")
    (repo / "README.md").write_text("x")
    run_git(repo, "add", ".")
    run_git(repo, "commit", "-q", "-m", "chore: init")
    return repo


def enter(test, directory):
    """Run the rest of the test from the given directory."""
    previous = Path.cwd()
    os.chdir(directory)
    test.addCleanup(os.chdir, previous)
