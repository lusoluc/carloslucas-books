#!/usr/bin/env python3
"""
Builds all 290 Scrum Certification Provider Directory HTML pages across
5 languages (EN-GB, DE, ES-ES, PT-PT, LT) for carloslucas.de:
  - 5 Multi-Facet Hub Pages (/scrum-certifications/, /de/scrum-zertifikate/, ...)
  - 85 Country Guide Pages (17 target markets x 5 languages)
  - 200 Flagship Provider Deep-Dive Pages (40 flagship providers x 5 languages)

Zero cookies, zero ?lang=, zero inline CSS, zero SVG inside <main>,
zero em-dashes (\u2014), zero AggregateRating on third-party reviews.
"""
from __future__ import annotations

import json
import re
import sys
from html import escape, unescape
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
DOMAIN = "https://carloslucas.de"
DATA_PATH = ROOT / "data" / "cert-providers.json"
CSS_VER = "20261225b"
PUBLISH_DATE = "2026-12-17"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cert_country_guides import COUNTRIES, HUB_PATHS, NAV_LABELS, UI  # type: ignore

LANGS = ("en", "de", "es", "pt", "lt")


def pick_loc(val, lang: str):
    if val is None:
        return None
    if isinstance(val, dict):
        return val.get(lang) or val.get("en") or next(iter(val.values()), None)
    return val


def localized_nonflagship_summary(p: dict, lang: str, country_names: dict) -> str:
    s_dict = p.get("summary") or {}
    if isinstance(s_dict, dict) and s_dict.get(lang):
        return s_dict[lang]
    if lang == "en":
        return pick_loc(s_dict, "en") or ""

    cname = country_names.get(p["primaryCountry"], p["primaryCountry"])
    certs = ", ".join((p.get("certifications") or [])[:4])
    founded = p.get("foundedLabel") or ""
    funded = bool(p.get("publicFunding"))
    schemes = ", ".join((p.get("fundingSchemes") or [])[:2])
    name = p["name"]

    if lang == "de":
        since_part = f" (seit {founded})" if founded and founded[0].isdigit() else ""
        fund_part = f" Förderung möglich über {schemes}." if funded and schemes else ""
        return f"{name} in {cname}{since_part} schult unter anderem in {certs}.{fund_part}"
    if lang == "es":
        since_part = f" (desde {founded})" if founded and founded[0].isdigit() else ""
        fund_part = f" Financiación aplicable: {schemes}." if funded and schemes else ""
        return f"{name} en {cname}{since_part} ofrece preparación oficial para {certs}.{fund_part}"
    if lang == "pt":
        since_part = f" (desde {founded})" if founded and founded[0].isdigit() else ""
        fund_part = f" Apoio público aplicável: {schemes}." if funded and schemes else ""
        return f"{name} em {cname}{since_part} disponibiliza formação para {certs}.{fund_part}"
    if lang == "lt":
        since_part = f" (nuo {founded})" if founded and founded[0].isdigit() else ""
        fund_part = f" Galimas finansavimas: {schemes}." if funded and schemes else ""
        return f"{name} ({cname}{since_part}) rengia mokymus pagal {certs}.{fund_part}"
    return pick_loc(s_dict, "en") or ""


def tel_href(phone: str) -> str:
    clean = re.sub(r"[^+\d]", "", phone or "")
    return f"tel:{clean}"


def host_from_url(url: str) -> str:
    netloc = urlparse(url).netloc.lower()
    if netloc.startswith("www."):
        netloc = netloc[4:]
    return netloc or url


def country_names_map(lang: str) -> dict[str, str]:
    m = {c["code"]: c["names"][lang] for c in COUNTRIES}
    extra = {
        "NL": {"en": "Netherlands", "de": "Niederlande", "es": "Países Bajos", "pt": "Países Baixos", "lt": "Nyderlandai"},
        "GR": {"en": "Greece", "de": "Griechenland", "es": "Grecia", "pt": "Grécia", "lt": "Graikija"},
        "GLOBAL": {"en": "Global", "de": "Global", "es": "Global", "pt": "Global", "lt": "Global"},
    }
    for k, d in extra.items():
        m[k] = d[lang]
    return m


def build_ui_config_json(lang: str) -> str:
    u = UI[lang]
    c_map = country_names_map(lang)
    cfg = {
        "lang": lang,
        "hubPath": HUB_PATHS[lang],
        "hubAbsoluteUrl": DOMAIN + HUB_PATHS[lang],
        "jsonUrl": f"/assets/cert-providers-{lang}.min.json?v={CSS_VER}",
        "labels": {
            "types": u["types_js"],
            "tiers": u["tiers"],
            "renewals": u["renewals"],
            "countryNames": c_map,
            "freeBadge": u["free_badge"],
            "fundedBadge": u["funded_badge"],
            "tpWarnBadge": u["tp_warn_badge"],
            "tpWarnShort": u["tp_warn_short"],
            "tpLabel": "Trustpilot",
            "showingTpl": u["showing_tpl"],
            "colType": u["col_type"],
            "colFounded": u["col_founded"],
            "colCountry": u["col_country"],
            "colAddress": u["col_address"],
            "colPhone": u["col_phone"],
            "colWebsite": u["col_website"],
            "colCerts": u["col_certs"],
            "colPrice": u["col_price_js"],
            "colFunding": u["col_funding"],
            "colRenewal": u["col_renewal_js"],
            "colReviews": u["col_reviews"],
            "fundingNone": u["funding_none"],
            "onlineSupport": u["online_support"],
            "foundedPrefix": u["founded_prefix"],
            "compareAdd": u["compare_add"],
            "compareAdded": u["compare_added"],
            "compareSelected": u["compare_selected"],
            "compareNow": u["compare_now"],
            "compareModalTitle": u["compare_modal_title"],
            "openCompareHub": u["open_compare_hub"],
            "profileBtn": u["profile_btn"],
            "detailsBtn": u["details_btn"],
            "visitWebsite": u["visit_website"],
            "openFullProfile": u["open_full_profile"],
            "highlightsHeading": u["highlights_h"],
            "praisedHeading": u["praised_h"],
            "criticisedHeading": u["criticised_h"],
            "noDirectRating": u["no_direct_rating"],
            "asOf": u["as_of"],
            "criterion": u["criterion"],
            "remove": u["remove"],
            "shareAria": u["share_aria"],
            "shareLabel": u["share_label"],
            "shareCompareBtn": u["share_compare_btn"],
            "copySummary": u["copy_summary"],
            "summaryCopied": u["summary_copied"],
            "shareEmail": u["share_email"],
            "shareLink": u["share_link"],
            "shareCopied": u["share_copied"],
        },
    }
    return json.dumps(cfg, ensure_ascii=False)


