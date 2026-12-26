#!/usr/bin/env python3
"""UI microcopy, anti-calque, formality & markup hygiene checker (EN-GB, DE, ES-ES, PT-PT, LT).

Modes:
  --all   Audit all 533 HTML files and shared UI JS files; exits 1 on violations.
  --diff  Extract newly added visible UI strings from git diff / git diff --cached
          grouped by language for fast human / copy-editor Lektorat before commit.
"""
from __future__ import annotations

import html
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

UI_JS_FILES = [
    "assets/article-share.js",
    "assets/article-ux.js",
    "assets/tool-companion.js",
    "assets/news-hub.js",
    "assets/cert-directory.js",
    "assets/methods-day7-charts.js",
]

LANG_CALQUES = {
    "de": re.compile(
        r"(?:"
        r"\bruhige[nsr]?\s+(?:updates?|schritte[n]?|briefings?|newsletter|mails?|e-mails?|hinweise?|meldungen?)\b"
        r"|\bmacht(?:e|en)?\s+(?:durchaus\s+|völlig\s+|total\s+|echt\s+|keinen?\s+)?sinn\b"
        r"|\bam\s+ende\s+des\s+tages\b"
        r"|\boffline\s+nehmen\b"
        r"|\bich\s+höre\s+(?:dich|sie)\b"
        r"|\b(?:aufs|auf\s+das)\s+nächste\s+level\b"
        r"|\bspielveränderer\b"
        r"|\bentfessl\w*"
        r"|\b(?:wenig\s+rauschen|ohne\s+rauschen|rauscharme[nsr]?)\b"
        r"|\binklusive\s+dem\b"
        r")",
        re.I,
    ),
    "en": re.compile(
        r"(?:"
        r"\blow[\s-]noise\s+updates?\b"
        r"|\bquiet\s+updates?\b"
        r"|\bin\s+3\s+calm\s+steps\b"
        r"|\bfrictionless\b"
        r"|\bunlock\s+your\b"
        r"|\belevate\s+your\b"
        r"|\bsupercharge\s+your\b"
        r"|\bgame[\s-]changer\b"
        r"|\bat\s+the\s+end\s+of\s+the\s+day\b"
        r"|\bTrademarks\s*(?:&|&amp;)\s*Licenses\b"
        r")",
        re.I,
    ),
    "es": re.compile(
        r"(?:"
        r"\bavisos?\s+sin\s+ruido\b"
        r"|\bhace\s+sentido\b"
        r"|\bal\s+final\s+del\s+día\b"
        r"|\bsin\s+fricción\b"
        r"|\bdesbloquea\s+tu\b"
        r")",
        re.I,
    ),
    "pt": re.compile(
        r"(?:"
        r"\bavisos?\s+sem\s+ruído\b"
        r"|\bsem\s+fricção\b"
        r"|\bno\s+final\s+do\s+dia\b"
        r"|\bfora\s+das\s+TI\b"
        r"|\b(?:escopo|equipe|equipes|planejamento|celular|celulares|usuário|usuários|você|vocês|trabalhando|fazendo|mostrando|gerenciando|banheiro|ônibus|café\s+da\s+manhã)\b"
        r")",
        re.I,
    ),
    "lt": re.compile(
        r"(?:"
        r"\bbe\s+triukšmo\s+(?:naujien|atnaujin)\w*"
        r"|\bdaro\s+prasmę\b"
        r")",
        re.I,
    ),
}

LT_FORMAL_JUS_RE = re.compile(
    r"\b(?:Pradėkite|pasirinkite|Raskite|Atsakykite|peržiūrėkite|Gaukite|"
    r"prenumeruokite|Sekite|Pakeiskite|Sujunkite|Apskaičiuokite|Išlaikykite|"
    r"Karpykite|Apkarpykite|Sumažinkite|Tikrinkite|Paverskite|ištraukite|"
    r"nusiųskite|Braižykite|Naudokite|Sutelkite|Išeikite|Pavargote|Išbandykite|"
    r"junkite|šviesinkite|valykite|jūsų)\b"
)

LT_FORMAL_UI_FILES = {
    "assets/article-share.js",
    "assets/article-ux.js",
    "assets/tool-companion.js",
    "lt/scrum-news/index.html",
    "scrum-tools/index.html",
}

RAW_MD_BOLD_RE = re.compile(r"\*\*[^*\n]{2,60}\*\*")
RAW_MD_LINK_RE = re.compile(r"\[[^\]\n]{2,50}\]\(https?://[^)\s]+\)")
BROKEN_ENTITY_RE = re.compile(
    r"&(?:amp|ndash|mdash|middot|rarr|larr|times|nbsp|ldquo|rdquo|lsquo|rsquo)(?![;\w])"
)
JS_UNICODE_ESC_RE = re.compile(r"\\u([0-9a-fA-F]{4})")
STRIP_BLOCKS_RE = re.compile(r"<(script|style|code|pre)\b.*?</\1>", re.S | re.I)
STRIP_TAGS_RE = re.compile(r"<[^>]+>")


