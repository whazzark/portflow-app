"""Releases: the version of the product, CHANGELOG.md and the notes of a release.

A release is a commit `chore(release): <version>` merged through a normal pull
request. It adds the section of the version at the top of CHANGELOG.md, written from
the `feat` and `fix` commits merged on main since the previous tag, and sets the
version in every manifest. The human then publishes the release `v<version>` in
GitHub, and a workflow copies the section into its notes.
"""
import json
import re
from pathlib import Path

from .commits import HEADER_RE
from .common import Failure, git, split_sections


CHANGELOG = "CHANGELOG.md"
PACKAGE_GLOBS = ("package.json", "apps/*/package.json", "packages/*/package.json")
CRATE_GLOB = "apps/api/crates/*/Cargo.toml"
CARGO_LOCK = "apps/api/Cargo.lock"
TAG_PREFIX = "v"
SECTIONS = (("feat", "Features"), ("fix", "Fixes"))
CHANGELOG_HEADER = """# Changelog

One section per release, newest first, written by `python3 scripts/release.py prepare`
from the `feat` and `fix` commits merged on `main` since the previous release. The
notes of the release on GitHub are a copy of its section. Do not edit a section by
hand: CI compares it with the commits.
"""

VERSION_RE = re.compile(r"^(\d+)\.(\d+)\.(\d+)$")
PR_SUFFIX_RE = re.compile(r"^(?P<text>.*) \(#(?P<pr>\d+)\)$")
PACKAGE_VERSION_RE = re.compile(r'^(  "version": ")([^"]*)(",?)$', re.M)
CRATE_VERSION_RE = re.compile(r'^(\[package\][^\[]*?^version = ")([^"]*)(")', re.M | re.S)
CRATE_NAME_RE = re.compile(r'^\[package\][^\[]*?^name = "([^"]+)"', re.M | re.S)


def parse_version(text):
    match = VERSION_RE.match(text)
    if not match:
        raise Failure([f"'{text}' is not a version 'X.Y.Z'"])

    return tuple(int(part) for part in match.groups())


def format_version(parts):
    return ".".join(str(part) for part in parts)


# Manifests


def package_files(root):
    return sorted(path for pattern in PACKAGE_GLOBS for path in Path(root).glob(pattern))


def crate_files(root):
    return sorted(Path(root).glob(CRATE_GLOB))


def manifest_versions(root):
    """Return {relative path: version} for every manifest, and the problems found."""
    versions, problems = {}, []
    for path in package_files(root):
        version = json.loads(path.read_text(encoding="utf-8")).get("version")
        if version is None:
            problems.append(f"{path.relative_to(root)} has no version")
        else:
            versions[str(path.relative_to(root))] = version
    names = []
    for path in crate_files(root):
        text = path.read_text(encoding="utf-8")
        match = CRATE_VERSION_RE.search(text)
        if match is None:
            problems.append(f"{path.relative_to(root)} has no [package] version")
        else:
            versions[str(path.relative_to(root))] = match[2]
        name = CRATE_NAME_RE.search(text)
        if name:
            names.append(name[1])
    lock = Path(root) / CARGO_LOCK
    if lock.is_file():
        text = lock.read_text(encoding="utf-8")
        for name in names:
            match = re.search(rf'^name = "{re.escape(name)}"\nversion = "([^"]*)"', text, re.M)
            if match:
                versions[f"{CARGO_LOCK} ({name})"] = match[1]

    return versions, problems


def set_manifest_versions(root, version):
    names = []
    for path in package_files(root):
        text = path.read_text(encoding="utf-8")
        if not PACKAGE_VERSION_RE.search(text):
            raise Failure([f"{path.relative_to(root)} has no version line to update"])
        path.write_text(PACKAGE_VERSION_RE.sub(rf"\g<1>{version}\g<3>", text, count=1), encoding="utf-8")
    for path in crate_files(root):
        text = path.read_text(encoding="utf-8")
        if not CRATE_VERSION_RE.search(text):
            raise Failure([f"{path.relative_to(root)} has no [package] version to update"])
        path.write_text(CRATE_VERSION_RE.sub(rf"\g<1>{version}\g<3>", text, count=1), encoding="utf-8")
        names.append(CRATE_NAME_RE.search(text)[1])
    lock = Path(root) / CARGO_LOCK
    if lock.is_file():
        text = lock.read_text(encoding="utf-8")
        for name in names:
            text = re.sub(rf'^(name = "{re.escape(name)}"\nversion = ")[^"]*(")',
                          rf"\g<1>{version}\g<2>", text, flags=re.M)
        lock.write_text(text, encoding="utf-8")


def single_version(root):
    """The version every manifest carries; fails when they disagree."""
    versions, problems = manifest_versions(root)
    distinct = sorted(set(versions.values()))
    if len(distinct) > 1:
        listing = ", ".join(f"{path}: {version}" for path, version in sorted(versions.items()))
        problems.append(f"the manifests carry different versions ({listing})")
    if problems:
        raise Failure(problems)
    if not distinct:
        raise Failure(["no manifest carries a version"])

    return distinct[0]


# Commits and tags


def last_tag(base):
    """The most recent release tag reachable from the base ref, or None."""
    try:
        tag = git("describe", "--tags", "--abbrev=0", "--match", f"{TAG_PREFIX}[0-9]*", base).strip()
    except Failure:
        return None

    return tag or None


def tag_exists(tag):
    return bool(git("tag", "--list", tag).strip())