def render_head(
    lang: str,
    title: str,
    meta_desc: str,
    canonical: str,
    alt_urls: dict[str, str],
    jsonld_obj,
    og_type: str = "website",
) -> str:
    nl = NAV_LABELS[lang]
    clean_desc = unescape(meta_desc)
    hreflangs = "\n".join(
        f'  <link rel="alternate" hreflang="{lc}" href="{escape(alt_urls[lc])}">'
        for lc in LANGS
    ) + f'\n  <link rel="alternate" hreflang="x-default" href="{escape(alt_urls["en"])}">'

    return f"""<!DOCTYPE html>
<html lang="{nl['html_lang']}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <meta name="description" content="{escape(clean_desc)}">
  <meta name="author" content="Carlos Lucas">
  <meta name="date" content="{PUBLISH_DATE}">
  <link rel="canonical" href="{escape(canonical)}">
{hreflangs}

  <meta property="og:type" content="{og_type}">
  <meta property="og:site_name" content="Carlos Lucas">
  <meta property="og:locale" content="{nl['og_locale']}">
  <meta property="og:url" content="{escape(canonical)}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{escape(clean_desc)}">
  <meta property="og:image" content="{DOMAIN}/assets/og-the-number-on-the-wall.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{title}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{escape(clean_desc)}">
  <meta name="twitter:image" content="{DOMAIN}/assets/og-the-number-on-the-wall.jpg">

  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/style.min.css?v={CSS_VER}">
  <link rel="stylesheet" href="/assets/cert-directory.min.css?v={CSS_VER}">

  <script type="application/ld+json">
{json.dumps(jsonld_obj, ensure_ascii=False, indent=2)}
  </script>
</head>"""


def render_header(lang: str, alt_paths: dict[str, str]) -> str:
    nl = NAV_LABELS[lang]
    lang_links = []
    for lc in LANGS:
        up = lc.upper()
        if lc == lang:
            lang_links.append(f'<span class="lang-current" aria-current="page">{up}</span>')
        else:
            lang_links.append(f'<a href="{escape(alt_paths[lc])}" lang="{lc}">{up}</a>')
    lang_html = "\n          ".join(lang_links)

    return f"""<body class="page-article cd-page">
  <a href="#main-content" class="skip-link">{escape(nl['skip'])}</a>

  <header class="site-header">
    <div class="container">
      <a href="{nl['home_href']}" class="brand">Carlos Lucas</a>
      <div class="header-right">
        <nav class="site-nav" aria-label="{escape(nl['nav_label'])}">
          <a href="{nl['home_href']}">{escape(nl['nav_book'])}</a>
          <a href="{nl['tools_href']}">{escape(nl['nav_tools'])}</a>
          <a href="{nl['news_href']}">{escape(nl['nav_news'])}</a>
          <a href="{HUB_PATHS[lang]}" aria-current="page">{escape(nl['nav_certs_short'])}</a>
          <a href="{nl['cta_href']}" class="nav-cta">{escape(nl['nav_cta'])}</a>
        </nav>
        <div class="header-lang" role="navigation" aria-label="{escape(nl['lang_label'])}">
          {lang_html}
        </div>
      </div>
    </div>
  </header>"""


def render_newcomer_callout(lang: str) -> str:
    u = UI[lang]
    nl = NAV_LABELS[lang]
    return f"""        <div class="cd-newcomer-box">
          <div class="cd-newcomer-copy">
            <strong>{escape(u['newcomer_title'])}</strong>
            <p>{escape(u['newcomer_body'])}</p>
          </div>
          <div class="cd-newcomer-actions">
            <a href="{nl['plain_href']}" class="cd-btn-secondary">{escape(u['newcomer_glossary_cta'])}</a>
            <a href="{u['quiz_href']}" class="cd-btn-primary">{escape(u['newcomer_quiz_cta'])}</a>
          </div>
        </div>"""


def render_book_closing(lang: str) -> str:
    u = UI[lang]
    nl = NAV_LABELS[lang]
    return f"""        <aside class="index-card book-closing" aria-labelledby="cd-book-closing-h2">
          <div class="index-card-pin" aria-hidden="true"></div>
          <span class="eyebrow">{escape(u['book_eyebrow'])}</span>
          <h2 id="cd-book-closing-h2">{escape(u['book_heading'])}</h2>
          <p>{escape(u['book_body'])}</p>
          <div class="closing-buy-row">
            <a href="/go/paperback?src=certs&amp;lang={lang}" class="closing-buy-btn" target="_blank" rel="nofollow noopener noreferrer">{escape(u['book_paperback'])}</a>
            <a href="/go/kindle?src=certs&amp;lang={lang}" class="closing-buy-btn is-accent" target="_blank" rel="nofollow noopener noreferrer">{escape(u['book_kindle'])}</a>
            <a href="/sample/" class="closing-buy-btn is-ghost">{escape(u['book_sample'])}</a>
            <a href="{nl['cta_href']}" class="closing-buy-btn is-ghost">{escape(u['book_cheatsheet'])}</a>
          </div>
        </aside>"""


def render_footer(lang: str, alt_paths: dict[str, str]) -> str:
    nl = NAV_LABELS[lang]
    lang_links = []
    for lc in LANGS:
        up = lc.upper()
        if lc == lang:
            lang_links.append(f'<span class="edition-current" aria-current="page">{up}</span>')
        else:
            lang_links.append(f'<a href="{escape(alt_paths[lc])}" lang="{lc}">{up}</a>')
    footer_langs = "\n          ".join(lang_links)

    return f"""  <footer class="site-footer">
    <div class="container">
      <div class="footer-row">
        <span>&copy; 2026 Carlos Lucas</span>
        <div class="footer-links">
          <a href="{nl['home_href']}">{escape(nl['nav_book'])}</a>
          <a href="{nl['tools_href']}">{escape(nl['nav_tools'])}</a>
          <a href="{nl['news_href']}">{escape(nl['nav_news'])}</a>
          <a href="{HUB_PATHS[lang]}">{escape(nl['nav_certs'])}</a>
          <a href="{nl['plain_href']}">Scrum</a>
          <a href="/imprint">{escape(nl['imprint'])}</a>
          <a href="/imprint#trademarks">{nl['trademarks']}</a>
          <a href="/privacy">{escape(nl['privacy'])}</a>
          <a href="https://www.linkedin.com/in/it-for-humans/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://open.spotify.com/artist/0n5fZ8BYZffnaL8Ug45Vjm" target="_blank" rel="noopener noreferrer">CINZA (Spotify)</a>
        </div>
      </div>
      <div class="footer-editions">
        <div class="edition-links" role="navigation" aria-label="{escape(nl['lang_label'])}">
          <span>{escape(nl['footer_ed_label'])}</span>
          {footer_langs}
        </div>
        <span>{escape(nl['footer_ed_note'])}</span>
      </div>
    </div>
  </footer>"""