def _decode_js_escapes(text: str) -> str:
    return JS_UNICODE_ESC_RE.sub(lambda m: chr(int(m.group(1), 16)), text)


def _html_lang_for_rel(rel: str) -> str | None:
    if rel.startswith("de/"):
        return "de"
    if rel.startswith("es/"):
        return "es"
    if rel.startswith("pt/"):
        return "pt"
    if rel.startswith("lt/"):
        return "lt"
    if rel.startswith("scrum-tools/"):
        return None  # multilingual inline JS; handled separately
    if rel in ("imprint.html", "privacy.html"):
        return None
    return "en"


def _check_js_i18n(rel: str, txt: str, errors: list[str]) -> None:
    decoded = _decode_js_escapes(txt)
    lines = decoded.splitlines()
    active_lang: str | None = None
    brace_depth = 0
    lang_depth: int | None = None

    for lineno, line in enumerate(lines, 1):
        stripped = line.strip()
        if stripped.startswith("//") or stripped.startswith("*"):
            continue

        # Track top-level/nested language dictionary blocks: "  de: {"
        m_block = re.match(r"""^['"]?(en|de|es|pt|lt)['"]?\s*:\s*\{""", stripped)
        if m_block:
            active_lang = m_block.group(1)
            lang_depth = brace_depth

        # Check single-line language entries: "  de: '...',"
        m_inline = re.match(r"""^['"]?(en|de|es|pt|lt)['"]?\s*:\s*['"`](.*)['"`]\s*,?\s*$""", stripped)
        if m_inline:
            lg, val = m_inline.group(1), m_inline.group(2)
            rx = LANG_CALQUES.get(lg)
            if rx:
                m = rx.search(val)
                if m:
                    errors.append(f"UI_COPY_CALQUE: {rel}:{lineno} [{lg}] '{m.group(0)}'")
            if lg == "lt" and rel in LT_FORMAL_UI_FILES:
                mf = LT_FORMAL_JUS_RE.search(val)
                if mf:
                    errors.append(f"LT_FORMAL_JUS: {rel}:{lineno} [lt] '{mf.group(0)}' (use informal 'tu' form)")
        elif active_lang:
            rx = LANG_CALQUES.get(active_lang)
            if rx and not stripped.startswith(("href", "guide", "rssHref", "sheetHref")):
                # Only scan quoted string values inside language block
                for qs in re.findall(r"""['"]([^'"]+)['"]""", stripped):
                    if qs.startswith(("/", "http")):
                        continue
                    m = rx.search(qs)
                    if m:
                        errors.append(f"UI_COPY_CALQUE: {rel}:{lineno} [{active_lang}] '{m.group(0)}'")
                    if active_lang == "lt" and rel in LT_FORMAL_UI_FILES:
                        mf = LT_FORMAL_JUS_RE.search(qs)
                        if mf:
                            errors.append(f"LT_FORMAL_JUS: {rel}:{lineno} [lt] '{mf.group(0)}' (use informal 'tu' form)")

        brace_depth += stripped.count("{") - stripped.count("}")
        if lang_depth is not None and brace_depth <= lang_depth and not m_block:
            active_lang = None
            lang_depth = None


