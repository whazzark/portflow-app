"""Tests for scripts/checks/gates.py."""
import unittest

from support import enter, make_repo, run_git
from checks import common, gates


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

    def test_the_export_passes_the_gate(self):
        self.commit("design/012-record-weighing/mockup/weighing.html", "<html></html>")
        self.assertEqual(gates.check_design_approved(12, "main"), "design/012-record-weighing/")

    def test_the_brief_alone_does_not(self):
        self.commit("design/012-record-weighing/brief.md", "brief")
        with self.assertRaises(common.Failure):
            gates.check_design_approved(12, "main")

    def test_the_mock_up_of_another_issue_does_not(self):
        self.commit("design/120-record-weighing/mockup/weighing.html")
        self.commit("design/007-login/mockup/login.html")
        with self.assertRaises(common.Failure):
            gates.check_design_approved(12, "main")

    def test_the_gate_reads_the_ref_not_the_branch(self):
        run_git(self.repo, "checkout", "-q", "-b", "design/012-record-weighing")
        self.commit("design/012-record-weighing/mockup/weighing.html")
        with self.assertRaises(common.Failure):
            gates.check_design_approved(12, "main")
        self.assertEqual(gates.check_design_approved(12, "HEAD"), "design/012-record-weighing/")


if __name__ == "__main__":
    unittest.main()