def render_dock_and_modal(lang: str) -> str:
    u = UI[lang]
    cfg_json = build_ui_config_json(lang)
    return f"""  <div class="cd-compare-dock is-hidden" id="cd-compare-dock" role="region" aria-label="{escape(u['compare_modal_title'])}">
    <div class="cd-dock-inner">
      <div class="cd-dock-items" id="cd-dock-items"></div>
      <div class="cd-dock-actions">
        <button type="button" class="cd-dock-btn" id="cd-dock-open" disabled>{escape(u['compare_now'])}</button>
        <button type="button" class="cd-dock-btn is-share" id="cd-dock-share" disabled>{escape(u['share_compare_btn'])}</button>
        <button type="button" class="cd-dock-btn is-ghost" id="cd-dock-clear">{escape(u['compare_clear'])}</button>
      </div>
    </div>
  </div>

  <div class="cd-modal-backdrop is-hidden" id="cd-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cd-modal-title">
    <div class="cd-modal">
      <div class="cd-modal-head">
        <h2 id="cd-modal-title">{escape(u['compare_modal_title'])}</h2>
        <div class="cd-modal-tools">
          <div id="cd-modal-tools" class="cd-modal-tools"></div>
          <button type="button" class="cd-modal-close" id="cd-modal-close">{escape(u['close'])}</button>
        </div>
      </div>
      <div class="cd-modal-body" id="cd-modal-body"></div>
    </div>
  </div>

  <script type="application/json" id="cd-ui-config">{cfg_json}</script>
  <script src="/assets/cert-directory.js?v={CSS_VER}" defer></script>
  <script src="/assets/article-share.js?v={CSS_VER}" defer></script>
</body>
</html>"""


def format_review_line(p: dict, lang: str) -> tuple[str, bool]:
    u = UI[lang]
    rev = p["reviews"]
    tp = rev.get("trustpilot")
    gg = rev.get("google")
    yp = rev.get("yelp")
    parts = []
    is_warn = False
    if tp:
        if tp.get("status") == "warning":
            parts.append(f"Trustpilot: {u['tp_warn_short']}")
            is_warn = True
        elif tp.get("score"):
            cnt = f" ({tp['count']})" if tp.get("count") else ""
            parts.append(f"Trustpilot {tp['score']} / 5{cnt}")
    if gg and gg.get("score"):
        cnt = f" ({gg['count']})" if gg.get("count") else ""
        parts.append(f"Google {gg['score']} / 5{cnt}")
    if yp and yp.get("score"):
        parts.append(f"Yelp {yp['score']} / 5")
    if not parts:
        parts.append(u["no_direct_rating"])
    return " &middot; ".join(escape(pt) for pt in parts) + f" ({u['as_of']}: {rev['checkedDate']})", is_warn


def render_static_card(p: dict, lang: str, country_names: dict, is_country_page: bool = False) -> str:
    u = UI[lang]
    pid = p["id"]
    is_flag = p["flagship"]
    badges = [
        f'<span class="cd-badge{" is-issuer" if p["providerType"] == "issuer" else ""}">{u["types"][p["providerType"]]}</span>'
    ]
    if p["hasFreeOption"]:
        badges.append(f'<span class="cd-badge is-free">{escape(u["free_badge"])}</span>')
    if p["publicFunding"]:
        badges.append(f'<span class="cd-badge is-funded">{escape(u["funded_badge"])}</span>')
    tp = p["reviews"].get("trustpilot")
    if tp and tp.get("status") == "warning":
        badges.append(f'<span class="cd-badge is-warn">{escape(u["tp_warn_badge"])}</span>')
    badges_html = "\n                ".join(badges)

    if is_flag:
        title_href = f'{HUB_PATHS[lang]}{pid}/'
        title_html = f'<a href="{title_href}">{escape(p["name"])}</a>'
        action_left = f'<a href="{title_href}" class="cd-btn-secondary">{u["profile_btn"]}</a>'
    else:
        title_html = f'<a href="#provider={escape(pid)}" class="cd-country-details" data-id="{escape(pid)}">{escape(p["name"])}</a>'
        action_left = f'<button type="button" class="cd-btn-secondary cd-country-details" data-id="{escape(pid)}">{escape(u["details_btn"])}</button>'

    c_name = country_names.get(p["primaryCountry"], p["primaryCountry"])
    sub_parts = [escape(c_name)]
    if p.get("foundedLabel"):
        sub_parts.append(escape(u["founded_prefix"] + p["foundedLabel"]))
    if p.get("languages"):
        sub_parts.append(escape(", ".join(p["languages"]).upper()))
    sub_html = " &middot; ".join(sub_parts)

    summary_txt = localized_nonflagship_summary(p, lang, country_names)
    phone_val = p.get("phone")
    if phone_val:
        phone_html = f'<a href="{tel_href(phone_val)}">{escape(phone_val)}</a>'
    else:
        pnote = pick_loc(p.get("phoneNote"), lang) or u["online_support"]
        phone_html = escape(pnote)

    price_txt = pick_loc(p.get("priceDisplay"), lang) or u["tiers"].get(p["priceTier"], p["priceTier"])
    funding_row = ""
    if p["publicFunding"] and p["fundingSchemes"]:
        funding_row = f"""
                  <div class="cd-nap-row">
                    <dt>{u['col_funding']}</dt>
                    <dd>{escape('; '.join(p['fundingSchemes'][:2]))}</dd>
                  </div>"""

    rev_line, is_warn = format_review_line(p, lang)
    rev_cls = "cd-review-pill is-warn" if is_warn else "cd-review-pill"

    return f"""            <article class="cd-card{' is-flagship' if is_flag else ''}" data-provider-id="{escape(pid)}">
              <div>
                <div class="cd-badges">
                  {badges_html}
                </div>
                <h3 class="cd-card-title">{title_html}</h3>
                <p class="cd-card-sub">{sub_html}</p>
                <p class="cd-card-summary">{escape(summary_txt)}</p>
                <dl class="cd-nap-dl">
                  <div class="cd-nap-row">
                    <dt>{u['col_address']}</dt>
                    <dd>{escape(p['address'])}</dd>
                  </div>
                  <div class="cd-nap-row">
                    <dt>{u['col_phone']}</dt>
                    <dd>{phone_html}</dd>
                  </div>
                  <div class="cd-nap-row">
                    <dt>{u['col_website']}</dt>
                    <dd><a href="{escape(p['website'])}" target="_blank" rel="noopener noreferrer">{escape(host_from_url(p['website']))} &#8599;</a></dd>
                  </div>
                  <div class="cd-nap-row">
                    <dt>{u['col_price']}</dt>
                    <dd>{escape(price_txt)}</dd>
                  </div>{funding_row}
                </dl>
              </div>
              <div class="cd-card-foot">
                <span class="{rev_cls}">{rev_line}</span>
                <div class="cd-card-actions">
                  {action_left}
                  <button type="button" class="cd-compare-toggle" data-id="{escape(pid)}" aria-pressed="false">{escape(u['compare_add'])}</button>
                </div>
              </div>
            </article>"""


