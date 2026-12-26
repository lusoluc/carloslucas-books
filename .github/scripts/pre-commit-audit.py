#!/usr/bin/env python3
"""
Pre-Commit SEO, Crawl-Hygiene & Quality Gate for carloslucas.de
Run before every `git commit`:
    python3 .github/scripts/pre-commit-audit.py

Enforces Master-Dokumentation Sections 3.5, 3.6, 3.7, 3.9, 8B.15, 8B.18, 8B.21, 8B.25, and 8B.27.
Exits 0 on clean pass, 1 if any blocking rule is violated.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import unquote

sys.path.insert(0, str(Path(__file__).resolve().parent))
from minify_css import check_all as check_css_min_drifts  # type: ignore
from sync_chrome import check_page as check_chrome_page  # type: ignore
from check_ui_copy import run_all_checks as check_ui_copy_all  # type: ignore

ROOT = Path(__file__).resolve().parents[2]
DOMAIN = "https://carloslucas.de"
CORE_CSS_BUDGET_BYTES = 55 * 1024

VALID_ROUTE_PREFIXES = (
    "/assets/",
    "/scrum-tools/",
    "/scrum-news/",
    "/scrum-practice/",
    "/scrum-plain-english/",
    "/scrum-certifications/",
    "/scrum-klartext/",
    "/de/",
    "/es/",
    "/pt/",
    "/lt/",
    "/sample/",
    "/imprint",
    "/privacy",
    "/welcome",
    "/check-inbox",
    "/newsletter",
    "/cheatsheet",
    "/scrum-cheatsheet",
    "/go/",
    "/mcp",
)

MIME_TOKENS = (
    "text/",
    "image/",
    "audio/",
    "video/",
    "application/",
    "font/",
    "xml/",
    "svg+",
)

FORBIDDEN_META_LABELS_RE = re.compile(
    r"(?:primary[\s-]+source[\s-]+verified"
    r"|primärquelle\s+geprüft"
    r"|quellengeprüft"
    r"|fuente\s+(?:oficial|primaria)\s+verificada"
    r"|fonte\s+(?:oficial|primária)\s+verificada"
    r"|patikrintas\s+pirminis\s+šaltinis"
    r"|conf-source-tag"
    r"|stand\s+der\s+prüfung"
    r"|revisión\s+verificada"
    r"|faktencheck-standard"
    r"|research\s+standard"
    r"|methodological\s+note"
    r"|hinweis\s+zur\s+datenprüfung"
    r"|nota\s+metodológica"
    r"|duomenų\s+tikrinimo"
    r"|hinzugedichtet"
    r"|doppelt\s+(?:verifiziert|bestätigt)"
    r"|duplamente\s+confirmad"
    r"|dvigubu\s+oficialiu"
    r"|non-predatory"
    r"|spam-verzeichn"
    r"|spam\s+director"
    r"|fact-checked)",
    re.I,
)

_AI_CLICHE_SEP = r"(?:\s*(?:&ndash;|&mdash;|[–—\-;:,])\s*)"
FORBIDDEN_AI_CLICHES_RE = re.compile(
    rf"(?:"
    rf"verschwindet\s+nicht{_AI_CLICHE_SEP}es\s+wird"
    rf"|stirbt\s+nicht{_AI_CLICHE_SEP}es\s+(?:wird|wandelt|verändert)"
    rf"|stirbt\s+zuerst"
    rf"|tauchen\s+wir\s+ein"
    rf"|in\s+einer\s+welt,\s+in\s+der"
    rf"|es\s+ist\s+wichtig\s+zu\s+beachten"
    rf"|zusammenfassend\s+lässt\s+sich\s+sagen"
    rf"|am\s+ende\s+des\s+tages"
    rf"|keine\s+verwalter\s+von\s+lehrbüchern"
    rf"|is\s+not\s+vanishing{_AI_CLICHE_SEP}it\s+is"
    rf"|is\s+not\s+disappearing{_AI_CLICHE_SEP}it\s+is"
    rf"|isn['’]t\s+dying{_AI_CLICHE_SEP}it\s+is"
    rf"|dies\s+first"
    rf"|let['’]s\s+dive\s+in"
    rf"|in\s+today['’]s\s+fast-paced\s+world"
    rf"|it['’]s\s+important\s+to\s+note\s+that"
    rf"|at\s+the\s+end\s+of\s+the\s+day"
    rf"|no\s+desaparece{_AI_CLICHE_SEP}(?:se\s+convierte|pasa\s+de)"
    rf"|muere\s+primero"
    rf"|en\s+un\s+mundo\s+en\s+constante\s+cambio"
    rf"|es\s+importante\s+señalar\s+que"
    rf"|al\s+final\s+del\s+día"
    rf"|não\s+está\s+a\s+desaparecer{_AI_CLICHE_SEP}está\s+a\s+tornar-se"
    rf"|não\s+desaparece{_AI_CLICHE_SEP}(?:torna-se|passa\s+a)"
    rf"|morre\s+primeiro"
    rf"|num\s+cenário\s+em\s+constante\s+mudança"
    rf"|é\s+importante\s+notar\s+que"
    rf"|no\s+final\s+do\s+dia"
    rf"|nedingsta{_AI_CLICHE_SEP}jis\s+virsta"
    rf"|miršta\s+pirma"
    rf"|nuolat\s+kintančiame\s+pasaulyje"
    rf"|svarbu\s+pažymėti,\s+kad"
    rf"|ruhige[nsr]?\s+(?:updates?|schritte[n]?)"
    rf"|low[\s-]noise\s+updates?"
    rf"|in\s+3\s+calm\s+steps"
    rf"|macht\s+sinn"
    rf"|avisos?\s+sin\s+ruido"
    rf"|avisos?\s+sem\s+ruído"
    rf"|inklusive\s+dem\b"
    rf")",
    re.I,
)


def rel_to_url(rel: str) -> str:
    if rel == "index.html":
        return DOMAIN + "/"
    if rel == "imprint.html":
        return DOMAIN + "/imprint"
    if rel == "privacy.html":
        return DOMAIN + "/privacy"
    if rel.endswith("/index.html"):
        return DOMAIN + "/" + rel[: -len("index.html")]
    return DOMAIN + "/" + rel


def main() -> int:
    errors = []
    warnings = []

    # 1. Root 404.html MUST exist (prevents Cloudflare Pages Soft-404 SPA fallback)
    f404 = ROOT / "404.html"
    if not f404.is_file():
        errors.append("MISSING_404: Root 404.html is missing (Cloudflare Pages would return HTTP 200 soft-404s!).")
    else:
        t404 = f404.read_text(encoding="utf-8")
        if not re.search(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\'][^"\']*noindex', t404, re.I):
            errors.append("404_NOINDEX: 404.html must include <meta name=\"robots\" content=\"noindex, nofollow\">.")
        if '<link rel="canonical"' in t404:
            errors.append("404_CANONICAL: 404.html must NOT contain a rel=\"canonical\" link.")
        if "<style" in t404 or re.search(r'\sstyle="', t404):
            errors.append("404_INLINE_STYLE: 404.html must not contain inline <style> or style=\"...\".")

    # 2. Scan all HTML files
    html_files = sorted(ROOT.rglob("*.html"))
    indexable_urls = {}
    hreflang_map = {}

    for f in html_files:
        rel = f.relative_to(ROOT).as_posix()
        if rel.startswith(".github/"):
            continue
        txt = f.read_text(encoding="utf-8")

        # 2a. Zero static meta-refresh redirect stubs (use _redirects instead)
        if 'http-equiv="refresh"' in txt or "http-equiv='refresh'" in txt:
            errors.append(f"STATIC_REDIRECT_STUB: {rel} (use _redirects 301 rules instead of static HTML stubs).")
            continue

        # 2b. Zero ?lang= query strings in HTML or JS (use clean EN URLs or #lang=xx)
        if "?lang=" in txt:
            errors.append(f"QUERY_LANG_FOUND: {rel} contains '?lang=' (use clean canonical URL for EN or '#lang=xx' for DE/ES/PT/LT).")

        # 2c. Zero em-dashes (Handbook Section 3.5)
        if "\u2014" in txt:
            errors.append(f"EM_DASH: {rel} contains typographic em-dash '—' (forbidden by Section 3.5).")

        # 2c2. Zero owner-directed verification/meta-research annotations on public pages
        m_meta = FORBIDDEN_META_LABELS_RE.search(txt)
        if m_meta:
            hit = m_meta.group(0)
            errors.append(f"OWNER_META_LABEL: {rel} contains forbidden internal/verification label '{hit}' (website copy must address readers, not the site owner).")

        # 2c3. Zero AI-style cliché phrases across all 5 languages (Sections 3.5 & 3.9)
        body_no_script = re.sub(r"<script.*?</script>", "", txt, flags=re.S | re.I)
        m_cliche = FORBIDDEN_AI_CLICHES_RE.search(body_no_script)
        if m_cliche:
            hit = m_cliche.group(0)
            errors.append(f"AI_PROSE_CLICHE: {rel} contains AI-style cliché '{hit}' (rewrite in natural human prose per Section 3.5 / 3.9).")

        # 2d. Zero old /news/ or /tools/ links in HTML body or JSON-LD
        for m in re.finditer(r'href="([^"]+)"', body_no_script):
            h = m.group(1)
            path_part = h.split("carloslucas.de", 1)[1] if "carloslucas.de" in h else h
            if path_part.startswith(("http://", "https://", "mailto:", "tel:", "#", "javascript:")):
                continue
            clean = path_part.split("#")[0].split("?")[0]
            if clean in ("/news", "/tools") or clean.startswith(("/news/", "/de/news/", "/es/news/", "/pt/news/", "/tools/")):
                errors.append(f"OLD_ROUTE_LINK: {rel} links to retired path '{h}'.")
            elif clean in ("/newsletter", "/cheatsheet", "/scrum-cheatsheet", "/impressum", "/datenschutz"):
                errors.append(f"REDIRECT_VANITY_LINK: {rel} links to redirect URL '{h}' - link directly to the canonical destination instead.")
            elif clean.startswith("/"):
                p = unquote(clean.lstrip("/"))
                exists = (
                    clean in ("/go/paperback", "/go/hardcover", "/go/kindle", "/mcp")
                    or (p == "" and (ROOT / "index.html").is_file())
                    or (ROOT / p).is_file()
                    or (ROOT / p / "index.html").is_file()
                    or (ROOT / (p + ".html")).is_file()
                )
                if not exists:
                    errors.append(f"BROKEN_INTERNAL_LINK: {rel} -> '{h}'.")

        # 2e. Check inline <script> for crawlable bogus path literals (/word/{param} or /word/word) and ?page= query mutation
        for m in re.finditer(r"<script(?![^>]*application/ld\+json)[^>]*>(.*?)</script>", txt, re.S | re.I):
            js = m.group(1)
            # Detect /segment/{param} anywhere in JS
            for hit in set(re.findall(r"/[a-zA-Z0-9_-]+/\{[a-zA-Z0-9_-]+\}", js)):
                errors.append(f"JS_CRAWLABLE_TEMPLATE_PATH: {rel} contains literal '{hit}' in <script> (Googlebot scrapes this!).")
            # Detect #/components/... JSON Schema / OpenAPI ref literals
            for hit in set(re.findall(r"#/[a-zA-Z0-9_-]+/[a-zA-Z0-9_-]+", js)):
                errors.append(f"JS_CRAWLABLE_REF_PATH: {rel} contains literal '{hit}' in <script>.")
            # Detect ?page= query parameter mutation in JS (use #page= hash instead)
            if re.search(r'searchParams\.set\(\s*["\']page["\']', js):
                errors.append(f"QUERY_PAGE_IN_JS: {rel} writes '?page=' into URL via searchParams.set (use '#page=' hash instead).")

        # 2f. Validate JSON-LD syntax & retired URLs
        for m in re.finditer(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', txt, re.S | re.I):
            try:
                data = json.loads(m.group(1))
                dumped = json.dumps(data)
                if re.search(r"carloslucas\.de/(?:(?:de|es|pt)/)?(?:news|tools)(?:/|\")", dumped):
                    errors.append(f"OLD_URL_IN_JSONLD: {rel} references retired /news/ or /tools/ URL in JSON-LD.")
            except Exception as exc:
                errors.append(f"INVALID_JSONLD: {rel} -> {exc}")

        # 2g. Canonical, og:url & hreflang checks for indexable pages
        is_noindex = bool(re.search(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\'][^"\']*noindex', txt, re.I))
        if not is_noindex:
            url = rel_to_url(rel)
            indexable_urls[url] = rel

            m_can = re.search(r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\']([^"\']+)["\']', txt, re.I)
            if not m_can:
                errors.append(f"MISSING_CANONICAL: {rel}")
            elif m_can.group(1) != url:
                errors.append(f"CANONICAL_MISMATCH: {rel} has '{m_can.group(1)}', expected '{url}'.")

            m_og = re.search(r'<meta[^>]+property=["\']og:url["\'][^>]+content=["\']([^"\']+)["\']', txt, re.I)
            if m_og and m_can and m_og.group(1) != m_can.group(1):
                errors.append(f"OG_URL_MISMATCH: {rel} og:url='{m_og.group(1)}' != canonical='{m_can.group(1)}'.")

            hls = dict(re.findall(r'<link[^>]+rel=["\']alternate["\'][^>]+hreflang=["\']([^"\']+)["\'][^>]+href=["\']([^"\']+)["\']', txt, re.I))
            if hls:
                hreflang_map[url] = hls
                if url not in hls.values():
                    errors.append(f"HREFLANG_NO_SELF: {rel} missing self-referencing hreflang for '{url}'.")

        # 2h. Zero inline <style> or style="..." outside scrum-tools/ (Regel 3.10)
        if not rel.startswith("scrum-tools/") and rel != "404.html":
            m_inl = re.search(r"<style\b|\sstyle\s*=", txt, re.I)
            if m_inl:
                errors.append(
                    f"INLINE_STYLE_VIOLATION: {rel} contains inline style marker '{m_inl.group(0).strip()}' "
                    "(extract to assets/*.css per Section 3.10)."
                )

        # 2i. Mandatory ?v= cache-buster on /assets/*.{css,js,json} (excl. /assets/vendor/) & .min.css enforcement
        for m_asset in re.finditer(
            r'(?:href|src|data-src|data-json)=["\'](/assets/(?!vendor/)([^"\'>]+?\.(?:css|js|json))(?:\?([^"\'>]*))?)["\']',
            txt,
        ):
            full_ref, asset_rel, query = m_asset.group(1), m_asset.group(2), m_asset.group(3) or ""
            if "v=" not in query:
                errors.append(f"UNVERSIONED_ASSET: {rel} references '{full_ref}' without ?v= cache-buster.")
            if asset_rel.endswith(".css") and not asset_rel.endswith(".min.css"):
                min_candidate = ROOT / "assets" / (asset_rel[:-4] + ".min.css")
                if min_candidate.is_file():
                    errors.append(f"UNMINIFIED_CSS_REF: {rel} loads '{full_ref}' instead of minified '.min.css'.")

        # 2j. Unified 5-link Top-Nav & Footer chrome parity (Regel 3.10)
        nav_err, ftr_err = check_chrome_page(rel, txt)
        if nav_err:
            errors.append(nav_err)
        if ftr_err:
            errors.append(ftr_err)

    # 3. Verify 100% reciprocal hreflang across all multilingual pages
    for url, hls in hreflang_map.items():
        for lang, target in hls.items():
            if target not in indexable_urls:
                errors.append(f"HREFLANG_TARGET_MISSING: {indexable_urls[url]} ({lang}) -> {target}")
            elif target in hreflang_map and url not in hreflang_map[target].values():
                errors.append(f"HREFLANG_NOT_RECIPROCAL: {indexable_urls[url]} ({lang}) -> {target} does not link back.")

    # 4. Validate sitemap.xml matches indexable_urls 1:1 and contains valid XML + xhtml:link hreflang
    sm_path = ROOT / "sitemap.xml"
    if not sm_path.is_file():
        errors.append("MISSING_SITEMAP: sitemap.xml not found.")
    else:
        try:
            tree = ET.parse(sm_path)
            ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9", "xhtml": "http://www.w3.org/1999/xhtml"}
            sm_urls = set()
            for u_el in tree.findall("sm:url", ns):
                loc = u_el.find("sm:loc", ns).text.strip()
                sm_urls.add(loc)
                if loc in hreflang_map:
                    sm_hls = {l.attrib.get("hreflang"): l.attrib.get("href") for l in u_el.findall("xhtml:link", ns)}
                    if sm_hls != hreflang_map[loc]:
                        errors.append(f"SITEMAP_HREFLANG_DRIFT: {loc} sitemap hreflangs do not match HTML.")
            missing_sm = sorted(set(indexable_urls) - sm_urls)
            extra_sm = sorted(sm_urls - set(indexable_urls))
            if missing_sm:
                errors.append(f"SITEMAP_MISSING_URLS ({len(missing_sm)}): {missing_sm[:5]}")
            if extra_sm:
                errors.append(f"SITEMAP_EXTRA_URLS ({len(extra_sm)}): {extra_sm[:5]}")
        except Exception as exc:
            errors.append(f"INVALID_SITEMAP_XML: {exc}")

    # 5. Check llms.txt for ?lang=, retired routes, un-anchored vanity redirects, or owner meta labels
    llms = ROOT / "llms.txt"
    if llms.is_file():
        lt = llms.read_text(encoding="utf-8")
        if "?lang=" in lt:
            errors.append("LLMS_QUERY_LANG: llms.txt contains '?lang='.")
        for bad_vanity in ("https://carloslucas.de/scrum-cheatsheet", "https://carloslucas.de/newsletter", "https://carloslucas.de/cheatsheet"):
            if bad_vanity in lt:
                errors.append(f"LLMS_REDIRECT_VANITY: llms.txt links to redirect '{bad_vanity}' - use canonical '#...' anchor.")
        m_llms_meta = FORBIDDEN_META_LABELS_RE.search(lt)
        if m_llms_meta:
            errors.append(f"OWNER_META_LABEL: llms.txt contains forbidden internal/verification label '{m_llms_meta.group(0)}'.")

    # 6. CSS minification parity & core style.min.css byte budget (Regel 3.10)
    errors.extend(check_css_min_drifts(ROOT / "assets"))
    core_min = ROOT / "assets" / "style.min.css"
    if not core_min.is_file():
        errors.append("MISSING_CORE_MIN_CSS: assets/style.min.css does not exist.")
    else:
        core_bytes = core_min.stat().st_size
        if core_bytes > CORE_CSS_BUDGET_BYTES:
            errors.append(
                f"CSS_CORE_BUDGET_EXCEEDED: assets/style.min.css is {core_bytes} B "
                f"(exceeds {CORE_CSS_BUDGET_BYTES} B / 55 KB budget)."
            )

    # 7. UI microcopy, anti-calque, formality & markup hygiene (Regel 3.11)
    errors.extend(check_ui_copy_all(ROOT))

    # Report
    print(f"Pre-Commit Audit: {len(html_files)} HTML files | {len(indexable_urls)} indexable URLs | {len(errors)} errors | {len(warnings)} warnings")
    for w in warnings:
        print("  WARN :", w)
    for e in errors:
        print("  ERROR:", e)

    if errors:
        print("\nAUDIT FAILED - fix all errors before committing.")
        return 1
    print("\nAUDIT PASSED 100% - ready to commit.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
