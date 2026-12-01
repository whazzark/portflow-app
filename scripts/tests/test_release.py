"""Tests for scripts/checks/releases.py and scripts/release.py."""
import json
import unittest

from support import enter, make_repo, run_git
from checks import common, releases
import release

URL = "https://github.com/owner/portflow"

PACKAGE = """{
  "name": "@portflow/web",
  "version": "0.1.0",
  "private": true
}
"""
CRATE = """# The API.
[package]
name = "api"
version = "0.1.0"
edition.workspace = true

[dependencies]
serde = { version = "1" }
"""
LOCK = """version = 4

[[package]]
name = "api"
version = "0.1.0"

[[package]]
name = "serde"
version = "1.0.0"
"""


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.repo = make_repo(self)
        enter(self, self.repo)
        run_git(self.repo, "remote", "add", "origin", "git@github.com:owner/portflow.git")
        (self.repo / "apps/web").mkdir(parents=True)
        (self.repo / "apps/web/package.json").write_text(PACKAGE)
        (self.repo / "package.json").write_text(PACKAGE.replace("@portflow/web", "portflow"))
        (self.repo / "apps/api/crates/api").mkdir(parents=True)
        (self.repo / "apps/api/crates/api/Cargo.toml").write_text(CRATE)
        (self.repo / "apps/api/Cargo.lock").write_text(LOCK)
        self.commit("chore: add the manifests (#1)")

    def commit(self, message):
        self.commits = getattr(self, "commits", 0) + 1
        (self.repo / f"change-{self.commits}").write_text(message)
        run_git(self.repo, "add", ".")
        run_git(self.repo, "commit", "-q", "-m", message)

    def release_branch(self):
        run_git(self.repo, "switch", "-q", "-c", "chore/009-release")

    def test_first_release_keeps_the_version_of_the_manifests(self):
        self.commit("feat(auth): log in (#2)")
        self.commit("style(design-system): a button (#3)")
        self.release_branch()

        self.assertEqual(releases.prepare(".", "main"), "0.1.0")

        changelog = (self.repo / "CHANGELOG.md").read_text()
        self.assertIn("## 0.1.0\n\n### Features\n\n- **auth**: log in ([#2](" + URL + "/pull/2))\n", changelog)
        self.assertNotIn("button", changelog)
        self.assertIn(f"First release: [v0.1.0]({URL}/tree/v0.1.0)", changelog)

    def test_next_release_bumps_from_the_last_tag_and_sets_every_manifest(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("fix(web): keep the session (#4)")
        self.commit("feat(auth): log out (#5)")
        self.commit("chore(ci): cache (#6)")
        self.release_branch()

        self.assertEqual(releases.prepare(".", "main"), "0.2.0")

        section = releases.changelog_sections(".")[0]
        self.assertEqual(section[0], "0.2.0")
        self.assertEqual(section[1], "\n".join([
            "### Features", "", f"- **auth**: log out ([#5]({URL}/pull/5))", "",
            "### Fixes", "", f"- **web**: keep the session ([#4]({URL}/pull/4))", "",
            f"Changes: [v0.1.0...v0.2.0]({URL}/compare/v0.1.0...v0.2.0)",
        ]))
        self.assertEqual(json.loads((self.repo / "apps/web/package.json").read_text())["version"], "0.2.0")
        self.assertIn('name = "api"\nversion = "0.2.0"', (self.repo / "apps/api/crates/api/Cargo.toml").read_text())
        lock = (self.repo / "apps/api/Cargo.lock").read_text()
        self.assertIn('name = "api"\nversion = "0.2.0"', lock)
        self.assertIn('name = "serde"\nversion = "1.0.0"', lock)
        self.assertIn('serde = { version = "1" }', (self.repo / "apps/api/crates/api/Cargo.toml").read_text())

    def test_a_fix_alone_bumps_the_patch(self):
        run_git(self.repo, "tag", "v0.2.0")
        self.commit("fix(web): keep the session (#4)")
        self.release_branch()

        self.assertEqual(releases.prepare(".", "main"), "0.2.1")

    def test_nothing_to_release(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("chore(ci): cache (#6)")
        self.release_branch()

        with self.assertRaises(common.Failure):
            releases.prepare(".", "main")

    def test_a_version_not_above_the_last_tag_is_refused(self):
        run_git(self.repo, "tag", "v0.3.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()

        with self.assertRaises(common.Failure):
            releases.prepare(".", "main", version="0.2.0")

    def test_new_sections_go_on_top(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()
        releases.prepare(".", "main")
        self.commit("chore(release): 0.2.0")
        run_git(self.repo, "switch", "-q", "main")
        run_git(self.repo, "merge", "-q", "--ff-only", "chore/009-release")
        run_git(self.repo, "tag", "v0.2.0")
        self.commit("fix(web): keep the session (#7)")
        run_git(self.repo, "switch", "-q", "-c", "chore/010-release")

        releases.prepare(".", "main")

        self.assertEqual([heading for heading, _ in releases.changelog_sections(".")], ["0.2.1", "0.2.0"])

    def test_prepare_again_replaces_the_unreleased_section(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()
        releases.prepare(".", "main")
        self.commit("chore(release): 0.2.0")
        run_git(self.repo, "switch", "-q", "main")
        self.commit("fix(web): keep the session (#7)")
        run_git(self.repo, "switch", "-q", "chore/009-release")
        run_git(self.repo, "merge", "-q", "--no-edit", "main")

        self.assertEqual(releases.prepare(".", "main", version="0.2.0"), "0.2.0")

        sections = releases.changelog_sections(".")
        self.assertEqual([heading for heading, _ in sections], ["0.2.0"])
        self.assertIn("keep the session", sections[0][1])
        self.commit("chore(release): 0.2.0 after main moved")
        self.assertEqual(releases.check(".", "main"), "0.2.0")

    def test_check_accepts_a_prepared_release(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()
        releases.prepare(".", "main")
        self.commit("chore(release): 0.2.0")

        self.assertEqual(releases.check(".", "main"), "0.2.0")

    def test_check_refuses_a_changelog_edited_by_hand(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()
        releases.prepare(".", "main")
        path = self.repo / "CHANGELOG.md"
        path.write_text(path.read_text().replace("log out", "log out quickly"))
        self.commit("chore(release): 0.2.0")

        with self.assertRaises(common.Failure):
            releases.check(".", "main")

    def test_check_refuses_a_changelog_behind_main(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()
        releases.prepare(".", "main")
        self.commit("chore(release): 0.2.0")
        run_git(self.repo, "switch", "-q", "main")
        self.commit("fix(web): keep the session (#7)")
        run_git(self.repo, "switch", "-q", "chore/009-release")

        with self.assertRaises(common.Failure):
            releases.check(".", "main")

    def test_check_refuses_manifests_that_disagree(self):
        path = self.repo / "apps/web/package.json"
        path.write_text(path.read_text().replace("0.1.0", "0.2.0"))

        with self.assertRaises(common.Failure):
            releases.check(".", "main")

    def test_check_refuses_manifests_behind_the_changelog(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()
        releases.prepare(".", "main")
        releases.set_manifest_versions(self.repo, "0.1.0")
        self.commit("chore(release): 0.2.0")

        with self.assertRaises(common.Failure):
            releases.check(".", "main")

    def test_check_ignores_an_unchanged_changelog(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()

        self.assertEqual(releases.check(".", "main"), "0.1.0")

    def test_notes_are_the_section_of_the_tag(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()
        releases.prepare(".", "main")

        notes = releases.notes(".", "v0.2.0")

        self.assertTrue(notes.startswith("### Features\n"))
        self.assertNotIn("## 0.2.0", notes)
        with self.assertRaises(common.Failure):
            releases.notes(".", "v0.1.0")

    def test_command_line(self):
        run_git(self.repo, "tag", "v0.1.0")
        self.commit("feat(auth): log out (#5)")
        self.release_branch()

        self.assertEqual(release.main(["prepare", "--repo", "owner/portflow"]), 1)
        self.assertEqual(release.main(["prepare", "--base", "main", "--repo", "owner/portflow"]), 0)
        self.assertEqual(release.main(["notes", "--tag", "v9.9.9"]), 1)


if __name__ == "__main__":
    unittest.main()