def build_hub_page(lang: str, providers: list[dict]) -> Path:
    u = UI[lang]
    nl = NAV_LABELS[lang]
    c_names = country_names_map(lang)
    hub_path = HUB_PATHS[lang]
    canonical = DOMAIN + hub_path
    alt_urls = {lc: DOMAIN + HUB_PATHS[lc] for lc in LANGS}
    alt_paths = dict(HUB_PATHS)

    total_n = len(providers)
    issuers_n = sum(1 for p in providers if p["providerType"] in ("issuer", "both"))
    free_n = sum(1 for p in providers if p["hasFreeOption"])
    funded_n = sum(1 for p in providers if p["publicFunding"])
    flagships = [p for p in providers if p["flagship"]]

    # Country cards
    country_cards = []
    for c in COUNTRIES:
        code = c["code"]
        local_n = sum(1 for p in providers if p["primaryCountry"] == code or (code in p["countries"] and not p["isGlobal"]))
        c_href = f"{hub_path}{c['slugs'][lang]}/"
        country_cards.append(
            f'          <a href="{c_href}" class="cd-country-link">\n'
            f'            <span class="cd-flag-pin" aria-hidden="true">'
            f'<img src="/assets/flags/{code.lower()}.webp?v={CSS_VER}" alt="" width="30" height="30" loading="lazy" decoding="async">'
            f'</span>\n'
            f'            <span class="cd-country-name">{escape(c["names"][lang])}</span>\n'
            f'            <span class="cd-country-meta">{escape(u["local_count_tpl"].format(n=local_n))}</span>\n'
            f'          </a>'
        )
    country_grid_html = "\n".join(country_cards)

    country_opts = [f'<option value="all">{escape(u["opt_all_countries"])}</option>',
                    f'<option value="GLOBAL">{escape(u["opt_global"])}</option>']
    for c in COUNTRIES:
        country_opts.append(f'<option value="{c["code"]}">{escape(c["names"][lang])}</option>')
    country_opts_html = "\n                  ".join(country_opts)

    lang_opts = [
        f'<option value="all">{escape(u["opt_all"])}</option>',
        '<option value="en">EN</option>',
        '<option value="de">DE</option>',
        '<option value="es">ES</option>',
        '<option value="pt">PT</option>',
        '<option value="lt">LT</option>',
    ]

    initial_cards = "\n".join(render_static_card(p, lang, c_names, False) for p in flagships[:12])
    flagship_index_links = "\n          ".join(
        f'<a href="{hub_path}{p["id"]}/" class="hub-chip">{escape(p["name"])} ({escape(c_names.get(p["primaryCountry"], p["primaryCountry"]))})</a>'
        for p in flagships
    )

    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": f"{canonical}#collection",
            "name": u["hub_h1"].replace("&amp;", "&"),
            "description": u["hub_desc"],
            "url": canonical,
            "inLanguage": nl["jsonld_lang"],
            "dateModified": PUBLISH_DATE,
            "author": {"@type": "Person", "@id": f"{DOMAIN}/#author", "name": "Carlos Lucas", "url": DOMAIN + nl["home_href"]},
            "mainEntity": {
                "@type": "ItemList",
                "numberOfItems": total_n,
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": idx + 1,
                        "name": p["name"],
                        "url": f"{canonical}{p['id']}/",
                    }
                    for idx, p in enumerate(flagships)
                ],
            },
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": nl["nav_book"], "item": DOMAIN + nl["home_href"]},
                {"@type": "ListItem", "position": 2, "name": nl["nav_certs"], "item": canonical},
            ],
        },
    ]

    head = render_head(lang, u["hub_title"], u["hub_desc"], canonical, alt_urls, jsonld, "website")
    header = render_header(lang, alt_paths)
    footer = render_footer(lang, alt_paths)
    dock_modal = render_dock_and_modal(lang)

    html = f"""{head}
{header}

  <main id="main-content" class="doc-band">
    <div class="container">
      <article class="doc-sheet cd-sheet">
        <nav class="breadcrumb-trail" aria-label="Breadcrumb">
          <a href="{nl['home_href']}">{escape(nl['nav_book'])}</a> / <span>{escape(nl['nav_certs'])}</span>
        </nav>

        <header class="cd-header">
          <span class="eyebrow">{u['hub_eyebrow']}</span>
          <h1>{u['hub_h1']}</h1>
          <p class="cd-lead">{escape(u['hub_lead'])}</p>
          <div class="cd-meta-row">
            <span class="article-meta">Carlos Lucas &middot; {escape(nl['date_label'])} &middot; {escape(u['meta_providers_tpl'].format(n=total_n))}</span>
          </div>
        </header>

        <div id="cd-hub-app">
          <div class="cd-stats-strip" role="group" aria-label="{u['hub_eyebrow']}">
            <button type="button" class="cd-stat-box" data-stat-filter="all" aria-pressed="true">
              <span class="cd-stat-val">{total_n}</span>
              <span class="cd-stat-lbl">{u['stat_total']}</span>
              <span class="cd-stat-sub">{u['stat_total_sub']}</span>
            </button>
            <button type="button" class="cd-stat-box" data-stat-filter="issuer" aria-pressed="false">
              <span class="cd-stat-val">{issuers_n}</span>
              <span class="cd-stat-lbl">{u['stat_issuers']}</span>
              <span class="cd-stat-sub">{u['stat_issuers_sub']}</span>
            </button>
            <button type="button" class="cd-stat-box" data-stat-filter="free" aria-pressed="false">
              <span class="cd-stat-val">{free_n}</span>
              <span class="cd-stat-lbl">{u['stat_free']}</span>
              <span class="cd-stat-sub">{u['stat_free_sub']}</span>
            </button>
            <button type="button" class="cd-stat-box" data-stat-filter="funded" aria-pressed="false">
              <span class="cd-stat-val">{funded_n}</span>
              <span class="cd-stat-lbl">{u['stat_funded']}</span>
              <span class="cd-stat-sub">{u['stat_funded_sub']}</span>
            </button>
          </div>

{render_newcomer_callout(lang)}

          <section class="cd-section" aria-labelledby="cd-countries-h2">
            <div class="cd-section-head">
              <h2 id="cd-countries-h2">{u['countries_h2']}</h2>
              <a href="{u['special_article_href']}">{escape(u['special_article_cta'])}</a>
            </div>
            <p class="cd-section-sub">{escape(u['countries_sub'])}</p>
            <div class="cd-country-grid">
{country_grid_html}
            </div>
          </section>

          <section class="cd-section cd-explorer" id="cd-explorer" aria-labelledby="cd-explorer-h2">
            <div class="cd-section-head">
              <h2 id="cd-explorer-h2">{u['explorer_h2']}</h2>
            </div>
            <p class="cd-section-sub">{escape(u['explorer_sub'])}</p>

            <div class="cd-filter-panel">
              <div class="cd-quick-pills" role="group" aria-label="{escape(u['lbl_type'])}">
                <button type="button" class="cd-pill" data-quick="all" aria-pressed="true">{escape(u['quick_all'])}</button>
                <button type="button" class="cd-pill" data-quick="issuer" aria-pressed="false">{escape(u['quick_issuer'])}</button>
                <button type="button" class="cd-pill" data-quick="trainer" aria-pressed="false">{escape(u['quick_trainer'])}</button>
                <button type="button" class="cd-pill" data-quick="free" aria-pressed="false">{escape(u['quick_free'])}</button>
                <button type="button" class="cd-pill" data-quick="funded" aria-pressed="false">{escape(u['quick_funded'])}</button>
                <button type="button" class="cd-pill" data-quick="lifetime" aria-pressed="false">{escape(u['quick_lifetime'])}</button>
              </div>

              <div class="cd-controls-grid">
                <div class="cd-field">
                  <label for="cd-search">{escape(u['lbl_search'])}</label>
                  <input type="search" id="cd-search" class="cd-input" placeholder="{escape(u['ph_search'])}">
                </div>
                <div class="cd-field">
                  <label for="cd-country">{escape(u['lbl_country'])}</label>
                  <select id="cd-country" class="cd-select">
                    {country_opts_html}
                  </select>
                </div>
                <div class="cd-field">
                  <label for="cd-type">{escape(u['lbl_type'])}</label>
                  <select id="cd-type" class="cd-select">
                    <option value="all">{escape(u['opt_all'])}</option>
                    <option value="issuer">{u['types']['issuer']}</option>
                    <option value="trainer">{u['types']['trainer']}</option>
                    <option value="both">{u['types']['both']}</option>
                  </select>
                </div>
                <div class="cd-field">
                  <label for="cd-lang">{escape(u['lbl_lang'])}</label>
                  <select id="cd-lang" class="cd-select">
                    {' '.join(lang_opts)}
                  </select>
                </div>
                <div class="cd-field">
                  <label for="cd-tier">{escape(u['lbl_tier'])}</label>
                  <select id="cd-tier" class="cd-select">
                    <option value="all">{escape(u['opt_all'])}</option>
                    <option value="free">{escape(u['tiers']['free'])}</option>
                    <option value="low">{escape(u['tiers']['low'])}</option>
                    <option value="mid">{escape(u['tiers']['mid'])}</option>
                    <option value="premium">{escape(u['tiers']['premium'])}</option>
                  </select>
                </div>
                <div class="cd-field">
                  <label for="cd-funding">{escape(u['lbl_funding'])}</label>
                  <select id="cd-funding" class="cd-select">
                    <option value="all">{escape(u['opt_all'])}</option>
                    <option value="yes">{escape(u['opt_funded_yes'])}</option>
                    <option value="no">{escape(u['opt_funded_no'])}</option>
                  </select>
                </div>
                <div class="cd-field">
                  <label for="cd-renewal">{escape(u['lbl_renewal'])}</label>
                  <select id="cd-renewal" class="cd-select">
                    <option value="all">{escape(u['opt_all'])}</option>
                    <option value="lifetime">{escape(u['renewals']['lifetime'])}</option>
                    <option value="periodic">{escape(u['renewals']['periodic'])}</option>
                    <option value="mixed">{escape(u['renewals']['mixed'])}</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="cd-status-bar">
              <span class="cd-status-count" id="cd-status-count" aria-live="polite">{escape(u['showing_tpl'].format(shown=12, matched=total_n, total=total_n))}</span>
              <div class="cd-status-actions">
                <button type="button" class="cd-btn-secondary" id="cd-reset">{escape(u['btn_reset'])}</button>
              </div>
            </div>

            <div class="cd-grid" id="cd-grid">
{initial_cards}
            </div>

            <div class="cd-empty is-hidden" id="cd-empty">
              <p>{escape(u['empty_text'])}</p>
              <button type="button" class="cd-btn-secondary" id="cd-empty-reset">{escape(u['btn_reset'])}</button>
            </div>

            <div class="cd-loadmore-wrap">
              <button type="button" class="cd-btn-primary" id="cd-load-more">{escape(u['btn_load_more'])}</button>
              <button type="button" class="cd-btn-secondary" id="cd-show-all">{escape(u['btn_show_all'])}</button>
            </div>
          </section>

          <section class="cd-section" aria-labelledby="cd-flagship-index">
            <div class="cd-section-head">
              <h2 id="cd-flagship-index">{u['flagship_h2']}</h2>
            </div>
            <p class="cd-section-sub">{escape(u['flagship_sub'])}</p>
            <div class="hub-chip-row">
              {flagship_index_links}
            </div>
          </section>
        </div>

{render_book_closing(lang)}

        <aside class="cd-fineprint">
          <p>{escape(u['disclaimer'])}</p>
        </aside>
      </article>
    </div>
  </main>

{footer}
{dock_modal}"""

    assert "\u2014" not in html, f"Em-dash in hub {lang}"
    out = ROOT / hub_path.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    return out


