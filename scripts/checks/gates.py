"""The design gate, read from a git ref: a mock-up is approved once its export is on main.

The mock-up of a spec issue lives in design/<NNN>-<slug>/ (ADR 0025), where <NNN> is
the number of the spec issue. The spec itself is an issue, approved in a conversation:
no file proves it, so it has no gate here.
"""
import re

from .common import Failure, git, pad_issue


def files_at_ref(ref, prefix):
    return git("ls-tree", "-r", "--name-only", ref, "--", prefix).splitlines()


def check_design_approved(issue, ref):
    pattern = re.compile(rf"^design/{pad_issue(issue)}-[a-z0-9]+(?:-[a-z0-9]+)*/")
    files = [f for f in files_at_ref(ref, "design/") if pattern.match(f)]
    # brief.md is written before the mock-up exists: it does not pass the gate.
    export = [f for f in files if f != pattern.match(f).group(0) + "brief.md"]
    if not export:
        raise Failure([
            f"gate 'design': no mock-up export for #{issue} in design/{pad_issue(issue)}-<slug>/ on {ref}. "
            "The design pull request must be merged by a human before any front-end code is written."
        ])
    return pattern.match(export[0]).group(0)