def release_entries(base, tag):
    """[(type, scope, text, pr)] of the feat and fix commits since the tag, oldest first."""
    rev_range = f"{tag}..{base}" if tag else base
    entries = []
    for header in reversed(git("log", "--first-parent", "--format=%s", rev_range).splitlines()):
        match = HEADER_RE.match(header)
        if not match or match["type"] not in dict(SECTIONS):
            continue
        desc, pr = match["desc"], None
        suffix = PR_SUFFIX_RE.match(desc)
        if suffix:
            desc, pr = suffix["text"], int(suffix["pr"])
        entries.append((match["type"], match["scope"], desc, pr))

    return entries


def next_version(previous, entries):
    """A feat raises the minor number, a fix alone the patch number."""
    major, minor, patch = parse_version(previous)
    types = {entry[0] for entry in entries}
    if "feat" in types:
        return format_version((major, minor + 1, 0))
    if "fix" in types:
        return format_version((major, minor, patch + 1))
    raise Failure([f"no feat or fix commit since {TAG_PREFIX}{previous}: nothing to release"])


def repo_url(repo=None):
    """https://github.com/<owner>/<name>, from the argument or the origin remote."""
    if repo is None:
        remote = git("remote", "get-url", "origin").strip()
        match = re.search(r"github\.com[:/](?P<repo>[^/]+/[^/]+?)(?:\.git)?$", remote)
        if match is None:
            raise Failure([f"cannot read the GitHub repository from the origin remote '{remote}'"])
        repo = match["repo"]

    return f"https://github.com/{repo}"


# Changelog


def render_section(version, entries, previous_tag, url):
    lines = [f"## {version}", ""]
    if not entries:
        lines += ["No feature and no fix.", ""]
    for commit_type, title in SECTIONS:
        items = [entry for entry in entries if entry[0] == commit_type]
        if not items:
            continue
        lines += [f"### {title}", ""]
        for _, scope, text, pr in items:
            prefix = f"**{scope}**: " if scope else ""
            link = f" ([#{pr}]({url}/pull/{pr}))" if pr else ""
            lines.append(f"- {prefix}{text}{link}")
        lines.append("")
    tag = f"{TAG_PREFIX}{version}"
    if previous_tag:
        lines.append(f"Changes: [{previous_tag}...{tag}]({url}/compare/{previous_tag}...{tag})")
    else:
        lines.append(f"First release: [{tag}]({url}/tree/{tag})")

    return "\n".join(lines) + "\n"


def changelog_sections(root):
    path = Path(root) / CHANGELOG
    if not path.is_file():
        return []

    return split_sections(path.read_text(encoding="utf-8"), level=2)


def remove_top_section(root):
    """Drop the top section, written by an earlier `prepare` of the same unreleased version."""
    path = Path(root) / CHANGELOG
    text = path.read_text(encoding="utf-8")
    start = text.find("\n## ") + 1
    end = text.find("\n## ", start)
    path.write_text(text[:start] + (text[end + 1:] if end != -1 else ""), encoding="utf-8")


def insert_section(root, section):
    path = Path(root) / CHANGELOG
    text = path.read_text(encoding="utf-8") if path.is_file() else CHANGELOG_HEADER
    index = text.find("\n## ")
    if index == -1:
        text = text.rstrip("\n") + "\n\n" + section
    else:
        text = text[:index + 1] + section + "\n" + text[index + 1:]
    path.write_text(text, encoding="utf-8")


# Commands


def prepare(root, base, version=None, repo=None):
    """Write the release commit's changes; return the version."""
    tag = last_tag(base)
    entries = release_entries(base, tag)
    if version is None:
        version = next_version(tag[len(TAG_PREFIX):], entries) if tag else single_version(root)
    parse_version(version)
    problems = release_problems(version, tag)
    sections = changelog_sections(root)
    if any(heading == version for heading, _ in sections[1:]):
        problems.append(f"{CHANGELOG} already has a section {version}")
    if problems:
        raise Failure(problems)
    if sections and sections[0][0] == version:
        remove_top_section(root)
    insert_section(root, render_section(version, entries, tag, repo_url(repo)))
    set_manifest_versions(root, version)

    return version


def release_problems(version, tag):
    problems = []
    if tag and parse_version(version) <= parse_version(tag[len(TAG_PREFIX):]):
        problems.append(f"version {version} is not above the last release {tag}")
    if tag_exists(f"{TAG_PREFIX}{version}"):
        problems.append(f"the tag {TAG_PREFIX}{version} already exists")

    return problems


def check(root, base, repo=None):
    """Every manifest carries the top version; a changed changelog matches the commits."""
    version = single_version(root)
    sections = changelog_sections(root)
    if not sections:
        return version
    top, body = sections[0]
    if top != version:
        raise Failure([f"the manifests carry {version}, the top of {CHANGELOG} is {top}"])
    changed = git("diff", "--name-only", f"{base}...HEAD").splitlines()
    if CHANGELOG not in changed:
        return version
    tag = last_tag(base)
    problems = release_problems(version, tag)
    expected = render_section(version, release_entries(base, tag), tag, repo_url(repo))
    if f"## {top}\n\n{body}\n" != expected:
        problems.append(
            f"the section {version} of {CHANGELOG} does not match the commits merged on {base} "
            f"since {tag or 'the start'}: run `python3 scripts/release.py prepare` again")
    if problems:
        raise Failure(problems)

    return version


def notes(root, tag):
    """The body of the changelog section of a release tag."""
    sections = changelog_sections(root)
    version = tag[len(TAG_PREFIX):] if tag.startswith(TAG_PREFIX) else None
    if not sections or version is None or sections[0][0] != version:
        top = sections[0][0] if sections else "missing"
        raise Failure([f"the tag {tag} is not the top section of {CHANGELOG} ({top})"])

    return sections[0][1] + "\n"