def build_country_page(lang: str, country: dict, providers: list[dict]) -> Path:
    u = UI[lang]
    nl = NAV_LABELS[lang]
    code = country["code"]
    cname = country["names"][lang]
    c_names = country_names_map(lang)
    hub_path = HUB_PATHS[lang]
    rel_path = f"{hub_path}{country['slugs'][lang]}/"
    canonical = DOMAIN + rel_path
    alt_paths = {lc: f"{HUB_PATHS[lc]}{country['slugs'][lc]}/" for lc in LANGS}
    alt_urls = {lc: DOMAIN + alt_paths[lc] for lc in LANGS}

    local_providers = [
        p for p in providers
        if not p["isGlobal"] and (p["primaryCountry"] == code or code in p["countries"])
    ]
    global_providers = [p for p in providers if p["isGlobal"]]

    local_cards = "\n".join(render_static_card(p, lang, c_names, True) for p in local_providers)
    global_cards = "\n".join(render_static_card(p, lang, c_names, True) for p in global_providers)

    if lang == "en":
        title = f"Scrum Certifications in {cname} ({len(local_providers)} Local Providers + Global Issuers) | Carlos Lucas"
        meta_desc = f"Compare {len(local_providers)} Scrum training providers in {cname} plus {len(global_providers)} global issuers: street addresses, phone numbers, public grants ({', '.join(country['schemes'][:2])}), prices, and reviews."
    elif lang == "de":
        title = f"Scrum-Zertifikate in {cname}: {len(local_providers)} Anbieter, Förderung &amp; Adressen | Carlos Lucas"
        meta_desc = f"Vergleiche {len(local_providers)} Scrum-Trainingsanbieter in {cname} plus {len(global_providers)} globale Zertifizierungsstellen mit Adresse, Telefonnummer, Förderung ({', '.join(country['schemes'][:2])}) und Bewertungen."
    elif lang == "es":
        title = f"Certificaciones Scrum en {cname}: {len(local_providers)} centros y emisores | Carlos Lucas"
        meta_desc = f"Compara {len(local_providers)} centros de formación Scrum en {cname} más {len(global_providers)} emisores globales: dirección, teléfono, ayudas ({', '.join(country['schemes'][:2])}), tarifas y valoraciones."
    elif lang == "pt":
        title = f"Certificações Scrum em {cname}: {len(local_providers)} centros e emissores | Carlos Lucas"
        meta_desc = f"Compara {len(local_providers)} centros de formação Scrum em {cname} e {len(global_providers)} emissores globais: morada, telefone, apoios ({', '.join(country['schemes'][:2])}), preços e avaliações."
    else:
        title = f"Scrum sertifikatai {cname}: {len(local_providers)} teikėjai ir globalūs išdavėjai | Carlos Lucas"
        meta_desc = f"Palyginkite {len(local_providers)} Scrum mokymo teikėjus ({cname}) ir {len(global_providers)} globalius išdavėjus: adresai, telefonai, parama ({', '.join(country['schemes'][:2])}), kainos ir atsiliepimai."

    other_country_chips = "\n          ".join(
        f'<a href="{hub_path}{other["slugs"][lang]}/" class="hub-chip">{escape(other["names"][lang])}</a>'
        for other in COUNTRIES if other["code"] != code
    )

    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": f"{canonical}#country-guide",
            "name": title.replace("&amp;", "&"),
            "description": unescape(meta_desc),
            "url": canonical,
            "inLanguage": nl["jsonld_lang"],
            "dateModified": PUBLISH_DATE,
            "mainEntity": {
                "@type": "ItemList",
                "numberOfItems": len(local_providers),
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": idx + 1,
                        "name": p["name"],
                        "url": f"{DOMAIN}{hub_path}{p['id']}/" if p["flagship"] else p["website"],
                    }
                    for idx, p in enumerate(local_providers)
                ],
            },
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": nl["nav_book"], "item": DOMAIN + nl["home_href"]},
                {"@type": "ListItem", "position": 2, "name": nl["nav_certs"], "item": DOMAIN + hub_path},
                {"@type": "ListItem", "position": 3, "name": cname, "item": canonical},
            ],
        },
    ]

    head = render_head(lang, title, meta_desc, canonical, alt_urls, jsonld, "article")
    header = render_header(lang, alt_paths)
    footer = render_footer(lang, alt_paths)
    dock_modal = render_dock_and_modal(lang)

    html = f"""{head}
{header}

  <main id="main-content" class="doc-band">
    <div class="container">
      <article class="doc-sheet cd-sheet">
        <nav class="breadcrumb-trail" aria-label="Breadcrumb">
          <a href="{nl['home_href']}">{escape(nl['nav_book'])}</a> / <a href="{hub_path}">{escape(nl['nav_certs'])}</a> / <span>{escape(cname)}</span>
        </nav>

        <header class="cd-header">
          <span class="eyebrow">{u['hub_eyebrow']} &middot; {escape(cname)}</span>
          <div class="cd-country-title-row">
            <span class="cd-flag-pin cd-flag-pin-inline" aria-hidden="true"><img src="/assets/flags/{code.lower()}.webp?v={CSS_VER}" alt="" width="34" height="34" decoding="async"></span>
            <h1>{title.split(' | ')[0]}</h1>
          </div>
          <p class="cd-lead">{escape(country['intro'][lang])}</p>
          <div class="cd-meta-row">
            <span class="article-meta">Carlos Lucas &middot; {escape(nl['date_label'])} &middot; {escape(u['meta_country_tpl'].format(**{'local': len(local_providers), 'global': len(global_providers)}))}</span>
          </div>
        </header>

        <div id="cd-country-app">
          <div class="cd-funding-callout">
            <h2>{country['funding_title'][lang]}</h2>
            <p>{escape(country['tip'][lang])}</p>
          </div>

{render_newcomer_callout(lang)}

          <div class="cd-status-actions">
            <a href="{hub_path}" class="cd-btn-secondary">{u['country_back']}</a>
            <a href="{u['special_article_href']}" class="cd-btn-secondary">{escape(u['special_article_cta'])}</a>
          </div>

          <section class="cd-section" aria-labelledby="cd-local-h2">
            <div class="cd-section-head">
              <h2 id="cd-local-h2">{u['country_local_h2'].format(country=escape(cname))} ({len(local_providers)})</h2>
            </div>
            <div class="cd-grid">
{local_cards}
            </div>
          </section>

          <section class="cd-section" aria-labelledby="cd-global-h2">
            <div class="cd-section-head">
              <h2 id="cd-global-h2">{u['country_global_h2'].format(country=escape(cname))} ({len(global_providers)})</h2>
            </div>
            <div class="cd-grid">
{global_cards}
            </div>
          </section>

          <section class="cd-section" aria-labelledby="cd-other-countries">
            <div class="cd-section-head">
              <h2 id="cd-other-countries">{u['countries_h2']}</h2>
            </div>
            <div class="hub-chip-row">
              {other_country_chips}
            </div>
          </section>
        </div>

{render_book_closing(lang)}

        <aside class="cd-fineprint">
          <p>{escape(u['disclaimer'])}</p>
        </aside>
      </article>
    </div>
  </main>

{footer}
{dock_modal}"""

    assert "\u2014" not in html, f"Em-dash in country {code}/{lang}"
    out = ROOT / rel_path.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    return out


