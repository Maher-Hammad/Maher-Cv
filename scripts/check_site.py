#!/usr/bin/env python3
"""Read-only validator for static site assets, CSS urls, and site-config.json."""

from __future__ import annotations

from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

HTML_FILES = ("index.html", "admin/index.html")
CSS_FILES = ("styles.css", "admin/admin.css")
CONFIG_FILE = "site-config.json"
VALID_LAYOUTS = {"executive", "bento", "editorial"}

CSS_COMMENT_RE = re.compile(r"/\*.*?\*/", re.DOTALL)
CSS_URL_RE = re.compile(r"url\(\s*(?:(['\"])(.*?)\1|([^'\"\s)]+))\s*\)", re.IGNORECASE)


class AssetRefParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.refs: list[tuple[str, str, int]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        line = self.getpos()[0]
        for name, value in attrs:
            if name in {"src", "href"} and value is not None:
                self.refs.append((tag, value, line))

    handle_startendtag = handle_starttag


def resolve_local_path(raw: str, base_file: Path, root: Path) -> Path | None:
    """Return resolved local target path, or None if reference should be ignored."""
    value = raw.strip()
    if not value:
        return None
    parts = urlsplit(value)
    if parts.scheme or parts.netloc:
        return None
    path_str = unquote(parts.path)
    if not path_str:
        return None
    if path_str.startswith("/"):
        return root / path_str.lstrip("/")
    return base_file.parent / path_str


def path_exists_for_ref(target: Path, root: Path) -> tuple[bool, str | None]:
    try:
        resolved = target.resolve()
        resolved_root = root.resolve()
    except OSError as exc:
        return False, f"unresolvable path ({exc})"
    if not resolved.is_relative_to(resolved_root):
        return False, "path escapes repository root"
    if resolved.is_file():
        return True, None
    if resolved.is_dir() and (resolved / "index.html").is_file():
        return True, None
    return False, "missing file"


def check_html(rel_path: str, root: Path, errors: list[str]) -> int:
    html_path = root / rel_path
    if not html_path.is_file():
        errors.append(f"{rel_path}: missing HTML file")
        return 0
    parser = AssetRefParser()
    parser.feed(html_path.read_text(encoding="utf-8"))
    checked = 0
    for tag, raw, line in parser.refs:
        target = resolve_local_path(raw, html_path, root)
        if target is None:
            continue
        checked += 1
        ok, reason = path_exists_for_ref(target, root)
        if not ok:
            errors.append(f"{rel_path}:{line}: <{tag}> '{raw}' -> {reason}")
    return checked


def check_css(rel_path: str, root: Path, errors: list[str]) -> int:
    css_path = root / rel_path
    if not css_path.is_file():
        errors.append(f"{rel_path}: missing CSS file")
        return 0
    raw_css = css_path.read_text(encoding="utf-8")
    # Blank out comments while preserving line numbers.
    cleaned = CSS_COMMENT_RE.sub(lambda m: "\n" * m.group(0).count("\n"), raw_css)
    checked = 0
    for match in CSS_URL_RE.finditer(cleaned):
        raw_url = match.group(2) if match.group(2) is not None else match.group(3)
        line = cleaned.count("\n", 0, match.start()) + 1
        target = resolve_local_path(raw_url, css_path, root)
        if target is None:
            continue
        checked += 1
        ok, reason = path_exists_for_ref(target, root)
        if not ok:
            errors.append(f"{rel_path}:{line}: url({raw_url}) -> {reason}")
    return checked


def check_config(root: Path, errors: list[str]) -> None:
    config_path = root / CONFIG_FILE
    if not config_path.is_file():
        errors.append(f"{CONFIG_FILE}: missing config file")
        return
    try:
        data = json.loads(config_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        errors.append(f"{CONFIG_FILE}: invalid JSON ({exc})")
        return
    if not isinstance(data, dict):
        errors.append(f"{CONFIG_FILE}: expected JSON object")
        return
    layout = data.get("defaultLayout")
    if layout not in VALID_LAYOUTS:
        allowed = ", ".join(sorted(VALID_LAYOUTS))
        errors.append(
            f"{CONFIG_FILE}: invalid defaultLayout {layout!r} (expected one of: {allowed})"
        )


def main() -> int:
    root = Path.cwd()
    errors: list[str] = []

    html_refs = sum(check_html(path, root, errors) for path in HTML_FILES)
    css_refs = sum(check_css(path, root, errors) for path in CSS_FILES)
    check_config(root, errors)

    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        print(
            f"Site check failed with {len(errors)} error(s) "
            f"(checked {html_refs} HTML refs, {css_refs} CSS url refs).",
            file=sys.stderr,
        )
        return 1

    print(
        f"Site check passed: {html_refs} HTML ref(s), {css_refs} CSS url ref(s), "
        f"and {CONFIG_FILE} defaultLayout valid."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
