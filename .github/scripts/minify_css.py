#!/usr/bin/env python3
"""
Lossless CSS Minifier & Drift Checker for carloslucas.de.
Discovers every assets/*.css (excluding *.min.css) and produces/checks assets/<stem>.min.css.

Usage:
    python3 .github/scripts/minify_css.py           # Build all assets/*.min.css
    python3 .github/scripts/minify_css.py --check   # Verify zero drift (exit 1 on mismatch)
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "assets"


def minify_css(css: str) -> str:
    tokens: list[str] = []
    i = 0
    n = len(css)

    # 1. Strip /* ... */ comments while preserving "...", '...', and url(...) verbatim.
    out: list[str] = []
    while i < n:
        ch = css[i]
        if ch == "/" and i + 1 < n and css[i + 1] == "*":
            end = css.find("*/", i + 2)
            if end == -1:
                raise ValueError("Unterminated CSS comment")
            i = end + 2
            continue
        if ch in ('"', "'"):
            q = ch
            j = i + 1
            while j < n:
                if css[j] == "\\" and j + 1 < n:
                    j += 2
                    continue
                if css[j] == q:
                    j += 1
                    break
                j += 1
            idx = len(tokens)
            tokens.append(css[i:j])
            out.append(f"__CSS_TOK_{idx}__")
            i = j
            continue
        out.append(ch)
        i += 1

    text = "".join(out)

    # 2. Collapse whitespace safely
    text = re.sub(r"[ \t\r\n\f]+", " ", text)
    text = re.sub(r"\s*([{};,])\s*", r"\1", text)
    text = text.replace(";}", "}")

    # Strip spaces after ':' in declarations (safe when not preceded by selector space).
    # We apply declaration ':' compression only when ':' is after '{' or ';' at property position:
    text = re.sub(r"([;{][a-zA-Z-]+)\s*:\s*", r"\1:", text)
    # Strip spaces around '>' and '~' and '+' combinators? Preserve '+' inside calc(), strip around '>' only when outside calc
    text = re.sub(r"\s*>\s*", ">", text)
    text = re.sub(r"\(\s+", "(", text)
    text = re.sub(r"\s+\)", ")", text)

    # Clean leading/trailing whitespace
    text = text.strip()

    # Restore tokens
    for idx, val in enumerate(tokens):
        text = text.replace(f"__CSS_TOK_{idx}__", val)

    # Verify balanced braces & parens outside strings/comments
    check_text = re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'', "", text)
    depth = 0
    for ch in check_text:
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                raise ValueError("Unbalanced '}' after minification")
    if depth != 0:
        raise ValueError(f"Unbalanced '{{' after minification (depth={depth})")

    return text + "\n"


def iter_source_stylesheets(assets_dir: Path = ASSETS) -> list[Path]:
    return sorted(
        p for p in assets_dir.glob("*.css")
        if not p.name.endswith(".min.css")
    )


def check_all(assets_dir: Path = ASSETS) -> list[str]:
    drifts: list[str] = []
    for src in iter_source_stylesheets(assets_dir):
        min_path = assets_dir / f"{src.stem}.min.css"
        expected = minify_css(src.read_text(encoding="utf-8"))
        if not min_path.is_file():
            drifts.append(f"MISSING_MIN_CSS: assets/{min_path.name} missing for assets/{src.name}")
            continue
        actual = min_path.read_text(encoding="utf-8")
        if actual != expected:
            drifts.append(
                f"CSS_MIN_DRIFT: assets/{min_path.name} is out of date vs assets/{src.name} "
                "(run `python3 .github/scripts/minify_css.py`)"
            )
    return drifts


def main() -> int:
    parser = argparse.ArgumentParser(description="Minify all assets/*.css into assets/*.min.css")
    parser.add_argument("--check", action="store_true", help="Verify .min.css files match source .css")
    args = parser.parse_args()

    sources = iter_source_stylesheets(ASSETS)
    if not sources:
        print("No source CSS files found under assets/", file=sys.stderr)
        return 1

    if args.check:
        drifts = check_all(ASSETS)
        if drifts:
            for d in drifts:
                print("ERROR:", d, file=sys.stderr)
            return 1
        print(f"CSS Minify Check: {len(sources)} stylesheets in sync (0 drifts).")
        return 0

    for src in sources:
        min_path = ASSETS / f"{src.stem}.min.css"
        raw = src.read_text(encoding="utf-8")
        minified = minify_css(raw)
        min_path.write_text(minified, encoding="utf-8")
        raw_b = len(raw.encode("utf-8"))
        min_b = len(minified.encode("utf-8"))
        pct = 100.0 * (1.0 - min_b / max(raw_b, 1))
        print(f"  assets/{src.name:22s} {raw_b:7d} B -> assets/{min_path.name:26s} {min_b:7d} B (-{pct:.1f}%)")

    return 0


if __name__ == "__main__":
    sys.exit(main())
