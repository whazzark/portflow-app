"""Tests for scripts/checks/gates.py."""
import unittest

from support import enter, make_repo, run_git
from checks import common, gates

CHOSEN = "Version chosen: F, with the text 1."
LINK = "Mock-up: https://claude.ai/artifact/4dKrRLcnr7gKTDt4J4pZrW#page-spec-12"
BRIEF = f"# Brief\n\n## Versions\n\n{CHOSEN}\n\n{LINK}\n"


class DesignGateTests(unittest.TestCase):
    def setUp(self):
        self.repo = make_repo(self)
        enter(self, self.repo)

    def commit(self, path, text="x"):
        file = self.repo / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(text, encoding="utf-8")
        run_git(self.repo, "add", ".")
        run_git(self.repo, "commit", "-q", "-m", f"design: add {path}")

    def test_no_mock_up(self):
        with self.assertRaises(common.Failure):
            gates.check_design_approved(12, "main")

    def test_the_brief_with_the_version_and_the_link_passes_the_gate(self):
        self.commit("design/012-record-weighing/brief.md", BRIEF)
        self.assertEqual(gates.check_design_approved(12, "main"), "design/012-record-weighing/brief.md")

    def test_a_brief_without_the_version_or_the_link_does_not(self):
        for missing in (CHOSEN, LINK):
            with self.subTest(missing=missing):
                self.commit("design/012-record-weighing/brief.md", BRIEF.replace(missing, ""))
                with self.assertRaises(common.Failure):
                    gates.check_design_approved(12, "main")

    def test_the_link_is_one_of_claude_design(self):
        self.commit("design/012-record-weighing/brief.md", BRIEF.replace("https://claude.ai/", "https://example.com/"))
        with self.assertRaises(common.Failure):
            gates.check_design_approved(12, "main")

    def test_an_export_without_a_brief_does_not(self):
        self.commit("design/012-record-weighing/mockup/weighing.html", BRIEF)
        with self.assertRaises(common.Failure):
            gates.check_design_approved(12, "main")

    def test_the_mock_up_of_another_issue_does_not(self):
        self.commit("design/120-record-weighing/brief.md", BRIEF)
        self.commit("design/007-login/brief.md", BRIEF)
        with self.assertRaises(common.Failure):
            gates.check_design_approved(12, "main")

    def test_the_gate_reads_the_ref_not_the_branch(self):
        run_git(self.repo, "checkout", "-q", "-b", "design/012-record-weighing")
        self.commit("design/012-record-weighing/brief.md", BRIEF)
        with self.assertRaises(common.Failure):
            gates.check_design_approved(12, "main")
        self.assertEqual(gates.check_design_approved(12, "HEAD"), "design/012-record-weighing/brief.md")


if __name__ == "__main__":
    unittest.main()