def build_flagship_profile_page(lang: str, p: dict, all_providers: list[dict]) -> Path:
    u = UI[lang]
    nl = NAV_LABELS[lang]
    pid = p["id"]
    c_names = country_names_map(lang)
    hub_path = HUB_PATHS[lang]
    rel_path = f"{hub_path}{pid}/"
    canonical = DOMAIN + rel_path
    alt_paths = {lc: f"{HUB_PATHS[lc]}{pid}/" for lc in LANGS}
    alt_urls = {lc: DOMAIN + alt_paths[lc] for lc in LANGS}

    cname = c_names.get(p["primaryCountry"], p["primaryCountry"])
    type_label = u["types"][p["providerType"]]
    summary = pick_loc(p["summary"], lang)
    price_txt = pick_loc(p["priceDisplay"], lang)
    renewal_txt = pick_loc(p["renewalDisplay"], lang)
    highlights = pick_loc(p["highlights"], lang) or []
    best_for = pick_loc(p["bestFor"], lang)
    funding_txt = "; ".join(p["fundingSchemes"]) if p["fundingSchemes"] else u["funding_none"]

    phone_val = p.get("phone")
    phone_note = pick_loc(p.get("phoneNote"), lang)
    if phone_val:
        phone_html = f'<a href="{tel_href(phone_val)}">{escape(phone_val)}</a>' + (f' <span class="cd-platform-note">({escape(phone_note)})</span>' if phone_note else "")
    else:
        phone_html = escape(phone_note or u["online_support"])

    # Option-C Review Cards (never AggregateRating JSON-LD!)
    rev = p["reviews"]
    tp = rev.get("trustpilot")
    gg = rev.get("google")
    yp = rev.get("yelp")
    platform_cards = []
    if tp:
        is_w = tp.get("status") == "warning"
        w_cls = " is-warn" if is_w else ""
        score_str = u["tp_warn_short"] if is_w else (f"{tp['score']} / 5 ({tp['count']})" if tp.get("score") else u["no_direct_rating"])
        note_html = f'<p class="cd-platform-note">{escape(pick_loc(tp.get("note"), lang))}</p>' if tp.get("note") else ""
        link_html = f'<a href="{escape(tp["url"])}" target="_blank" rel="noopener noreferrer">Trustpilot &#8599;</a>' if tp.get("url") else ""
        platform_cards.append(
            f'<div class="cd-platform-card{w_cls}">'
            f'<div class="cd-platform-name">Trustpilot</div>'
            f'<div class="cd-platform-score">{escape(score_str)}</div>'
            f'{link_html}{note_html}</div>'
        )
    if gg:
        g_score = f"{gg['score']} / 5 ({gg['count']})" if gg.get("score") and gg.get("count") else (f"{gg['score']} / 5" if gg.get("score") else u["no_direct_rating"])
        g_note = f'<p class="cd-platform-note">{escape(pick_loc(gg.get("note"), lang))}</p>' if gg.get("note") else ""
        g_link = f'<a href="{escape(gg["searchUrl"])}" target="_blank" rel="noopener noreferrer">Google &#8599;</a>' if gg.get("searchUrl") else ""
        platform_cards.append(
            f'<div class="cd-platform-card">'
            f'<div class="cd-platform-name">Google</div>'
            f'<div class="cd-platform-score">{escape(g_score)}</div>'
            f'{g_link}{g_note}</div>'
        )
    if yp:
        y_score = f"{yp['score']} / 5 ({yp['count']})" if yp.get("score") else u["no_direct_rating"]
        y_note = f'<p class="cd-platform-note">{escape(pick_loc(yp.get("note"), lang))}</p>' if yp.get("note") else ""
        y_link = f'<a href="{escape(yp["url"])}" target="_blank" rel="noopener noreferrer">Yelp &#8599;</a>' if yp.get("url") else ""
        platform_cards.append(
            f'<div class="cd-platform-card">'
            f'<div class="cd-platform-name">Yelp</div>'
            f'<div class="cd-platform-score">{escape(y_score)}</div>'
            f'{y_link}{y_note}</div>'
        )
    if not platform_cards:
        platform_cards.append(
            f'<div class="cd-platform-card"><div class="cd-platform-name">Platforms</div>'
            f'<div class="cd-platform-score">{escape(u["no_direct_rating"])}</div></div>'
        )

    praised_items = "\n                ".join(f"<li>{escape(x)}</li>" for x in (pick_loc(rev["praised"], lang) or []))
    criticised_items = "\n                ".join(f"<li>{escape(x)}</li>" for x in (pick_loc(rev["criticised"], lang) or []))
    highlights_items = "\n            ".join(f"<li>{escape(x)}</li>" for x in highlights)
    cert_chips = "\n          ".join(f'<span class="hub-chip">{escape(ct)}</span>' for ct in p["certifications"])

    # Peer flagship cross-links (up to 6) + Country Guide link
    country_obj = next((c for c in COUNTRIES if c["code"] == p["primaryCountry"]), None)
    country_cta = ""
    if country_obj:
        country_cta = f'<a href="{hub_path}{country_obj["slugs"][lang]}/" class="cd-btn-secondary">{escape(country_obj["names"][lang])} &rarr;</a>'

    peers = [other for other in all_providers if other["flagship"] and other["id"] != pid][:6]
    peer_chips = "\n          ".join(
        f'<a href="{hub_path}{pr["id"]}/" class="hub-chip">{escape(pr["name"])}</a>'
        for pr in peers
    )

    if lang == "en":
        title = f"{p['name']}: Scrum Certification Costs, Funding, Contact &amp; Reviews | Carlos Lucas"
    elif lang == "de":
        title = f"{p['name']}: Scrum-Kosten, Förderung, Adresse, Telefon &amp; Bewertungen | Carlos Lucas"
    elif lang == "es":
        title = f"{p['name']}: precios Scrum, subvenciones, dirección, teléfono y reseñas | Carlos Lucas"
    elif lang == "pt":
        title = f"{p['name']}: preços Scrum, apoios, morada, telefone e avaliações | Carlos Lucas"
    else:
        title = f"{p['name']}: kainos, finansavimas, adresas, telefonas ir atsiliepimai | Carlos Lucas"

    # Strict Organization JSON-LD ONLY (no AggregateRating for third-party reviews!)
    org_jsonld = {
        "@context": "https://schema.org",
        "@type": "EducationalOrganization" if p["providerType"] != "issuer" else "Organization",
        "name": p["name"],
        "url": p["website"],
        "address": {"@type": "PostalAddress", "streetAddress": p["address"], "addressCountry": p["primaryCountry"]},
        "mainEntityOfPage": canonical,
    }
    if phone_val:
        org_jsonld["telephone"] = phone_val
    if p.get("foundedYear"):
        org_jsonld["foundingDate"] = str(p["foundedYear"])

    jsonld = [
        org_jsonld,
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": nl["nav_book"], "item": DOMAIN + nl["home_href"]},
                {"@type": "ListItem", "position": 2, "name": nl["nav_certs"], "item": DOMAIN + hub_path},
                {"@type": "ListItem", "position": 3, "name": p["name"], "item": canonical},
            ],
        },
    ]

    head = render_head(lang, title, summary[:160], canonical, alt_urls, jsonld, "article")
    header = render_header(lang, alt_paths)
    footer = render_footer(lang, alt_paths)

    html = f"""{head}
{header}

  <main id="main-content" class="doc-band">
    <div class="container">
      <article class="doc-sheet cd-sheet">
        <nav class="breadcrumb-trail" aria-label="Breadcrumb">
          <a href="{nl['home_href']}">{escape(nl['nav_book'])}</a> / <a href="{hub_path}">{escape(nl['nav_certs'])}</a> / <span>{escape(p['name'])}</span>
        </nav>

        <header class="cd-header">
          <span class="eyebrow">{type_label} &middot; {escape(cname)}</span>
          <h1>{escape(p['name'])}</h1>
          <p class="cd-lead">{escape(summary)}</p>
          <div class="cd-meta-row">
            <span class="article-meta">Carlos Lucas &middot; {escape(u['founded_prefix'])}{escape(p['foundedLabel'])} &middot; {escape(nl['date_label'])}</span>
          </div>
        </header>

        <section class="cd-nap-box" aria-label="{escape(u['col_address'])}">
          <div class="cd-nap-box-grid">
            <div class="cd-nap-item">
              <strong>{u['col_website']}</strong>
              <a href="{escape(p['website'])}" target="_blank" rel="noopener noreferrer">{escape(p['website'])} &#8599;</a>
            </div>
            <div class="cd-nap-item">
              <strong>{u['col_phone']}</strong>
              <div>{phone_html}</div>
            </div>
            <div class="cd-nap-item">
              <strong>{u['col_address']}</strong>
              <div>{escape(p['address'])}</div>
            </div>
            <div class="cd-nap-item">
              <strong>{u['col_founded']} &middot; {u['lbl_lang']}</strong>
              <div>{escape(p['foundedLabel'])} &middot; {escape(', '.join(p['languages']).upper())}</div>
            </div>
          </div>
        </section>

        <div class="cd-status-actions">
          <a href="{escape(p['website'])}" class="cd-btn-primary" target="_blank" rel="noopener noreferrer">{escape(u['visit_website'])} &#8599;</a>
          <a href="{hub_path}#compare={escape(pid)}" class="cd-btn-secondary">{escape(u['profile_compare_cta'].format(name=p['name']))}</a>
          {country_cta}
          <a href="{hub_path}" class="cd-btn-secondary">{escape(u['profile_hub_cta'])}</a>
        </div>

        <section class="cd-fact-grid" aria-label="{u['col_price']}">
          <div class="cd-fact-card">
            <h3>{u['col_price']}</h3>
            <p>{escape(price_txt)}</p>
          </div>
          <div class="cd-fact-card">
            <h3>{u['col_funding']}</h3>
            <p>{escape(funding_txt)}</p>
          </div>
          <div class="cd-fact-card">
            <h3>{u['col_renewal']}</h3>
            <p>{escape(renewal_txt)}</p>
          </div>
        </section>

{render_newcomer_callout(lang)}

        <section class="cd-section" aria-labelledby="cd-certs-h2">
          <div class="cd-section-head">
            <h2 id="cd-certs-h2">{u['col_certs']}</h2>
          </div>
          <div class="hub-chip-row">
            {cert_chips}
          </div>
        </section>

        <section class="cd-section" aria-labelledby="cd-hi-h2">
          <div class="cd-section-head">
            <h2 id="cd-hi-h2">{escape(u['highlights_h'])}</h2>
          </div>
          <ul class="cd-drawer-list">
            {highlights_items}
          </ul>
          <div class="note-box">
            <strong>{escape(u['best_for_h'])}:</strong> {escape(best_for)}
          </div>
        </section>

        <section class="cd-reviews-section" aria-labelledby="cd-rev-h2">
          <div class="cd-reviews-head">
            <h2 id="cd-rev-h2">{u['reviews_h']}</h2>
            <span class="cd-reviews-date">{escape(u['as_of'])}: {escape(rev['checkedDate'])}</span>
          </div>
          <div class="cd-platform-row">
            {''.join(platform_cards)}
          </div>
          <div class="cd-pros-cons">
            <div class="cd-pros-box">
              <h3>{escape(u['praised_h'])}</h3>
              <ul>
                {praised_items}
              </ul>
            </div>
            <div class="cd-cons-box">
              <h3>{escape(u['criticised_h'])}</h3>
              <ul>
                {criticised_items}
              </ul>
            </div>
          </div>
        </section>

        <section class="cd-section" aria-labelledby="cd-peers-h2">
          <div class="cd-section-head">
            <h2 id="cd-peers-h2">{u['flagship_h2']}</h2>
          </div>
          <div class="hub-chip-row">
            {peer_chips}
          </div>
        </section>

{render_book_closing(lang)}

        <aside class="cd-fineprint">
          <p>{escape(u['disclaimer'])}</p>
        </aside>
      </article>
    </div>
  </main>

{footer}
  <script src="/assets/article-share.js?v={CSS_VER}" defer></script>
</body>
</html>"""

    assert "\u2014" not in html, f"Em-dash in profile {pid}/{lang}"
    out = ROOT / rel_path.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    return out


def main() -> int:
    providers = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    flagship_ids = {p["id"] for p in providers if p["flagship"]}
    assert len(flagship_ids) == 40, f"Expected 40 flagships, got {len(flagship_ids)}"
    for lang in LANGS:
        c_slugs = {c["slugs"][lang] for c in COUNTRIES}
        overlap = c_slugs & flagship_ids
        assert not overlap, f"Slug collision in {lang}: {overlap}"

    written = 0
    for lang in LANGS:
        build_hub_page(lang, providers)
        written += 1
        for c in COUNTRIES:
            build_country_page(lang, c, providers)
            written += 1
        for p in providers:
            if p["flagship"]:
                build_flagship_profile_page(lang, p, providers)
                written += 1

    print(f"BUILD_CERT_DIRECTORY_OK: wrote {written} HTML pages across {len(LANGS)} languages (5 hubs + 85 countries + 200 profiles).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
