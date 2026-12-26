#!/usr/bin/env python3
"""
Builds 5-language RSS 2.0 feeds for Scrum Beyond IT (carloslucas.de):
  - feed.xml      (EN-GB)
  - de/feed.xml   (DE)
  - es/feed.xml   (ES-ES)
  - pt/feed.xml   (PT-PT)
  - lt/feed.xml   (LT)

Usage:
    python3 -B .github/scripts/build_feeds.py
"""
from __future__ import annotations

import html as html_mod
import json
import re
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

ROOT = Path(__file__).resolve().parents[2]
DOMAIN = "https://carloslucas.de"

CHANNELS = {
    "en": {
        "out": "feed.xml",
        "news_dir": "scrum-news",
        "hub_url": f"{DOMAIN}/scrum-news/",
        "self_url": f"{DOMAIN}/feed.xml",
        "lang": "en-gb",
        "title": "Scrum Beyond IT – News & Field Blueprints | Carlos Lucas",
        "description": "Practical field blueprints, plain-English guides, and tool briefings for non-IT teams applying Scrum outside software development.",
    },
    "de": {
        "out": "de/feed.xml",
        "news_dir": "de/scrum-news",
        "hub_url": f"{DOMAIN}/de/scrum-news/",
        "self_url": f"{DOMAIN}/de/feed.xml",
        "lang": "de",
        "title": "Scrum außerhalb der IT – News & Praxisleitfäden | Carlos Lucas",
        "description": "Konkrete Praxisleitfäden, Klartext-Übersichten und kompakte Einordnungen für Fachabteilungen und Teams außerhalb der Softwareentwicklung.",
    },
    "es": {
        "out": "es/feed.xml",
        "news_dir": "es/scrum-news",
        "hub_url": f"{DOMAIN}/es/scrum-news/",
        "self_url": f"{DOMAIN}/es/feed.xml",
        "lang": "es-es",
        "title": "Scrum fuera de TI – Noticias y Guías Prácticas | Carlos Lucas",
        "description": "Guías prácticas de campo, explicaciones sin jerga y herramientas gratuitas para equipos que aplican Scrum fuera del desarrollo de software.",
    },
    "pt": {
        "out": "pt/feed.xml",
        "news_dir": "pt/scrum-news",
        "hub_url": f"{DOMAIN}/pt/scrum-news/",
        "self_url": f"{DOMAIN}/pt/feed.xml",
        "lang": "pt-pt",
        "title": "Scrum fora das TI – Notícias e Guias Práticos | Carlos Lucas",
        "description": "Guias práticos, explicações em linguagem simples e ferramentas gratuitas para equipas que aplicam Scrum fora da engenharia de software.",
    },
    "lt": {
        "out": "lt/feed.xml",
        "news_dir": "lt/scrum-news",
        "hub_url": f"{DOMAIN}/lt/scrum-news/",
        "self_url": f"{DOMAIN}/lt/feed.xml",
        "lang": "lt",
        "title": "Scrum už IT ribų – Naujienos ir praktiniai gidai | Carlos Lucas",
        "description": "Praktiniai vadovai, aiškūs paaiškinimai be žargono ir nemokami įrankiai verslo komandoms, taikančioms Scrum už programavimo ribų.",
    },
}


def strip_tags(raw: str) -> str:
    txt = re.sub(r"<[^>]+>", " ", raw)
    txt = html_mod.unescape(txt)
    txt = txt.replace("\u2014", " - ")
    return re.sub(r"\s+", " ", txt).strip()


def parse_iso_date(raw: str) -> datetime:
    clean = (raw or "").strip()[:10]
    try:
        dt = datetime.strptime(clean, "%Y-%m-%d")
        return dt.replace(hour=9, minute=0, second=0, tzinfo=timezone.utc)
    except ValueError:
        return datetime(2026, 12, 1, 9, 0, 0, tzinfo=timezone.utc)


