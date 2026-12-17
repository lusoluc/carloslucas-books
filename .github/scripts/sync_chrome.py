#!/usr/bin/env python3
"""
Unified Chrome (5-Link Top-Nav & Footer) Synchronizer & Checker for carloslucas.de.

Ensures every HTML page across EN, DE, ES, PT, and LT displays the unified
5-link primary navigation (Book | Tools | News | Certifications | Cheat Sheet)
and synchronized Certifications footer link.

Usage:
    python3 .github/scripts/sync_chrome.py           # Sync all HTML pages in-place
    python3 .github/scripts/sync_chrome.py --check   # Verify 100% parity (exit 1 on drift)
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

CHROME = {
    "en": {
        "certs_href": "/scrum-certifications/",
        "nav_label": "Certifications",
        "footer_label": "Scrum Certifications",
        "news_href": "/scrum-news/",
    },
    "de": {
        "certs_href": "/de/scrum-zertifikate/",
        "nav_label": "Zertifikate",
        "footer_label": "Scrum-Zertifikate",
        "news_href": "/de/scrum-news/",
    },
    "es": {
        "certs_href": "/es/certificaciones-scrum/",
        "nav_label": "Certificaciones",
        "footer_label": "Certificaciones Scrum",
        "news_href": "/es/scrum-news/",
    },
    "pt": {
        "certs_href": "/pt/certificacoes-scrum/",
        "nav_label": "Certificações",
        "footer_label": "Certificações Scrum",
        "news_href": "/pt/scrum-news/",
    },
    "lt": {
        "certs_href": "/lt/scrum-sertifikatai/",
        "nav_label": "Sertifikatai",
        "footer_label": "Scrum sertifikatai",
        "news_href": "/lt/scrum-news/",
    },
}


def detect_lang(rel: str) -> str:
    for prefix in ("de/", "es/", "pt/", "lt/"):
        if rel.startswith(prefix):
            return prefix.rstrip("/")
    return "en"


def sync_page(rel: str, html: str) -> str:
    lang = detect_lang(rel)
    cfg = CHROME[lang]
    certs_href = cfg["certs_href"]
    is_tool = rel.startswith("scrum-tools/")

    # 1. Sync .site-nav (insert certs link immediately before .nav-cta)
    m_nav = re.search(r'(<nav\s+class="site-nav"[^>]*>)(.*?)(</nav>)', html, re.S)
    if not m_nav:
        raise ValueError(f"{rel}: missing <nav class=\"site-nav\">")
    nav_open, nav_body, nav_close = m_nav.groups()
    if f'href="{certs_href}"' not in nav_body:
        id_attr = ' id="nav-certs"' if is_tool else ""
        # Detect indentation before nav-cta anchor
        m_cta = re.search(r'([ \t]*)(<a\b[^>]*class="nav-cta"[^>]*>)', nav_body)
        if not m_cta:
            raise ValueError(f"{rel}: missing .nav-cta inside .site-nav")
        indent = m_cta.group(1) or "\n          "
        new_link = f'<a href="{certs_href}"{id_attr}>{cfg["nav_label"]}</a>'
        nav_body = (
            nav_body[: m_cta.start()]
            + indent
            + new_link
            + "\n"
            + indent.lstrip("\n")
            + m_cta.group(2)
            + nav_body[m_cta.end() :]
        )
        html = html[: m_nav.start()] + nav_open + nav_body + nav_close + html[m_nav.end() :]
    elif is_tool and 'id="nav-certs"' not in nav_body:
        nav_body = nav_body.replace(f'<a href="{certs_href}"', f'<a href="{certs_href}" id="nav-certs"', 1)
        html = html[: m_nav.start()] + nav_open + nav_body + nav_close + html[m_nav.end() :]

    # 2. Sync .footer-links (insert certs link right after localized news link)
    m_ftr = re.search(r'(<div\s+class="footer-links">)(.*?)(</div>)', html, re.S)
    if not m_ftr:
        raise ValueError(f"{rel}: missing <div class=\"footer-links\">")
    ftr_open, ftr_body, ftr_close = m_ftr.groups()
    if f'href="{certs_href}"' not in ftr_body:
        id_attr = ' id="footer-certs-link"' if is_tool else ""
        m_news = re.search(
            rf'([ \t]*)(<a\b[^>]*href="{re.escape(cfg["news_href"])}"[^>]*>.*?</a>)',
            ftr_body,
            re.S,
        )
        if not m_news:
            raise ValueError(f"{rel}: missing news href {cfg['news_href']} inside .footer-links")
        indent = m_news.group(1) or "\n          "
        new_ftr_link = f'<a href="{certs_href}"{id_attr}>{cfg["footer_label"]}</a>'
        ftr_body = (
            ftr_body[: m_news.end()]
            + "\n"
            + indent.lstrip("\n")
            + new_ftr_link
            + ftr_body[m_news.end() :]
        )
        html = html[: m_ftr.start()] + ftr_open + ftr_body + ftr_close + html[m_ftr.end() :]
    elif is_tool and 'id="footer-certs-link"' not in ftr_body:
        ftr_body = ftr_body.replace(f'<a href="{certs_href}"', f'<a href="{certs_href}" id="footer-certs-link"', 1)
        html = html[: m_ftr.start()] + ftr_open + ftr_body + ftr_close + html[m_ftr.end() :]

    return html


def check_page(rel: str, html: str) -> tuple[str | None, str | None]:
    lang = detect_lang(rel)
    cfg = CHROME[lang]
    certs_href = cfg["certs_href"]

    nav_err = None
    ftr_err = None

    m_nav = re.search(r'<nav\s+class="site-nav"[^>]*>(.*?)</nav>', html, re.S)
    if not m_nav:
        nav_err = f"CHROME_NAV_DRIFT: {rel} missing .site-nav"
    else:
        nav_body = m_nav.group(1)
        nav_links = re.findall(r"<a\b", nav_body)
        if len(nav_links) < 5 or f'href="{certs_href}"' not in nav_body:
            nav_err = f"CHROME_NAV_DRIFT: {rel} .site-nav missing 5-link parity or '{certs_href}'"

    m_ftr = re.search(r'<div\s+class="footer-links">(.*?)</div>', html, re.S)
    if not m_ftr:
        ftr_err = f"CHROME_FOOTER_DRIFT: {rel} missing .footer-links"
    else:
        if f'href="{certs_href}"' not in m_ftr.group(1):
            ftr_err = f"CHROME_FOOTER_DRIFT: {rel} .footer-links missing '{certs_href}'"

    return nav_err, ftr_err


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync or check unified 5-link nav and footer across all HTML files.")
    parser.add_argument("--check", action="store_true", help="Verify 100% nav & footer parity without modifying files")
    args = parser.parse_args()

    html_files = sorted(p for p in ROOT.rglob("*.html") if ".github" not in p.parts)
    if args.check:
        errors: list[str] = []
        for p in html_files:
            rel = p.relative_to(ROOT).as_posix()
            txt = p.read_text(encoding="utf-8")
            ne, fe = check_page(rel, txt)
            if ne:
                errors.append(ne)
            if fe:
                errors.append(fe)
        if errors:
            for e in errors[:25]:
                print("ERROR:", e, file=sys.stderr)
            if len(errors) > 25:
                print(f"... and {len(errors) - 25} more", file=sys.stderr)
            return 1
        print(f"Chrome Check: {len(html_files)}/{len(html_files)} HTML pages have unified 5-link nav & footer.")
        return 0

    changed = 0
    for p in html_files:
        rel = p.relative_to(ROOT).as_posix()
        orig = p.read_text(encoding="utf-8")
        updated = sync_page(rel, orig)
        if updated != orig:
            p.write_text(updated, encoding="utf-8")
            changed += 1
    print(f"Chrome Sync complete: updated {changed}/{len(html_files)} HTML files.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
