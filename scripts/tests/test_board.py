"""Tests for scripts/board.py: the move of a card on the project board (ADR 0031).

GitHub is never called: a fake runner stands in for gh and records its calls.
"""
import contextlib
import io
import json
import unittest

import support  # noqa: F401
import board
from checks.common import Failure


PROJECT = {"id": "PVT_project", "number": 6}
FIELDS = {
    "fields": [
        {"id": "PVTF_title", "name": "Title", "type": "ProjectV2Field"},
        {
            "id": "PVTSSF_status",
            "name": "Status",
            "type": "ProjectV2SingleSelectField",
            "options": [{"id": f"opt_{name}", "name": name} for name in board.COLUMNS],
        },
    ]
}
ISSUE_URL = "https://github.com/owner/repo/issues/12"
ITEM = {"id": "PVTI_item"}


class FakeGh:
    """Answers the gh commands of board.py and records each call."""

    def __init__(self, fields=FIELDS, fail_on=None):
        self.fields = fields
        self.fail_on = fail_on
        self.calls = []

    def __call__(self, *args):
        self.calls.append(args)
        command = " ".join(args[:2])
        if command == self.fail_on:
            raise Failure([f"gh {command} failed: missing scope project"])

        answers = {
            "project view": json.dumps(PROJECT),
            "project field-list": json.dumps(self.fields),
            "issue view": ISSUE_URL + "\n",
            "project item-add": json.dumps(ITEM),
            "project item-edit": "",
        }

        return answers[command]

    def call(self, command):
        return next(args for args in self.calls if " ".join(args[:2]) == command)


class MoveTests(unittest.TestCase):
    def test_sets_the_status_of_the_issue(self):
        gh = FakeGh()

        board.move(12, "test", run=gh)

        edit = gh.call("project item-edit")
        self.assertEqual(
            edit[2:],
            (
                "--id", "PVTI_item",
                "--project-id", "PVT_project",
                "--field-id", "PVTSSF_status",
                "--single-select-option-id", "opt_test",
            ),
        )

    def test_adds_the_issue_to_the_board_by_its_url(self):
        gh = FakeGh()

        board.move(12, "dev", run=gh)

        self.assertIn(ISSUE_URL, gh.call("project item-add"))
        self.assertIn("12", gh.call("issue view"))

    def test_finds_the_board_by_its_owner_and_number(self):
        gh = FakeGh()

        board.move(12, "dev", run=gh)

        for command in ("project view", "project field-list", "project item-add"):
            args = gh.call(command)
            self.assertIn(str(board.PROJECT_NUMBER), args)
            self.assertIn(board.PROJECT_OWNER, args)

    def test_refuses_a_column_of_no_step_without_calling_gh(self):
        gh = FakeGh()

        with self.assertRaises(Failure) as raised:
            board.move(12, "active", run=gh)

        self.assertIn("active", str(raised.exception))
        self.assertEqual(gh.calls, [])

    def test_fails_when_the_board_lacks_the_column(self):
        fields = json.loads(json.dumps(FIELDS))
        fields["fields"][1]["options"] = [{"id": "opt_todo", "name": "Todo"}]
        gh = FakeGh(fields=fields)

        with self.assertRaises(Failure) as raised:
            board.move(12, "review", run=gh)

        self.assertIn("review", str(raised.exception))
        self.assertNotIn("project item-edit", [" ".join(args[:2]) for args in gh.calls])

    def test_fails_when_the_board_lacks_the_status_field(self):
        gh = FakeGh(fields={"fields": [FIELDS["fields"][0]]})

        with self.assertRaises(Failure) as raised:
            board.move(12, "review", run=gh)

        self.assertIn("Status", str(raised.exception))


class CommandLineTests(unittest.TestCase):
    def run_cli(self, argv, gh):
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = board.main(argv, run=gh)

        return code, out.getvalue(), err.getvalue()

    def test_reports_the_move(self):
        code, out, _ = self.run_cli(["12", "review"], FakeGh())

        self.assertEqual(code, 0)
        self.assertIn("#12", out)
        self.assertIn("review", out)

    def test_a_failure_exits_non_zero_with_the_move_to_make_by_hand(self):
        code, _, err = self.run_cli(["12", "review"], FakeGh(fail_on="project item-edit"))

        self.assertEqual(code, 1)
        self.assertIn("missing scope project", err)
        self.assertIn("scripts/board.py 12 review", err)
        self.assertIn(board.PROJECT_URL, err)

    def test_a_column_of_no_step_gives_no_move_to_make_by_hand(self):
        code, _, err = self.run_cli(["12", "active"], FakeGh())

        self.assertEqual(code, 1)
        self.assertIn("not a column", err)
        self.assertNotIn("by hand", err)

    def test_refuses_an_issue_that_is_not_a_number(self):
        with contextlib.redirect_stderr(io.StringIO()):
            with self.assertRaises(SystemExit):
                board.main(["twelve", "review"], run=FakeGh())


if __name__ == "__main__":
    unittest.main()
