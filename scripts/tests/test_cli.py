"""Tests for the command line, scripts/conventions.py."""
import contextlib
import io
import unittest

import support  # noqa: F401
import conventions


class CommandLineTests(unittest.TestCase):
    def test_exit_codes(self):
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(conventions.main(["branch", "design/012-record-weighing"]), 0)
            self.assertEqual(conventions.main(["branch", "main"]), 0)
            self.assertEqual(conventions.main(["branch", "design/12-record-weighing"]), 1)
            self.assertEqual(conventions.main(["branch", "spec/012-record-weighing"]), 1)

    def run_cli(self, *argv):
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = conventions.main(list(argv))
        return code, out.getvalue() + err.getvalue()

    def test_every_command_is_wired(self):
        repo = support.make_repo(self)
        support.enter(self, repo)
        mockup = repo / "design" / "012-record-weighing"
        mockup.mkdir(parents=True)
        (mockup / "brief.md").write_text("Version chosen: D\n\nMock-up: https://claude.ai/artifact/abc#page-spec-12\n")
        (repo / "body.md").write_text(support.VALID_BODY, encoding="utf-8")
        (repo / "msg").write_text("design(discharges): record a weighing\n")
        support.run_git(repo, "config", "core.hooksPath", ".githooks")
        support.run_git(repo, "add", ".")
        support.run_git(repo, "commit", "-q", "-m", "design(discharges): record a weighing")
        support.run_git(repo, "update-ref", "refs/remotes/origin/main", "HEAD~1")
        branch = "design/012-record-weighing"
        for argv in (
            ["commit-msg", "msg"],
            ["commits", "HEAD~1..HEAD"],
            ["pr", "--branch", branch, "--title", "design(discharges): record a weighing", "--body-file", "body.md"],
            ["adrs"],
            ["design-approved", "--issue", "12", "--ref", "main"],
            ["setup"],
            ["setup", "--fix"],
            ["paths", "--branch", branch, "--base", "main"],
        ):
            code, output = self.run_cli(*argv)
            self.assertEqual(code, 0, f"{argv}: {output}")
        self.assertEqual(self.run_cli("design-approved", "--issue", "13", "--ref", "main")[0], 1)
        for removed in ("specs", "spec-approved", "fr-coverage", "test-report"):
            with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit, msg=removed):
                conventions.main([removed, "--issue", "12"])

    def test_paths_of_a_stacked_branch(self):
        repo = support.make_repo(self)
        support.enter(self, repo)
        support.run_git(repo, "update-ref", "refs/remotes/origin/main", "HEAD")
        for branch, path in (("feat/012-x", "code.rs"), ("docs/013-x", "README.md")):
            support.run_git(repo, "checkout", "-q", "-b", branch)
            (repo / path).write_text(branch)
            support.run_git(repo, "add", ".")
            support.run_git(repo, "commit", "-q", "-m", "docs: x")
        self.assertEqual(self.run_cli("paths", "--base", "feat/012-x")[0], 0)
        self.assertEqual(self.run_cli("paths")[0], 1)
        # Without origin/main, the frame cannot be compared: the check fails, it is not skipped.
        support.run_git(repo, "update-ref", "-d", "refs/remotes/origin/main")
        self.assertEqual(self.run_cli("paths", "--base", "feat/012-x")[0], 1)

    def test_a_missing_file_is_an_error_not_a_crash(self):
        code, output = self.run_cli("pr", "--branch", "design/012-x", "--title", "design: x", "--body-file", "/nonexistent/body.md")
        self.assertEqual(code, 1)
        self.assertIn("error:", output)


if __name__ == "__main__":
    unittest.main()
