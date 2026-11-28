#!/usr/bin/env python3
"""Render Mermaid code blocks from Markdown files into PNGs in docs/diagrams/."""

from __future__ import annotations

import pathlib
import re
import sys
import urllib.request

MERMAID_BLOCK_RE = re.compile(
    r"<!--\s*diagram:\s*([a-zA-Z0-9_-]+)\s*-->.*?```mermaid\n(.*?)```",
    re.DOTALL,
)


def render_png(mermaid_code: str, out_path: pathlib.Path) -> None:
    req = urllib.request.Request(
        "https://kroki.io/mermaid/png",
        data=mermaid_code.encode("utf-8"),
        headers={"Content-Type": "text/plain", "User-Agent": "cltdatabro-docs/1.0"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise RuntimeError(f"Invalid PNG response for {out_path}")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(data)
    print(f"Generated {out_path} ({len(data)} bytes)")


def main() -> int:
    repo_root = pathlib.Path(__file__).resolve().parents[2]
    diagrams_dir = repo_root / "docs" / "diagrams"
    md_files = [repo_root / "README.md", *sorted((repo_root / "docs").rglob("*.md"))]

    rendered = 0
    for md_file in md_files:
        if not md_file.exists():
            continue
        text = md_file.read_text(encoding="utf-8")
        for name, code in MERMAID_BLOCK_RE.findall(text):
            render_png(code.strip() + "\n", diagrams_dir / f"{name}.png")
            rendered += 1

    print(f"Done. Rendered {rendered} diagram(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
