"""Tests for scripts/checks/paths.py."""
import unittest

from support import enter, make_repo, run_git
from checks import common, paths

MOCKUP = "design/012-record-weighing/"


class PathTests(unittest.TestCase):
    def assert_allowed(self, branch, *files):
        paths.check_paths(branch, list(files))

    def assert_refused(self, branch, *files, count=None):
        with self.assertRaises(common.Failure, msg=f"{branch}: {files}") as ctx:
            paths.check_paths(branch, list(files))
        if count is not None:
            self.assertEqual(len(ctx.exception.problems), count)

    def test_design_branch(self):
        self.assert_allowed("design/012-record-weighing", MOCKUP + "brief.md")
        self.assert_refused("design/012-record-weighing", MOCKUP + "mockup/weighing.html")
        self.assert_refused("design/012-record-weighing", MOCKUP + "old/brief.md")
        self.assert_refused("design/012-record-weighing", "design/007-login/brief.md")
        self.assert_refused("design/012-record-weighing", "design/120-record-weighing/brief.md")
        self.assert_refused("design/012-record-weighing", "apps/web/src/app.tsx")
        self.assert_refused("design/012-record-weighing", "CONTEXT.md")

    def test_docs_branch(self):
        self.assert_allowed("docs/003-product-discovery", "docs/product/vision.md", "README.md", "CONTEXT.md",
                            "apps/docs/src/content/docs/how-to/weighings/record-a-weighing.md")
        self.assert_refused("docs/003-product-discovery", "apps/web/src/main.tsx")
        self.assert_refused("docs/003-product-discovery", "packages/e2e/weighing.spec.ts")
        self.assert_refused("docs/003-product-discovery", "apps/api/src/main.rs")
        self.assert_refused("docs/003-product-discovery", MOCKUP + "brief.md")

    def test_feat_branch_cannot_change_what_was_approved(self):
        self.assert_allowed("feat/014-record-weighing", "apps/api/src/main.rs", "packages/e2e/weighing.spec.ts",
                            "apps/docs/src/content/docs/index.md", "README.md",
                            "packages/contracts/openapi.json", ".github/workflows/ci.yml")
        self.assert_refused("feat/014-record-weighing", MOCKUP + "brief.md")

    def test_fix_branch_leaves_the_mock_ups_alone(self):
        self.assert_allowed("fix/031-negative-weight", "apps/api/src/main.rs", "packages/e2e/weighing.spec.ts", "apps/docs/src/content/docs/index.md")
        self.assert_refused("fix/031-negative-weight", MOCKUP + "brief.md")

    def test_style_branch(self):
        self.assert_allowed("style/042-review-badge", "packages/design-system/src/atoms/badge.tsx",
                            "packages/design-system/src/styles/tokens.css",
                            "packages/e2e/tests/design-system.spec.ts", "pnpm-lock.yaml",
                            ".claude/rules/design-system.md")
        self.assert_refused("style/042-review-badge", ".claude/rules/frontend.md")
        self.assert_refused("style/042-review-badge", ".claude/agents/designer.md")
        self.assert_refused("style/042-review-badge", "docs/adr/0012-design-system-and-atomic-design.md")
        self.assert_refused("style/042-review-badge", "apps/web/src/routes/index.tsx")
        self.assert_refused("style/042-review-badge", "apps/web/package.json")
        self.assert_refused("style/042-review-badge", "apps/api/src/main.rs")
        self.assert_refused("style/042-review-badge", "packages/e2e/tests/weighing.spec.ts")
        self.assert_refused("style/042-review-badge", "packages/contracts/openapi.json")
        self.assert_refused("style/042-review-badge", "docs/workflow.md")
        self.assert_refused("style/042-review-badge", MOCKUP + "brief.md")

    def test_the_frame_changes_only_on_a_chore_branch(self):
        frame = (".claude/hooks/guard_git.py", ".claude/settings.json", ".githooks/pre-push",
                 "scripts/conventions.py", "scripts/checks/paths.py", "scripts/tests/test_paths.py",
                 ".github/workflows/conventions.yml", ".github/CODEOWNERS", ".github/pull_request_template.md")
        for branch in ("feat/012-record-weighing", "fix/031-negative-weight", "design/012-record-weighing", "docs/003-product-discovery", "style/042-review-badge"):
            for path in frame:
                self.assert_refused(branch, path)
        self.assert_allowed("chore/040-tighten-checks", *frame, "apps/api/src/main.rs", MOCKUP + "brief.md")

    def test_changed_files_come_from_the_merge_base(self):
        repo = make_repo(self)
        enter(self, repo)
        run_git(repo, "checkout", "-q", "-b", "design/012-record-weighing")
        (repo / "design" / "012-record-weighing").mkdir(parents=True)
        (repo / "design" / "012-record-weighing" / "brief.md").write_text("x")
        run_git(repo, "add", ".")
        run_git(repo, "commit", "-q", "-m", "design: x")
        # main moves on after the branch was created: its files are not the branch's.
        run_git(repo, "checkout", "-q", "main")
        (repo / "apps").mkdir()
        (repo / "apps" / "main.rs").write_text("x")
        run_git(repo, "add", ".")
        run_git(repo, "commit", "-q", "-m", "feat: other work")
        run_git(repo, "checkout", "-q", "design/012-record-weighing")
        self.assertEqual(paths.changed_files("main"), ["design/012-record-weighing/brief.md"])

    def test_a_stacked_branch_is_judged_on_its_own_files(self):
        self.start_from_main()
        self.stack("feat/012-record-weighing", "apps/api/src/main.rs")
        self.stack("docs/013-checks-of-a-session", "docs/adr/0099-x.md")
        self.assertEqual(paths.check_branch("docs/013-checks-of-a-session", "feat/012-record-weighing", "main"), 1)
        # Against main, the files of the branch below are its own too: what CI says
        # again once GitHub retargets the pull request.
        with self.assertRaises(common.Failure):
            paths.check_branch("docs/013-checks-of-a-session", "main", "main")

    def test_the_base_cannot_carry_the_frame_or_a_mock_up(self):
        for number, path in enumerate(("scripts/conventions.py", ".github/workflows/conventions.yml", MOCKUP + "brief.md")):
            with self.subTest(path):
                base, branch = f"chore/{number + 100}-base", f"feat/{number + 200}-above"
                self.start_from_main()
                self.stack(base, path)
                self.stack(branch, "apps/api/src/main.rs")
                with self.assertRaises(common.Failure) as ctx:
                    paths.check_branch(branch, base, "main")
                self.assertEqual(len(ctx.exception.problems), 1)
                self.assertIn(path, ctx.exception.problems[0])

    def test_a_forbidden_file_of_the_branch_itself_is_reported_once(self):
        self.start_from_main()
        self.stack("feat/012-record-weighing", "apps/api/src/main.rs")
        self.stack("feat/013-correct-weighing", "scripts/conventions.py")
        with self.assertRaises(common.Failure) as ctx:
            paths.check_branch("feat/013-correct-weighing", "feat/012-record-weighing", "main")
        self.assertEqual(len(ctx.exception.problems), 1)

    def test_a_chore_branch_in_a_stack_may_change_everything(self):
        self.start_from_main()
        self.stack("feat/012-record-weighing", "apps/api/src/main.rs")
        self.stack("chore/013-tooling", "scripts/conventions.py")
        self.assertEqual(paths.check_branch("chore/013-tooling", "feat/012-record-weighing", "main"), 1)

    def start_from_main(self):
        if hasattr(self, "repo"):
            run_git(self.repo, "checkout", "-q", "main")
        else:
            self.repo = make_repo(self)
            enter(self, self.repo)

    def stack(self, branch, path):
        """Create a branch on top of the current one, with one file."""
        run_git(self.repo, "checkout", "-q", "-b", branch)
        (self.repo / path).parent.mkdir(parents=True, exist_ok=True)
        (self.repo / path).write_text(branch)
        run_git(self.repo, "add", ".")
        run_git(self.repo, "commit", "-q", "-m", "feat: x")


if __name__ == "__main__":
    unittest.main()