def extract_article_meta(html_path: Path) -> dict:
    text = html_path.read_text(encoding="utf-8")

    can_m = re.search(r'<link[^>]+rel="canonical"[^>]+href="([^"]+)"', text, re.I)
    url = can_m.group(1).strip() if can_m else ""

    h1_m = re.search(r"<h1[^>]*>(.*?)</h1>", text, re.S | re.I)
    title_m = re.search(r"<title[^>]*>(.*?)</title>", text, re.S | re.I)
    title = strip_tags(h1_m.group(1)) if h1_m else strip_tags(title_m.group(1) if title_m else html_path.parent.name)
    title = re.sub(r"\s*\|\s*Carlos Lucas\s*$", "", title)

    desc_m = re.search(r'<meta[^>]+name="description"[^>]+content="([^"]*)"', text, re.I)
    desc = strip_tags(desc_m.group(1)) if desc_m else ""

    date_str = ""
    for pat in (
        r'"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})"',
        r'<meta[^>]+property="article:published_time"[^>]+content="(\d{4}-\d{2}-\d{2})',
        r'<meta[^>]+name="date"[^>]+content="(\d{4}-\d{2}-\d{2})"',
    ):
        dm = re.search(pat, text, re.I)
        if dm:
            date_str = dm.group(1)
            break

    eyebrow_m = re.search(r'<span\s+class="eyebrow"[^>]*>(.*?)</span>', text, re.S | re.I)
    category = strip_tags(eyebrow_m.group(1)) if eyebrow_m else "Scrum Beyond IT"

    return {
        "title": title,
        "url": url,
        "description": desc,
        "date_str": date_str or "2026-12-01",
        "dt": parse_iso_date(date_str),
        "category": category,
    }


def extract_hub_order(hub_html: Path) -> dict[str, int]:
    """Use the chronological archive list in scrum-news/index.html as tie-breaker."""
    order: dict[str, int] = {}
    if not hub_html.is_file():
        return order
    text = hub_html.read_text(encoding="utf-8")
    m = re.search(r'<ol\s+class="nh-archive-list">(.*?)</ol>', text, re.S)
    if not m:
        return order
    for idx, href in enumerate(re.findall(r'href="([^"]+)"', m.group(1))):
        norm = DOMAIN + href if href.startswith("/") else href
        order[norm] = idx
    return order


def build_feed(lang_code: str, cfg: dict) -> tuple[Path, int]:
    news_root = ROOT / cfg["news_dir"]
    hub_order = extract_hub_order(news_root / "index.html")
    items = []
    for art_html in sorted(news_root.glob("*/index.html")):
        meta = extract_article_meta(art_html)
        if not meta["url"]:
            continue
        meta["rank"] = hub_order.get(meta["url"], 999)
        items.append(meta)

    items.sort(key=lambda x: (-int(x["dt"].timestamp()), x["rank"], x["url"]))

    latest_dt = items[0]["dt"] if items else datetime(2026, 12, 25, 9, 0, 0, tzinfo=timezone.utc)

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "  <channel>",
        f"    <title>{xml_escape(cfg['title'])}</title>",
        f"    <link>{xml_escape(cfg['hub_url'])}</link>",
        f"    <description>{xml_escape(cfg['description'])}</description>",
        f"    <language>{xml_escape(cfg['lang'])}</language>",
        f"    <lastBuildDate>{format_datetime(latest_dt)}</lastBuildDate>",
        f'    <atom:link href="{xml_escape(cfg["self_url"])}" rel="self" type="application/rss+xml"/>',
    ]

    for it in items:
        lines.extend(
            [
                "    <item>",
                f"      <title>{xml_escape(it['title'])}</title>",
                f"      <link>{xml_escape(it['url'])}</link>",
                f'      <guid isPermaLink="true">{xml_escape(it["url"])}</guid>',
                f"      <pubDate>{format_datetime(it['dt'])}</pubDate>",
                f"      <category>{xml_escape(it['category'])}</category>",
                f"      <description>{xml_escape(it['description'])}</description>",
                "    </item>",
            ]
        )

    lines.extend(["  </channel>", "</rss>", ""])
    xml_out = "\n".join(lines)
    assert "\u2014" not in xml_out, f"Em-dash found in {cfg['out']}"
    ET.fromstring(xml_out)

    out_path = ROOT / cfg["out"]
    out_path.write_text(xml_out, encoding="utf-8")
    return out_path, len(items)


def main() -> int:
    for lc, cfg in CHANNELS.items():
        p, n = build_feed(lc, cfg)
        print(f"  {lc}: wrote {p.relative_to(ROOT)} ({n} items)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