def run_all_checks(root: Path = ROOT) -> list[str]:
    """Return list of error strings across all HTML files and shared UI JS files."""
    errors: list[str] = []

    for fp in sorted(root.rglob("*.html")):
        if ".git" in fp.parts:
            continue
        rel = fp.relative_to(root).as_posix()
        txt = fp.read_text(encoding="utf-8", errors="ignore")

        clean = STRIP_BLOCKS_RE.sub(" ", txt)
        if "-&gt;" in clean:
            errors.append(f"ASCII_ARROW: {rel} contains literal '-&gt;' in visible HTML (use '&rarr;' or '→').")

        vis = html.unescape(re.sub(r"\s+", " ", STRIP_TAGS_RE.sub(" ", clean)))
        for rx, code in (
            (RAW_MD_BOLD_RE, "RAW_MD_BOLD"),
            (RAW_MD_LINK_RE, "RAW_MD_LINK"),
        ):
            m = rx.search(vis)
            if m:
                errors.append(f"{code}: {rel} leaks raw markdown '{m.group(0)}'.")

        # Broken entity check operates on raw HTML (before unescape)
        m_ent = BROKEN_ENTITY_RE.search(STRIP_TAGS_RE.sub(" ", clean))
        if m_ent:
            errors.append(f"BROKEN_ENTITY: {rel} has incomplete entity '{m_ent.group(0)}'.")

        lang = _html_lang_for_rel(rel)
        if lang and not (lang == "pt" and "/brasil/" in rel):
            rx = LANG_CALQUES[lang]
            m = rx.search(vis)
            if m:
                errors.append(f"UI_COPY_CALQUE: {rel} [{lang}] '{m.group(0)}'.")

        if rel in LT_FORMAL_UI_FILES and rel.endswith(".html"):
            if rel == "lt/scrum-news/index.html":
                m_rail = re.search(r'<section class="nh-start-rail".*?</section>', txt, re.S)
                if m_rail:
                    rail_vis = html.unescape(STRIP_TAGS_RE.sub(" ", m_rail.group(0)))
                    mf = LT_FORMAL_JUS_RE.search(rail_vis)
                    if mf:
                        errors.append(f"LT_FORMAL_JUS: {rel} [lt] '{mf.group(0)}' (use informal 'tu' form)")
            elif rel == "scrum-tools/index.html":
                # Check LT inline JS block inside tools hub
                for m_scr in re.finditer(r"<script\b[^>]*>(.*?)</script>", txt, re.S | re.I):
                    _check_js_i18n(rel, m_scr.group(1), errors)

    for rel in UI_JS_FILES:
        fp = root / rel
        if fp.is_file():
            _check_js_i18n(rel, fp.read_text(encoding="utf-8", errors="ignore"), errors)

    return errors


def _print_diff_review() -> int:
    chunks = []
    for args in (["git", "diff", "-U0"], ["git", "diff", "--cached", "-U0"]):
        res = subprocess.run(args, cwd=ROOT, capture_output=True, text=True, check=False)
        if res.stdout:
            chunks.append(res.stdout)
    diff_txt = "\n".join(chunks)
    if not diff_txt.strip():
        print("No unstaged or staged diff found.")
        return 0

    ui_tag_re = re.compile(
        r"<(?:h[1-4]|button|summary|label|a|span)\b[^>]*>(.*?)</(?:h[1-4]|button|summary|label|a|span)>",
        re.I,
    )
    js_str_re = re.compile(r"""^['"]?(en|de|es|pt|lt)['"]?\s*:\s*['"]([^'"]{3,220})['"]""")

    grouped: dict[str, list[str]] = {"de": [], "en": [], "es": [], "pt": [], "lt": [], "other": []}
    cur_file = ""
    seen: set[tuple[str, str]] = set()

    for line in diff_txt.splitlines():
        if line.startswith("+++ b/"):
            cur_file = line[6:].strip()
            continue
        if not line.startswith("+") or line.startswith("+++"):
            continue
        content = line[1:].strip()
        if not content:
            continue

        if cur_file.endswith(".js") or cur_file.endswith(".py"):
            m = js_str_re.match(_decode_js_escapes(content))
            if m:
                lg, val = m.group(1), m.group(2)
                if not val.startswith(("/", "http")):
                    key = (lg, val)
                    if key not in seen:
                        seen.add(key)
                        grouped[lg].append(f"[{cur_file}] {val}")
        elif cur_file.endswith(".html"):
            lg = _html_lang_for_rel(cur_file) or "other"
            for m in ui_tag_re.finditer(content):
                txt = html.unescape(re.sub(r"\s+", " ", STRIP_TAGS_RE.sub(" ", m.group(1)))).strip()
                if len(txt) >= 3 and not txt.startswith(("http", "/")):
                    key = (lg, txt)
                    if key not in seen:
                        seen.add(key)
                        grouped[lg].append(f"[{cur_file}] {txt}")

    print("=== UI COPY DIFF REVIEW (NEW/CHANGED VISIBLE STRINGS) ===")
    total = 0
    for lg in ("de", "en", "es", "pt", "lt", "other"):
        items = grouped[lg]
        if not items:
            continue
        total += len(items)
        print(f"\n[{lg.upper()}] ({len(items)} strings)")
        for item in items[:60]:
            print(f"  - {item}")
        if len(items) > 60:
            print(f"  ... (+{len(items) - 60} more)")
    if total == 0:
        print("(No new visible UI text strings in diff.)")
    return 0


def main() -> int:
    if "--diff" in sys.argv:
        return _print_diff_review()
    errors = run_all_checks(ROOT)
    if errors:
        print(f"UI Copy Check FAILED: {len(errors)} issue(s) found:")
        for err in errors:
            print("  ERROR:", err)
        return 1
    print("UI Copy Check PASSED: 0 calques, 0 formality mismatches, 0 ASCII arrows, 0 markup leaks.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
