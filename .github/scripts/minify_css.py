#!/usr/bin/env python3
"""Safe CSS minifier for assets/style.css -> assets/style.min.css."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "assets" / "style.css"
DST = ROOT / "assets" / "style.min.css"


def minify_css(css: str) -> str:
    tokens = []
    i = 0
    n = len(css)
    while i < n:
        ch = css[i]
        # String literal
        if ch in ('"', "'"):
            quote = ch
            j = i + 1
            while j < n:
                if css[j] == "\\" and j + 1 < n:
                    j += 2
                    continue
                if css[j] == quote:
                    j += 1
                    break
                j += 1
            tokens.append(("str", css[i:j]))
            i = j
        # Comment
        elif ch == "/" and i + 1 < n and css[i + 1] == "*":
            end = css.find("*/", i + 2)
            i = n if end == -1 else end + 2
        # Whitespace
        elif ch.isspace():
            j = i + 1
            while j < n and css[j].isspace():
                j += 1
            tokens.append(("ws", " "))
            i = j
        else:
            j = i + 1
            while j < n and css[j] not in ('"', "'") and not css[j].isspace() and not (css[j] == "/" and j + 1 < n and css[j + 1] == "*"):
                j += 1
            tokens.append(("code", css[i:j]))
            i = j

    # Merge adjacent whitespace
    merged = []
    for kind, val in tokens:
        if kind == "ws":
            if not merged or merged[-1][0] == "ws":
                continue
        merged.append((kind, val))

    # Strip unnecessary whitespace around safe punctuation
    out = []
    for idx, (kind, val) in enumerate(merged):
        if kind == "ws":
            prev_ch = out[-1][-1] if out else ""
            next_tok = merged[idx + 1] if idx + 1 < len(merged) else None
            next_ch = next_tok[1][0] if next_tok else ""
            if not prev_ch or not next_ch:
                continue
            if prev_ch in "{};,:(" or next_ch in "{};,)":
                continue
        out.append(val)

    text = "".join(out)
    # Collapse spaces around specific safe punctuation across code chunks and drop ; before }
    # (Safe iterative pass outside strings using tokens)
    final_parts = []
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        if ch in ('"', "'"):
            quote = ch
            j = i + 1
            while j < n:
                if text[j] == "\\" and j + 1 < n:
                    j += 2
                    continue
                if text[j] == quote:
                    j += 1
                    break
                j += 1
            final_parts.append(text[i:j])
            i = j
            continue
        if ch == ";" and i + 1 < n and text[i + 1] == "}":
            i += 1
            continue
        final_parts.append(ch)
        i += 1

    return "".join(final_parts).strip() + "\n"


def main() -> int:
    raw = SRC.read_text(encoding="utf-8")
    minified = minify_css(raw)

    # Sanity checks: balanced braces outside strings/comments
    braces = 0
    parens = 0
    i = 0
    n = len(minified)
    while i < n:
        ch = minified[i]
        if ch in ('"', "'"):
            q = ch
            i += 1
            while i < n:
                if minified[i] == "\\" and i + 1 < n:
                    i += 2
                    continue
                if minified[i] == q:
                    i += 1
                    break
                i += 1
            continue
        if ch == "{":
            braces += 1
        elif ch == "}":
            braces -= 1
        elif ch == "(":
            parens += 1
        elif ch == ")":
            parens -= 1
        i += 1

    if braces != 0 or parens != 0:
        print(f"ERROR: unbalanced CSS delimiters (braces={braces}, parens={parens})", file=sys.stderr)
        return 1

    DST.write_text(minified, encoding="utf-8")
    raw_kb = len(raw.encode("utf-8")) / 1024
    min_kb = len(minified.encode("utf-8")) / 1024
    saved = (1 - min_kb / raw_kb) * 100
    print(f"Minified {SRC.name} ({raw_kb:.1f} KB) -> {DST.name} ({min_kb:.1f} KB), saved {saved:.1f}%")
    return 0


if __name__ == "__main__":
    sys.exit(main())
