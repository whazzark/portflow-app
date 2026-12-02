"""The design gate, read from a git ref: a mock-up is approved once its brief is on main.

The mock-up of a spec issue is design/<NNN>-<slug>/brief.md, where <NNN> is the number of
the spec issue, and the page of Claude Design it links (ADR 0034). The spec itself is an
issue, approved in a conversation: no file proves it, so it has no gate here.
"""
import re

from .common import Failure, git, pad_issue

# The brief is written before the mock-up exists: it passes the gate once it names the
# version the human chose and links the page where it is drawn.
REQUIRED = {
    "Version chosen: <letter>": re.compile(r"^Version chosen: \S", re.MULTILINE),
    "Mock-up: <link of the page in Claude Design>": re.compile(r"^Mock-up: https://claude\.ai/\S+$", re.MULTILINE),
}


def files_at_ref(ref, prefix):
    return git("ls-tree", "-r", "--name-only", ref, "--", prefix).splitlines()


def check_design_approved(issue, ref):
    folder = f"design/{pad_issue(issue)}-<slug>/"
    pattern = re.compile(rf"^design/{pad_issue(issue)}-[a-z0-9]+(?:-[a-z0-9]+)*/brief\.md$")
    briefs = [f for f in files_at_ref(ref, "design/") if pattern.match(f)]
    if not briefs:
        raise Failure([
            f"gate 'design': no brief for #{issue} in {folder} on {ref}. "
            "The design pull request must be merged by a human before any front-end code is written."
        ])
    brief = git("show", f"{ref}:{briefs[0]}")
    missing = [line for line, expected in REQUIRED.items() if not expected.search(brief)]
    if missing:
        raise Failure([f"gate 'design': {briefs[0]} on {ref} has no line '{line}'" for line in missing])
    return briefs[0]
