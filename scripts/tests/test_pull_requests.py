"""Tests for scripts/checks/pull_requests.py."""
import unittest

from support import VALID_BODY
from checks import common, pull_requests


class PullRequestTests(unittest.TestCase):
    def test_valid_design_pr(self):
        pull_requests.check_pr("design/012-record-weighing", "design(discharges): record a weighing", VALID_BODY)

    def test_title_carries_no_issue_or_pull_request_number(self):
        # GitHub appends the pull request number at merge: a number in the title would give two.
        for title in ("design: record a weighing (#12)", "design: record a weighing (#7)", "design: record a weighing #12"):
            with self.assertRaises(common.Failure, msg=title) as ctx:
                pull_requests.check_pr("design/012-record-weighing", title, VALID_BODY)
            self.assertTrue(any("number" in p for p in ctx.exception.problems), ctx.exception.problems)

    def test_issue_of_the_body_is_the_one_of_the_branch(self):
        with self.assertRaises(common.Failure):
            pull_requests.check_pr("design/012-record-weighing", "design: record a weighing", VALID_BODY.replace("Refs #12", "Refs #13"))

    def test_title_leaves_room_for_the_pull_request_number(self):
        ok = "design: " + "x" * (pull_requests.TITLE_MAX - len("design: "))
        pull_requests.check_pr("design/012-record-weighing", ok, VALID_BODY)
        with self.assertRaises(common.Failure):
            pull_requests.check_pr("design/012-record-weighing", ok + "x", VALID_BODY)

    def test_type_mismatch(self):
        with self.assertRaises(common.Failure):
            pull_requests.check_pr("design/012-record-weighing", "feat: record a weighing", VALID_BODY)

    def test_chore_pr_may_be_typed_style(self):
        pull_requests.check_pr("chore/012-design-system", "style(design-system): add the tokens", VALID_BODY)

    def test_style_pr_is_typed_style(self):
        pull_requests.check_pr("style/012-review-badge", "style(design-system): review the badge", VALID_BODY)
        for title in ("chore(design-system): review the badge", "feat(design-system): review the badge"):
            with self.assertRaises(common.Failure, msg=title):
                pull_requests.check_pr("style/012-review-badge", title, VALID_BODY)

    def test_design_pr_must_not_close(self):
        with self.assertRaises(common.Failure):
            pull_requests.check_pr("design/012-record-weighing", "design: record a weighing", VALID_BODY.replace("Refs #12", "Closes #12"))

    def test_missing_section(self):
        with self.assertRaises(common.Failure):
            pull_requests.check_pr("design/012-record-weighing", "design: record a weighing", VALID_BODY.replace("## Rust notes\n\nN/A\n\n", ""))

    def test_unticked_checklist(self):
        with self.assertRaises(common.Failure):
            pull_requests.check_pr("design/012-record-weighing", "design: record a weighing", VALID_BODY.replace("- [x]", "- [ ]"))

    def test_empty_section_with_only_comment(self):
        body = VALID_BODY.replace("Adds the mock-up of the weighing screen.", "<!-- describe the change -->")
        with self.assertRaises(common.Failure):
            pull_requests.check_pr("design/012-record-weighing", "design: record a weighing", body)

    CODE_BODY = VALID_BODY.replace("Refs #12", "Closes #14").replace("## Spec\n\n#12", "## Spec\n\n#12, the parent spec")

    def test_code_pr_closes_the_ticket(self):
        pull_requests.check_pr("feat/014-record-weighing", "feat(web): record a weighing", self.CODE_BODY)
        for branch, title in (("feat/014-record-weighing", "feat(web): record a weighing"),
                              ("fix/014-record-weighing", "fix(web): record a weighing")):
            with self.assertRaises(common.Failure, msg=branch):
                pull_requests.check_pr(branch, title, self.CODE_BODY.replace("Closes #14", "Refs #14"))

    def test_feat_pr_names_its_parent_spec(self):
        with self.assertRaises(common.Failure) as ctx:
            pull_requests.check_pr("feat/014-record-weighing", "feat(web): record a weighing",
                                   self.CODE_BODY.replace("#12, the parent spec", "N/A"))
        self.assertIn("parent spec issue", ctx.exception.problems[0])

    def test_fix_pr_may_have_no_spec(self):
        pull_requests.check_pr("fix/014-negative-weight", "fix(web): refuse a negative weight",
                               self.CODE_BODY.replace("#12, the parent spec", "N/A"))

    def test_design_pr_names_its_spec_issue(self):
        with self.assertRaises(common.Failure):
            pull_requests.check_pr("design/012-record-weighing", "design: record a weighing",
                                   VALID_BODY.replace("## Spec\n\n#12", "## Spec\n\n#13"))

    def test_checklist_keeps_every_item_of_the_template(self):
        template = "## Checklist\n\n- [ ] Conventions pass locally\n- [ ] Vocabulary matches CONTEXT.md\n"
        title = "design(discharges): record a weighing"
        with self.assertRaises(common.Failure) as ctx:
            pull_requests.check_pr("design/012-record-weighing", title, VALID_BODY, template=template)
        self.assertIn("Vocabulary matches CONTEXT.md", ctx.exception.problems[0])
        full = VALID_BODY.replace("- [x] Conventions pass locally", "- [x] Conventions pass locally\n- [X] Vocabulary matches CONTEXT.md")
        pull_requests.check_pr("design/012-record-weighing", title, full, template=template)

    def test_the_repository_template_has_a_checklist(self):
        from support import ROOT
        template = (ROOT / ".github" / "pull_request_template.md").read_text(encoding="utf-8")
        self.assertGreaterEqual(len(pull_requests.checklist_items(template)), 3)


if __name__ == "__main__":
    unittest.main()
