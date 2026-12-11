#!/usr/bin/env python3
"""
Builds the 5-language interactive 2027 Worldwide Scrum Conferences Directory pages
for carloslucas.de from strictly primary-source-verified 2027 conference records.
"""
import json
from html import escape
from pathlib import Path

ROOT = Path("/home/antigravity/lusoluc/carloslucas-books")
DOMAIN = "https://carloslucas.de"

SLUGS = {
    "en": "/scrum-news/scrum-conferences-2027-worldwide/",
    "de": "/de/scrum-news/scrum-konferenzen-2027-weltweit/",
    "es": "/es/scrum-news/conferencias-scrum-2027-mundo/",
    "pt": "/pt/scrum-news/conferencias-scrum-2027-mundo/",
    "lt": "/lt/scrum-news/scrum-konferencijos-2027-pasaulyje/",
}

HREFLANG_MAP = [
    ("en", DOMAIN + SLUGS["en"]),
    ("de", DOMAIN + SLUGS["de"]),
    ("es-ES", DOMAIN + SLUGS["es"]),
    ("pt-PT", DOMAIN + SLUGS["pt"]),
    ("lt", DOMAIN + SLUGS["lt"]),
    ("x-default", DOMAIN + SLUGS["en"]),
]

VERIFIED_DATE_ISO = "2026-12-11"

VERIFIED_DATE_LABEL = {
    "en": "11 December 2026",
    "de": "11. Dezember 2026",
    "es": "11 de diciembre de 2026",
    "pt": "11 de dezembro de 2026",
    "lt": "2026 m. gruodžio 11 d.",
}

BYLINE_FMT = {
    "en": "By Carlos Lucas &middot; Verified: {date} &middot; {total} confirmed events on 5 continents",
    "de": "Von Carlos Lucas &middot; Stand der Prüfung: {date} &middot; {total} bestätigte Termine auf 5 Kontinenten",
    "es": "Por Carlos Lucas &middot; Revisión verificada: {date} &middot; {total} eventos en 5 continentes",
    "pt": "Por Carlos Lucas &middot; Verificado a {date} &middot; {total} eventos confirmados em 5 continentes",
    "lt": "Autorius: Carlos Lucas &middot; Patikrinta: {date} &middot; {total} renginiai 5 žemynuose",
}

WHY_ATTEND = {
    "en": {
        "title": "Why attending a conference still pays off in the age of AI and webinars",
        "p1": "Keynote clips sit on YouTube and AI can summarise a framework in seconds. The real reason a good Scrum conference still matters rarely appears on a slide deck: it happens in the hallway between sessions, inside a two-hour workshop, or over coffee with someone from another industry who hit the exact same bottleneck six months ago and speaks honestly about what worked and what failed.",
        "p2": "Stepping away from daily firefighting for one or two days buys perspective, reminds you that other teams wrestle with the very same cross-department friction, and sends you back on Monday morning with one concrete experiment worth testing.",
    },
    "de": {
        "title": "Warum sich eine Scrum-Konferenz auch heute noch lohnt",
        "p1": "Keynotes gibt es auf YouTube, Zusammenfassungen per KI in Sekunden. Der eigentliche Grund für eine gute Konferenz steht deshalb selten auf der Folie, sondern passiert dazwischen: im Flurgespräch, im zweistündigen Workshop oder beim Kaffee mit jemandem aus einer anderen Branche, der vor sechs Monaten exakt denselben Stau zwischen Fachbereich, IT und Management hatte – und offen erzählt, was geholfen hat und was gescheitert ist.",
        "p2": "Ein oder zwei Tage raus aus dem täglichen Feuerlöschen schaffen Abstand, zeigen ungeschminkt, dass andere Teams mit denselben Blockaden kämpfen, und bringen statt abstrakter Theorie mindestens ein konkretes Experiment für Montagmorgen mit zurück.",
    },
    "es": {
        "title": "Por qué sigue mereciendo la pena asistir a una conferencia hoy",
        "p1": "Las ponencias están en YouTube y la IA resume cualquier marco en segundos. El valor real de una buena conferencia de Scrum rara vez está en las diapositivas: ocurre en los pasillos entre sesiones, en un taller práctico o en una charla franca con alguien de otro sector que vivió el mismo cuello de botella hace seis meses y cuenta sin filtros qué funcionó y qué falló.",
        "p2": "Salir uno o dos días de las urgencias diarias devuelve perspectiva, recuerda que otros equipos lidian con los mismos bloqueos entre áreas y aporta una mejora concreta para probar el lunes siguiente.",
    },
    "pt": {
        "title": "Porque ainda vale a pena ir a uma conferência hoje",
        "p1": "As palestras estão no YouTube e a IA resume qualquer método em segundos. O verdadeiro valor de uma boa conferência de Scrum raramente está nos diapositivos: acontece nos corredores entre sessões, num workshop prático ou numa conversa franca com alguém de outro setor que enfrentou o mesmo estrangulamento há seis meses e conta abertamente o que resultou e o que falhou.",
        "p2": "Sair um ou dois dias do ritmo diário de apagar fogos devolve perspetiva, mostra sem filtros que outras equipas enfrentam os mesmos atritos entre áreas e traz de volta uma experiência concreta para testar na segunda-feira seguinte.",
    },
    "lt": {
        "title": "Kodėl konferencijos vis dar vertos laiko DI ir vebinarų amžiuje",
        "p1": "Pranešimus galima peržiūrėti „YouTube“, o DI per kelias sekundes apibendrina bet kurią metodiką. Tikroji geros Scrum konferencijos vertė retai telpa skaidrėse: ji gimsta koridoriuje tarp sesijų, praktinėse dirbtuvėse ar atvirame pokalbyje su kito sektoriaus kolega, kuris prieš pusmetį susidūrė su tuo pačiu trikdžiu ir sąžiningai pasakoja, kas suveikė, o kas nepavyko.",
        "p2": "Viena ar dvi dienos toliau nuo kasdienio gaisrų gesinimo grąžina platesnį žvilgsį, parodo, kad su tomis pačiomis kliūtimis susiduria ir kitos komandos, ir padeda pirmadienį grįžti su vienu konkrečiu pagerinimu.",
    },
}

FINEPRINT_HEAD = {
    "en": "Methodological note &amp; update cycle (verified {date}):",
    "de": "Hinweis zur Datenprüfung &amp; Aktualisierung (Stand: {date}):",
    "es": "Nota metodológica y actualización (revisión: {date}):",
    "pt": "Nota metodológica e atualização (estado a {date}):",
    "lt": "Duomenų tikrinimo ir atnaujinimo pastaba ({date}):",
}

FINEPRINT_MONTHLY = {
    "en": "This directory is reviewed once a month against official organiser websites to check whether events remain scheduled, update newly published venues and ticket pricing, mark sold-out passes, and add newly announced 2027 conferences.",
    "de": "Dieses Verzeichnis wird einmal im Monat direkt anhand der offiziellen Veranstalterseiten abgeglichen: auf weiterhin bestehende Termine, veröffentlichte Locations, aktuelle Ticketpreise, Ausverkauft-Meldungen sowie neu angekündigte Konferenzen 2027.",
    "es": "Este directorio se revisa una vez al mes directamente frente a las webs oficiales para comprobar si los eventos siguen activos, actualizar sedes y precios de entradas, indicar aforos agotados y añadir nuevas citas confirmadas en 2027.",
    "pt": "Este diretório é revisto mensalmente diretamente nas páginas oficiais das organizações para confirmar se os eventos se mantêm ativos, atualizar espaços, preços de bilhetes, lotação esgotada e novas conferências anunciadas para 2027.",
    "lt": "Šis sąrašas kartą per mėnesį tikrinamas oficialiose organizatorių svetainėse: patvirtinama, ar renginiai vis dar vyksta, atnaujinamos vietos, bilietų kainos, išpirkti bilietai ir naujai paskelbtos 2027 m. konferencijos.",
}

PRICE_LABEL = {
    "en": "Tickets / Price",
    "de": "Tickets / Preis",
    "es": "Entradas / Precio",
    "pt": "Bilhetes / Preço",
    "lt": "Bilietai / Kaina",
}

STATUS_LABELS = {
    "en": {"sold-out": "Sold Out", "waitlist": "Waitlist", "past": "Completed", "cancelled": "Cancelled"},
    "de": {"sold-out": "Ausverkauft", "waitlist": "Warteliste", "past": "Bereits stattgefunden", "cancelled": "Abgesagt"},
    "es": {"sold-out": "Agotado", "waitlist": "Lista de espera", "past": "Celebrado", "cancelled": "Cancelado"},
    "pt": {"sold-out": "Esgotado", "waitlist": "Lista de espera", "past": "Realizado", "cancelled": "Cancelado"},
    "lt": {"sold-out": "Išpirkta", "waitlist": "Laukiančiųjų sąrašas", "past": "Įvyko", "cancelled": "Atšaukta"},
}

EVENT_DATES = {
    "rsg-tokyo-2027": ("2027-01-06", "2027-01-08"),
    "aonw-2027": ("2027-02-19", "2027-02-20"),
    "scanagile-2027": ("2027-03-10", "2027-03-11"),
    "aic-miami-2027": ("2027-03-13", "2027-03-13"),
    "agile-france-2027": ("2027-03-18", "2027-03-19"),
    "agile-austria-2027": ("2027-04-29", "2027-04-30"),
    "trends-sp-2027": ("2027-05-04", "2027-05-07"),
    "rsg-singapore-2027": ("2027-05-06", "2027-05-06"),
    "agile-manchester-2027": ("2027-05-12", "2027-05-13"),
    "rsg-lisbon-2027": ("2027-05-20", "2027-05-20"),
    "xp-2027": ("2027-05-31", "2027-06-03"),
    "trends-nordeste-2027": ("2027-06-01", "2027-06-30"),
    "scrum-day-de-2027": ("2027-06-17", "2027-06-17"),
    "aotb-2027": ("2027-07-01", "2027-07-02"),
    "rsg-bengaluru-2027": ("2027-07-09", "2027-07-10"),
    "agile2027-sandiego": ("2027-08-09", "2027-08-11"),
    "rsg-taipei-2027": ("2027-08-14", "2027-08-14"),
    "rsg-cape-town-2027": ("2027-08-26", "2027-08-27"),
    "trends-gov-2027": ("2027-08-30", "2027-09-02"),
    "rsg-shanghai-2027": ("2027-09-11", "2027-09-12"),
    "scrum-day-madison-2027": ("2027-09-16", "2027-09-16"),
    "agile-prague-2027": ("2027-09-20", "2027-09-21"),
    "rsg-dubai-2027": ("2027-10-14", "2027-10-15"),
    "rsg-central-america-2027": ("2027-11-05", "2027-11-06"),
    "scrum-day-europe-2027": ("2027-12-09", "2027-12-09"),
    "scrum-day-brazil-2027": ("", ""),
}

PREVIEW_UI = {
    "en": {
        "preview_count_tpl": "Next <strong>{n}</strong> upcoming events (out of {total} verified 2027 conferences)",
        "show_all": "Show all {total}",
        "show_next3": "Show next 3 upcoming",
    },
    "de": {
        "preview_count_tpl": "Die <strong>{n}</strong> nächsten kommenden Events (von {total} geprüften Konferenzen 2027)",
        "show_all": "Alle {total} anzeigen",
        "show_next3": "Nur die 3 nächsten anzeigen",
    },
    "es": {
        "preview_count_tpl": "Los <strong>{n}</strong> próximos eventos más cercanos (de {total} conferencias verificadas de 2027)",
        "show_all": "Mostrar las {total}",
        "show_next3": "Mostrar solo las 3 próximas",
    },
    "pt": {
        "preview_count_tpl": "Os <strong>{n}</strong> próximos eventos mais próximos (de {total} conferências verificadas de 2027)",
        "show_all": "Mostrar todas ({total})",
        "show_next3": "Mostrar apenas as 3 próximas",
    },
    "lt": {
        "preview_count_tpl": "Artimiausi <strong>{n}</strong> būsimi renginiai (iš {total} patikrintų 2027 m. konferencijų)",
        "show_all": "Rodyti visas ({total})",
        "show_next3": "Rodyti tik 3 artimiausias",
    },
}

UI = {
    "en": {
        "html_lang": "en-GB",
        "og_locale": "en_GB",
        "jsonld_lang": "en-GB",
        "title": "Scrum Conferences 2027 Worldwide: Search & Continent Guide | Carlos Lucas",
        "meta_desc": "Primary-source-verified directory of 26 confirmed 2027 Scrum and Agile conferences across Europe, North America, South America, Asia, and Africa, with live search by city, country, timeframe, and venue plus continental recommendations.",
        "skip": "Skip to content",
        "nav_label": "Primary navigation",
        "nav_book": "The Book",
        "nav_book_title": "The Number on the Wall: A Business Novel About Scrum Beyond IT",
        "nav_tools": "Tools",
        "nav_tools_title": "Free Scrum tools for non-IT teams",
        "nav_news": "News",
        "nav_news_title": "Scrum Beyond IT news and field guides",
        "nav_cta": "Cheat Sheet",
        "nav_cta_title": "Free One-Page Scrum Cheat Sheet",
        "home_href": "/",
        "tools_href": "/scrum-tools/",
        "news_href": "/scrum-news/",
        "cta_href": "/#scrum-cheatsheet",
        "lang_label": "Language switcher",
        "crumb_last": "Scrum Conferences 2027",
        "eyebrow": "Research Directory · 2027 Global Calendar",
        "h1": "Scrum Conferences 2027 Worldwide: Search Directory & Continent Picks",
        "lead": "Where can Scrum Masters, Product Owners, and non-IT teams actually go in 2027? Here are 26 primary-source-confirmed Scrum and Agile conferences across five continents, searchable by continent, country, city, timeframe, and venue, with an honest recommendation for every region.",
        "meta_line": "By Carlos Lucas &middot; Verified: 11 December 2026 &middot; 26 confirmed events on 5 continents",
        "method_title": "Research standard (verified as of 11 December 2026):",
        "method_p1": "Every entry below was checked directly against the official organiser website, official Scrum Alliance calendar, or official ticketing page. Zero dates, speakers, or venues have been carried over blindly from 2026: wherever an organiser has confirmed the 2027 event and city but not yet published the venue, it is explicitly marked <strong>TBA (not yet announced)</strong>.",
        "method_p2": "An important shift for 2027: Scrum Alliance notes schedule changes for Global Scrum Gatherings and is concentrating strongly on locally hosted <strong>Regional Scrum Gatherings (RSG)</strong> across Asia, Europe, Africa, and Central America (9 confirmed for 2027 so far). In Africa and parts of Latin America outside Brazil, several community events only publish 2027 dates three to six months ahead; unconfirmed events and spam directories were excluded.",
        "stat_sub": {
            "europe": "Top: 20. Scrum Day Stuttgart",
            "north-america": "Top: Agile2027 San Diego",
            "south-america": "Top: Trends São Paulo",
            "asia": "Top: RSG Tokyo (Hybrid)",
            "africa": "Top: RSG Cape Town",
        },
        "continents": {
            "all": "All continents",
            "europe": "Europe",
            "north-america": "North America",
            "south-america": "South America",
            "asia": "Asia",
            "africa": "Africa",
        },
        "quarters": {
            "all": "All timeframes (2027)",
            "q1": "Q1 2027 (Jan – Mar)",
            "q2": "Q2 2027 (Apr – Jun)",
            "q3": "Q3 2027 (Jul – Sep)",
            "q4": "Q4 2027 (Oct – Dec)",
            "tba": "2027 confirmed (date TBA)",
        },
        "formats": {
            "all": "All formats & picks",
            "recommended": "Continent top picks only (5)",
            "in-person": "On-site only",
            "hybrid": "Hybrid (On-site + Online)",
        },
        "format_labels": {
            "in-person": "On-site",
            "hybrid": "Hybrid",
        },
        "explorer_h2": "Interactive 2027 Conference Finder",
        "jump_picks": "Jump to 5 Continent Picks &darr;",
        "search_label": "Search (city, country, venue, keyword)",
        "search_ph": "e.g. Stuttgart, Tokyo, Hybrid, Frei Caneca...",
        "country_label": "Country",
        "country_all": "All countries",
        "quarter_label": "Timeframe",
        "format_label": "Format / Picks",
        "count_tpl": "Showing <strong>{n}</strong> of {total} verified 2027 events",
        "reset_btn": "Reset filters",
        "empty_text": "No verified 2027 conference matches your current filter combination.",
        "pick_badge": "Continent Pick",
        "lbl_city_country": "Place & Country",
        "lbl_dates": "Timeframe",
        "lbl_venue": "Location",
        "lbl_organizer": "Organiser",
        "cta_official": "Official event page &rarr;",
        "source_badge": "Primary source verified",
        "rec_h2": "Editorial Picks: One Reasoned Recommendation per Continent",
        "rec_intro": "Budget and travel days are finite. If you can only attend one conference per continent in 2027, these five picks stand out based on verified format depth, accessibility, and practical value for Scrum and Beyond-IT teams.",
        "rec_alt_label": "Strong alternative:",
        "check_title": "Checklist: 4 quick checks before booking your 2027 conference pass",
        "check_preview": "How to tell a real practitioner conference from slide-deck tourism before booking flights.",
        "check_badge": "4 checks",
        "check_items": [
            ("1. Real case studies over framework sermons:", "Look at the organiser's archive or track list for honest reports explaining what failed in real operations, not just idealised Scrum posters."),
            ("2. Non-IT applicability:", "If you work in procurement, operations, HR, finance, or public administration, check explicitly whether tracks cover Product Ownership, flow, leadership, or public sector delivery beyond code."),
            ("3. Small-group exchange included:", "Open Space sessions, Coaches Clinics, or two-hour workshops reliably deliver more practical clarity than six parallel keynotes."),
            ("4. Travel vs. Hybrid balance:", "For international inspiration without long-haul flights, hybrid flagships like <em>RSG Tokyo</em> (English track + simultaneous translation) and <em>Agile Austria</em> give high access for low overhead."),
        ],
        "check_note": "Before asking for travel budget, note one real bottleneck your team wants to solve in 2027. A good conference sends you back on Monday with a concrete countermeasure, not just a thicker stack of slide decks.",
        "chips": [
            ("/scrum-news/scrum-year-in-review-2026/", "2026 Scrum Year in Review"),
            ("/scrum-plain-english/", "Scrum in Plain English"),
            ("/scrum-tools/daily-timer/", "15-Minute Daily Timer"),
            ("/scrum-news/", "All News & Guides"),
        ],
        "closing_h3": "Experience Scrum beyond IT as a story",
        "closing_p": "In <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767), a spare parts team in Hamburg discovers what changes when polite green status reports drop away and honest numbers finally go up on the wall.",
        "closing_p1": "Explore The Number on the Wall",
        "closing_p2": "Free One-Page Cheat Sheet",
        "nav_prev": "&larr; All News &amp; Field Blueprints",
        "nav_next": "Read 2026 Scrum Year in Review &rarr;",
        "nav_next_href": "/scrum-news/scrum-year-in-review-2026/",
        "footer_editions_label": "Language:",
        "footer_editions_note": "English First Edition active. German, Spanish, Portuguese, and Lithuanian editions planned.",
        "footer_plain": "Scrum in Plain English",
        "footer_plain_href": "/scrum-plain-english/",
        "footer_imprint": "Imprint",
        "footer_tm": "Trademarks &amp; Licences",
        "footer_privacy": "Privacy",
    },
    "de": {
        "html_lang": "de",
        "og_locale": "de_DE",
        "jsonld_lang": "de",
        "title": "Scrum-Konferenzen 2027 weltweit: Suche & Empfehlungen | Carlos Lucas",
        "meta_desc": "Quellengeprüfte Anlaufstelle für 26 bestätigte Scrum- und Agile-Konferenzen 2027 in Europa, Nordamerika, Südamerika, Asien und Afrika mit Live-Suche nach Ort, Land, Zeitraum und Location sowie fundierter Empfehlung pro Kontinent.",
        "skip": "Zum Inhalt springen",
        "nav_label": "Hauptnavigation",
        "nav_book": "Das Buch",
        "nav_book_title": "The Number on the Wall: Business-Roman über Scrum außerhalb der IT",
        "nav_tools": "Tools",
        "nav_tools_title": "Kostenlose Scrum-Tools für Teams außerhalb der IT",
        "nav_news": "News",
        "nav_news_title": "Scrum-News und Praxisleitfäden",
        "nav_cta": "Cheat Sheet",
        "nav_cta_title": "Kostenloses 1-Seiten-Scrum-Cheat-Sheet",
        "home_href": "/de/",
        "tools_href": "/scrum-tools/#lang=de",
        "news_href": "/de/scrum-news/",
        "cta_href": "/de/#scrum-cheatsheet",
        "lang_label": "Sprachauswahl",
        "crumb_last": "Scrum-Konferenzen 2027",
        "eyebrow": "Recherchierter Kalender · Weltweite Anlaufstelle 2027",
        "h1": "Scrum-Konferenzen 2027 weltweit: Verzeichnis mit Suchfunktion & Kontinent-Empfehlungen",
        "lead": "Welche Scrum- und Agile-Konferenzen finden 2027 wirklich statt? Dieses Verzeichnis bündelt 26 direkt an den Primärquellen geprüfte Veranstaltungen auf fünf Kontinenten, durchsuchbar nach Kontinent, Land, Ort, Zeitraum und Location, inklusive einer begründeten Empfehlung pro Kontinent.",
        "meta_line": "Von Carlos Lucas &middot; Stand der Prüfung: 11. Dezember 2026 &middot; 26 bestätigte Termine auf 5 Kontinenten",
        "method_title": "Faktencheck-Standard (Stand: 11. Dezember 2026):",
        "method_p1": "Jeder einzelne Eintrag wurde direkt auf der offiziellen Veranstalterseite, im offiziellen Kalender der Scrum Alliance oder auf der offiziellen Ticketseite gegengeprüft. Keine Angabe wurde aus 2026 fortgeschrieben oder hinzugedichtet: Stehen Termin und Stadt für 2027 fest, fehlt aber noch der exakte Veranstaltungsort, ist die Location ausdrücklich als <strong>Noch nicht bekanntgegeben (TBA)</strong> markiert.",
        "method_p2": "Wichtiger Hinweis zur Planung 2027: Die Scrum Alliance passt ihren Kalender der Global Scrum Gatherings an und verlagert den Schwerpunkt stark auf lokal organisierte <strong>Regional Scrum Gatherings (RSG)</strong> in Asien, Europa, Afrika und Mittelamerika (bereits 9 Termine für 2027 bestätigt). In Afrika sowie in Teilen Südamerikas außerhalb Brasiliens veröffentlichen Community-Events ihre Termine oft erst drei bis sechs Monate vorab; unbestätigte Events und Spam-Verzeichnisse wurden bewusst ausgeschlossen.",
        "stat_sub": {
            "europe": "Tipp: 20. Scrum Day Stuttgart",
            "north-america": "Tipp: Agile2027 San Diego",
            "south-america": "Tipp: Trends São Paulo",
            "asia": "Tipp: RSG Tokio (Hybrid)",
            "africa": "Tipp: RSG Kapstadt (SGZA)",
        },
        "continents": {
            "all": "Alle Kontinente",
            "europe": "Europa",
            "north-america": "Nordamerika",
            "south-america": "Südamerika",
            "asia": "Asien",
            "africa": "Afrika",
        },
        "quarters": {
            "all": "Alle Zeiträume (2027)",
            "q1": "Q1 2027 (Jan – Mär)",
            "q2": "Q2 2027 (Apr – Jun)",
            "q3": "Q3 2027 (Jul – Sep)",
            "q4": "Q4 2027 (Okt – Dez)",
            "tba": "2027 bestätigt (Termin TBA)",
        },
        "formats": {
            "all": "Alle Formate & Tipps",
            "recommended": "Nur Kontinent-Empfehlungen (5)",
            "in-person": "Nur vor Ort",
            "hybrid": "Hybrid (Vor Ort + Online)",
        },
        "format_labels": {
            "in-person": "Vor Ort",
            "hybrid": "Hybrid",
        },
        "explorer_h2": "Konferenz-Suche 2027 (Ort, Land, Zeitraum & Location)",
        "jump_picks": "Direkt zu den 5 Kontinent-Empfehlungen &darr;",
        "search_label": "Suche (Ort, Land, Location, Stichwort)",
        "search_ph": "z. B. Stuttgart, Tokio, Hybrid, Frei Caneca...",
        "country_label": "Land",
        "country_all": "Alle Länder",
        "quarter_label": "Zeitraum",
        "format_label": "Format / Auswahl",
        "count_tpl": "Zeige <strong>{n}</strong> von {total} geprüften Veranstaltungen 2027",
        "reset_btn": "Filter zurücksetzen",
        "empty_text": "Keine geprüfte Konferenz 2027 passt zu dieser Filterkombination.",
        "pick_badge": "Kontinent-Empfehlung",
        "lbl_city_country": "Ort & Land",
        "lbl_dates": "Zeitraum",
        "lbl_venue": "Location",
        "lbl_organizer": "Veranstalter",
        "cta_official": "Zur offiziellen Eventseite &rarr;",
        "source_badge": "Primärquelle geprüft",
        "rec_h2": "Begründete Empfehlung pro Kontinent",
        "rec_intro": "Reisebudget und Arbeitstage sind begrenzt. Wenn du 2027 pro Kontinent nur eine Scrum- oder Agile-Veranstaltung besuchst, liefern diese fünf Favoriten den höchsten Praxisnutzen für Scrum Masters, Product Owners und Teams außerhalb der IT.",
        "rec_alt_label": "Starke Alternative:",
        "check_title": "Checkliste: 4 schnelle Prüfungen vor der Ticketbuchung 2027",
        "check_preview": "Woran du echte Praxiskonferenzen von reinem Folien-Tourismus unterscheidest.",
        "check_badge": "4 Checks",
        "check_items": [
            ("1. Echte Praxisberichte statt Methoden-Folien:", "Prüfe im Programmarchiv, ob Referenten offen über gescheiterte Versuche und reale Übergaben sprechen statt nur ideale Lehrbuch-Tafeln zu zeigen."),
            ("2. Relevanz außerhalb der IT:", "Für Einkauf, Operations, HR, Finanzen oder Verwaltung lohnt der Blick auf Tracks zu Product Ownership, Durchlaufzeit, Führung und Governance jenseits von Code."),
            ("3. Austausch auf Augenhöhe:", "Konferenzen mit Open Space, Coaches Clinic oder zweistündigen Workshops bringen für Montagmorgen spürbar mehr als sechs reine Frontal-Keynotes."),
            ("4. Reiseweg vs. Hybrid-Zugang:", "Wer internationale Impulse ohne Langstreckenflug sucht, erhält bei Hybrid-Formaten wie dem <em>RSG Tokio</em> (inkl. englischem Track) oder <em>Agile Austria</em> maximalen Inhalt bei geringem Aufwand."),
        ],
        "check_note": "Bevor du Reisebudget beantragst, notiere einen konkreten Engpass, den euer Team 2027 lösen will. Eine gute Konferenz liefert am Montag einen prüfbaren Gegenimpuls und keinen dickeren Stapel Folien.",
        "chips": [
            ("/de/scrum-news/scrum-jahresrueckblick-2026/", "Scrum-Jahresrückblick 2026"),
            ("/de/scrum-klartext/", "Scrum im Klartext"),
            ("/scrum-tools/daily-timer/#lang=de", "15-Minuten-Daily-Timer"),
            ("/de/scrum-news/", "Alle News & Praxisleitfäden"),
        ],
        "closing_h3": "Scrum außerhalb der IT als Geschichte erleben",
        "closing_p": "In <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767) entdeckt ein Hamburger Ersatzteil-Team, was sich verändert, wenn geschönte grüne Statusberichte fallen und endlich Klarheit an der Wand hängt.",
        "closing_p1": "Zu The Number on the Wall",
        "closing_p2": "Kostenloses 1-Seiten-Cheat-Sheet",
        "nav_prev": "&larr; Alle News &amp; Praxisleitfäden",
        "nav_next": "Zum Scrum-Jahresrückblick 2026 &rarr;",
        "nav_next_href": "/de/scrum-news/scrum-jahresrueckblick-2026/",
        "footer_editions_label": "Sprache:",
        "footer_editions_note": "Englische Erstausgabe aktiv. Deutsche, spanische, portugiesische und litauische Ausgaben geplant.",
        "footer_plain": "Scrum im Klartext",
        "footer_plain_href": "/de/scrum-klartext/",
        "footer_imprint": "Impressum",
        "footer_tm": "Marken &amp; Lizenzen",
        "footer_privacy": "Datenschutz",
    },
    "es": {
        "html_lang": "es-ES",
        "og_locale": "es_ES",
        "jsonld_lang": "es-ES",
        "title": "Conferencias Scrum 2027 en el mundo: Buscador y recomendaciones | Carlos Lucas",
        "meta_desc": "Directorio verificado en fuentes oficiales de 26 conferencias Scrum y Agile confirmadas en 2027 en Europa, Norteamérica, Sudamérica, Asia y África, con buscador por ciudad, país, fechas y sede.",
        "skip": "Ir al contenido",
        "nav_label": "Navegación principal",
        "nav_book": "El libro",
        "nav_book_title": "The Number on the Wall: Novela empresarial sobre Scrum fuera de TI",
        "nav_tools": "Herramientas",
        "nav_tools_title": "Herramientas gratuitas de Scrum fuera de TI",
        "nav_news": "Noticias",
        "nav_news_title": "Noticias y guías prácticas de Scrum",
        "nav_cta": "Hoja resumen",
        "nav_cta_title": "Hoja resumen gratuita de Scrum en una página",
        "home_href": "/es/",
        "tools_href": "/scrum-tools/#lang=es",
        "news_href": "/es/scrum-news/",
        "cta_href": "/es/#scrum-cheatsheet",
        "lang_label": "Selector de idioma",
        "crumb_last": "Conferencias Scrum 2027",
        "eyebrow": "Directorio verificado · Calendario mundial 2027",
        "h1": "Conferencias Scrum 2027 en el mundo: Buscador y recomendaciones por continente",
        "lead": "¿Qué eventos de Scrum y Agile están realmente confirmados para 2027? Reunimos 26 conferencias verificadas en cinco continentes directamente en sus webs oficiales, con filtro por continente, país, ciudad, trimestre y sede, más una recomendación argumentada por región.",
        "meta_line": "Por Carlos Lucas &middot; Revisión verificada: 11 de diciembre de 2026 &middot; 26 eventos en 5 continentes",
        "method_title": "Criterio de verificación (fecha de corte: 11 de diciembre de 2026):",
        "method_p1": "Cada ficha se contrastó directamente con la web oficial del evento, el calendario oficial de Scrum Alliance o la taquilla oficial. No se ha copiado ninguna sede ni fecha de 2026 sin confirmación expresa: cuando el evento y la ciudad existen para 2027 pero la sede aún no es pública, consta explícitamente como <strong>Por confirmar (TBA)</strong>.",
        "method_p2": "Cambio relevante en 2027: Scrum Alliance está reorganizando sus Global Scrum Gatherings y prioriza los <strong>Regional Scrum Gatherings (RSG)</strong> locales en Asia, Europa, África y Centroamérica (ya hay 9 confirmados para 2027). En África y parte de Sudamérica fuera de Brasil muchos eventos comunitarios anuncian fechas entre tres y seis meses antes.",
        "stat_sub": {
            "europe": "Elección: 20. Scrum Day Stuttgart",
            "north-america": "Elección: Agile2027 San Diego",
            "south-america": "Elección: Trends São Paulo",
            "asia": "Elección: RSG Tokio (Híbrido)",
            "africa": "Elección: RSG Ciudad del Cabo",
        },
        "continents": {
            "all": "Todos los continentes",
            "europe": "Europa",
            "north-america": "Norteamérica",
            "south-america": "Sudamérica",
            "asia": "Asia",
            "africa": "África",
        },
        "quarters": {
            "all": "Cualquier fecha (2027)",
            "q1": "T1 2027 (Ene – Mar)",
            "q2": "T2 2027 (Abr – Jun)",
            "q3": "T3 2027 (Jul – Sep)",
            "q4": "T4 2027 (Oct – Dic)",
            "tba": "2027 confirmado (fecha TBA)",
        },
        "formats": {
            "all": "Todos los formatos y elegidos",
            "recommended": "Solo elegidos por continente (5)",
            "in-person": "Solo presencial",
            "hybrid": "Híbrido (Presencial + Online)",
        },
        "format_labels": {
            "in-person": "Presencial",
            "hybrid": "Híbrido",
        },
        "explorer_h2": "Buscador de Conferencias 2027",
        "jump_picks": "Ir a las 5 recomendaciones por continente &darr;",
        "search_label": "Buscar (ciudad, país, sede, tema)",
        "search_ph": "Ej.: Stuttgart, Tokio, Híbrido, Frei Caneca...",
        "country_label": "País",
        "country_all": "Todos los países",
        "quarter_label": "Periodo",
        "format_label": "Formato / Selección",
        "count_tpl": "Mostrando <strong>{n}</strong> de {total} conferencias verificadas de 2027",
        "reset_btn": "Restablecer filtros",
        "empty_text": "Ninguna conferencia verificada de 2027 coincide con los filtros actuales.",
        "pick_badge": "Recomendación",
        "lbl_city_country": "Ciudad y país",
        "lbl_dates": "Fechas",
        "lbl_venue": "Sede / Lugar",
        "lbl_organizer": "Organiza",
        "cta_official": "Web oficial del evento &rarr;",
        "source_badge": "Fuente oficial verificada",
        "rec_h2": "Recomendación argumentada por continente",
        "rec_intro": "Con presupuesto y días de viaje limitados, estas cinco citas destacan en cada continente por su solidez práctica, transparencia organizativa y utilidad real para Scrum Masters, Product Owners y áreas fuera de TI.",
        "rec_alt_label": "Alternativa sólida:",
        "check_title": "Lista de comprobación antes de reservar tu entrada en 2027",
        "check_preview": "Cuatro señales rápidas para elegir experiencias prácticas reales y evitar congresos puramente comerciales.",
        "check_badge": "4 claves",
        "check_items": [
            ("1. Casos reales frente a teoría en diapositivas:", "Revisa ediciones anteriores para comprobar si los ponentes comparten fracasos operativos y aprendizajes reales."),
            ("2. Utilidad fuera del código:", "Para compras, operaciones, RR. HH., finanzas o sector público, busca sesiones sobre flujo de entrega, liderazgo y Product Ownership aplicado."),
            ("3. Espacios de diálogo práctico:", "Los formatos con Open Space, Coaches Clinic o talleres de dos horas aportan mucho más criterio práctico que las charlas frontales sucesivas."),
            ("4. Viaje frente a opción híbrida:", "Eventos como <em>RSG Tokio</em> (pista en inglés y traducción simultánea) o <em>Agile Austria</em> permiten asistir sin grandes desplazamientos."),
        ],
        "check_note": "Antes de pedir presupuesto de viaje, define un cuello de botella real de tu equipo para 2027. Un buen evento se nota el lunes siguiente en el tablero.",
        "chips": [
            ("/es/scrum-news/scrum-resumen-anual-2026/", "Resumen anual Scrum 2026"),
            ("/es/scrum-claro/", "Scrum en español claro"),
            ("/scrum-tools/daily-timer/#lang=es", "Temporizador Daily 15 min"),
            ("/es/scrum-news/", "Todas las noticias y guías"),
        ],
        "closing_h3": "Vive Scrum fuera de TI a través de una historia",
        "closing_p": "En <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767), un equipo de repuestos en Hamburgo descubre qué cambia cuando desaparecen los informes maquillados en verde y la verdad cuelga por fin en la pared.",
        "closing_p1": "Ver The Number on the Wall",
        "closing_p2": "Hoja resumen gratuita de 1 página",
        "nav_prev": "&larr; Todas las noticias y guías",
        "nav_next": "Leer resumen anual Scrum 2026 &rarr;",
        "nav_next_href": "/es/scrum-news/scrum-resumen-anual-2026/",
        "footer_editions_label": "Idioma:",
        "footer_editions_note": "Primera edición en inglés activa. Ediciones en español, alemán, portugués y lituano previstas.",
        "footer_plain": "Scrum en español claro",
        "footer_plain_href": "/es/scrum-claro/",
        "footer_imprint": "Aviso legal",
        "footer_tm": "Marcas y licencias",
        "footer_privacy": "Privacidad",
    },
    "pt": {
        "html_lang": "pt-PT",
        "og_locale": "pt_PT",
        "jsonld_lang": "pt-PT",
        "title": "Conferências Scrum 2027 no mundo: Pesquisa e escolhas | Carlos Lucas",
        "meta_desc": "Diretório verificado diretamente em fontes oficiais com 26 conferências Scrum e Agile confirmadas para 2027 na Europa, América do Norte, América do Sul, Ásia e África, com pesquisa por cidade, país, datas e local.",
        "skip": "Ir para o conteúdo",
        "nav_label": "Navegação principal",
        "nav_book": "O livro",
        "nav_book_title": "The Number on the Wall: Romance empresarial sobre Scrum fora de TI",
        "nav_tools": "Ferramentas",
        "nav_tools_title": "Ferramentas gratuitas de Scrum fora de TI",
        "nav_news": "Notícias",
        "nav_news_title": "Notícias e guias práticos de Scrum",
        "nav_cta": "Folha resumo",
        "nav_cta_title": "Folha resumo gratuita de Scrum numa página",
        "home_href": "/pt/",
        "tools_href": "/scrum-tools/#lang=pt",
        "news_href": "/pt/scrum-news/",
        "cta_href": "/pt/#scrum-cheatsheet",
        "lang_label": "Seletor de idioma",
        "crumb_last": "Conferências Scrum 2027",
        "eyebrow": "Diretório verificado · Calendário global 2027",
        "h1": "Conferências Scrum 2027 no mundo: Pesquisa e escolhas por continente",
        "lead": "Que conferências de Scrum e Agile estão mesmo confirmadas para 2027? Reunimos 26 eventos verificados em cinco continentes diretamente nas fontes oficiais, pesquisáveis por continente, país, cidade, período e local, com uma recomendação fundamentada por região.",
        "meta_line": "Por Carlos Lucas &middot; Verificado a 11 de dezembro de 2026 &middot; 26 eventos confirmados em 5 continentes",
        "method_title": "Critério de verificação (estado a 11 de dezembro de 2026):",
        "method_p1": "Cada registo foi validado diretamente na página oficial da organização, no calendário oficial da Scrum Alliance ou na bilheteira oficial. Nenhuma data ou local de 2026 foi copiado automaticamente: sempre que a organização confirmou o evento e a cidade para 2027 mas ainda não anunciou o espaço exato, aparece explicitamente como <strong>A anunciar (TBA)</strong>.",
        "method_p2": "Mudança importante em 2027: a Scrum Alliance está a ajustar o calendário dos Global Scrum Gatherings e a apostar fortemente nos <strong>Regional Scrum Gatherings (RSG)</strong> locais na Ásia, Europa, África e América Central (9 edições já confirmadas para 2027). Em África e fora do Brasil na América do Sul, vários encontros comunitários só anunciam datas três a seis meses antes.",
        "stat_sub": {
            "europe": "Escolha: 20. Scrum Day Estugarda",
            "north-america": "Escolha: Agile2027 San Diego",
            "south-america": "Escolha: Trends São Paulo",
            "asia": "Escolha: RSG Tóquio (Híbrido)",
            "africa": "Escolha: RSG Cidade do Cabo",
        },
        "continents": {
            "all": "Todos os continentes",
            "europe": "Europa",
            "north-america": "América do Norte",
            "south-america": "América do Sul",
            "asia": "Ásia",
            "africa": "África",
        },
        "quarters": {
            "all": "Qualquer período (2027)",
            "q1": "T1 2027 (Jan – Mar)",
            "q2": "T2 2027 (Abr – Jun)",
            "q3": "T3 2027 (Jul – Set)",
            "q4": "T4 2027 (Out – Dez)",
            "tba": "2027 confirmado (data TBA)",
        },
        "formats": {
            "all": "Todos os formatos e escolhas",
            "recommended": "Apenas escolhas por continente (5)",
            "in-person": "Apenas presencial",
            "hybrid": "Híbrido (Presencial + Online)",
        },
        "format_labels": {
            "in-person": "Presencial",
            "hybrid": "Híbrido",
        },
        "explorer_h2": "Pesquisa de Conferências 2027",
        "jump_picks": "Ir para as 5 recomendações por continente &darr;",
        "search_label": "Pesquisar (cidade, país, local, tema)",
        "search_ph": "Ex.: Lisboa, Estugarda, Tóquio, Híbrido...",
        "country_label": "País",
        "country_all": "Todos os países",
        "quarter_label": "Período",
        "format_label": "Formato / Seleção",
        "count_tpl": "A mostrar <strong>{n}</strong> de {total} eventos verificados de 2027",
        "reset_btn": "Limpar filtros",
        "empty_text": "Nenhuma conferência verificada de 2027 corresponde aos filtros selecionados.",
        "pick_badge": "Escolha do Continente",
        "lbl_city_country": "Localidade e país",
        "lbl_dates": "Datas",
        "lbl_venue": "Espaço / Local",
        "lbl_organizer": "Organização",
        "cta_official": "Página oficial do evento &rarr;",
        "source_badge": "Fonte primária verificada",
        "rec_h2": "Recomendação fundamentada por continente",
        "rec_intro": "O orçamento e os dias fora do trabalho são limitados. Se só puderes escolher um evento por continente em 2027, estas cinco opções destacam-se pela consistência prática e utilidade para equipas de Scrum dentro e fora de TI.",
        "rec_alt_label": "Alternativa sólida:",
        "check_title": "Lista de verificação antes de comprar bilhete para 2027",
        "check_preview": "Quatro critérios rápidos para distinguir encontros práticos de turismo de conferências.",
        "check_badge": "4 verificações",
        "check_items": [
            ("1. Casos reais em vez de slides ideais:", "Consulta edições anteriores para confirmar se os oradores partilham bloqueios reais e o que falhou na prática."),
            ("2. Utilidade fora da programação:", "Em compras, operações, RH, finanças ou setor público, procura sessões sobre fluxo de trabalho, Product Ownership e liderança organizacional."),
            ("3. Troca prática em grupo pequeno:", "Eventos com Open Space, Coaches Clinic ou workshops de duas horas geram muito mais clareza do que palestras sucessivas."),
            ("4. Deslocação vs. formato híbrido:", "Encontros híbridos como o <em>RSG Tóquio</em> (faixa em inglês e tradução simultânea) ou a <em>Agile Austria</em> oferecem acesso internacional sem voos longos."),
        ],
        "check_note": "Antes de pedir orçamento de viagem, escreve o principal estrangulamento que a tua equipa quer resolver em 2027. Uma boa conferência nota-se na segunda-feira seguinte.",
        "chips": [
            ("/pt/scrum-news/scrum-balanco-anual-2026/", "Balanço anual Scrum 2026"),
            ("/pt/scrum-claro/", "Scrum sem jargão"),
            ("/scrum-tools/daily-timer/#lang=pt", "Temporizador Daily 15 min"),
            ("/pt/scrum-news/", "Todas as notícias e guias"),
        ],
        "closing_h3": "Descobre o Scrum fora de TI através de uma história",
        "closing_p": "Em <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767), uma equipa de peças sobressalentes em Hamburgo descobre o que muda quando caem os relatórios pintados de verde e a verdade passa finalmente para a parede.",
        "closing_p1": "Conhecer The Number on the Wall",
        "closing_p2": "Folha resumo gratuita de 1 página",
        "nav_prev": "&larr; Todas as notícias e guias",
        "nav_next": "Ler balanço anual Scrum 2026 &rarr;",
        "nav_next_href": "/pt/scrum-news/scrum-balanco-anual-2026/",
        "footer_editions_label": "Idioma:",
        "footer_editions_note": "Primeira edição em inglês ativa. Edições em português, alemão, espanhol e lituano previstas.",
        "footer_plain": "Scrum sem jargão",
        "footer_plain_href": "/pt/scrum-claro/",
        "footer_imprint": "Ficha legal",
        "footer_tm": "Marcas e licenças",
        "footer_privacy": "Privacidade",
    },
    "lt": {
        "html_lang": "lt",
        "og_locale": "lt_LT",
        "jsonld_lang": "lt",
        "title": "Scrum konferencijos 2027 pasaulyje: Paieška ir rekomendacijos | Carlos Lucas",
        "meta_desc": "Pirminiuose šaltiniuose patikrintas 26 patvirtintų 2027 m. Scrum ir Agile konferencijų katalogas Europoje, Šiaurės Amerikoje, Pietų Amerikoje, Azijoje ir Afrikoje su paieška pagal miestą, šalį, laiką ir vietą.",
        "skip": "Pereiti prie turinio",
        "nav_label": "Pagrindinė navigacija",
        "nav_book": "Knyga",
        "nav_book_title": "The Number on the Wall: verslo romanas apie Scrum už IT ribų",
        "nav_tools": "Įrankiai",
        "nav_tools_title": "Nemokami naršyklės įrankiai komandoms be IT žargono",
        "nav_news": "Naujienos",
        "nav_news_title": "Praktiniai gidai ir naujienos apie Scrum už IT ribų",
        "nav_cta": "Atmintinė",
        "nav_cta_title": "Nemokama 1 puslapio Scrum atmintinė",
        "home_href": "/lt/",
        "tools_href": "/scrum-tools/#lang=lt",
        "news_href": "/lt/scrum-news/",
        "cta_href": "/lt/#scrum-cheatsheet",
        "lang_label": "Kalbos pasirinkimas",
        "crumb_last": "Scrum konferencijos 2027",
        "eyebrow": "Patikrintas kalendorius · 2027 m. pasaulio renginiai",
        "h1": "Scrum konferencijos 2027 pasaulyje: Paieškos katalogas ir rekomendacijos",
        "lead": "Kurios Scrum ir Agile konferencijos iš tiesų patvirtintos 2027 metams? Čia surinkti 26 pirminiuose šaltiniuose patikrinti renginiai penkiuose žemynuose su paieška pagal žemyną, šalį, miestą, laikotarpį ir vietą bei pagrįsta rekomendacija kiekvienam regionui.",
        "meta_line": "Autorius: Carlos Lucas &middot; Patikrinta: 2026 m. gruodžio 11 d. &middot; 26 renginiai 5 žemynuose",
        "method_title": "Patikros standartas (2026 m. gruodžio 11 d. būklė):",
        "method_p1": "Kiekvienas įrašas patikrintas tiesiogiai oficialioje organizatoriaus svetainėje, oficialiame Scrum Alliance kalendoriuje arba oficialioje bilietų sistemoje. Jokios 2026 m. datos ar salės nebuvo perkeltos automatiškai: kai 2027 m. data ir miestas jau patvirtinti, o tiksli salė dar nepaskelbta, tai aiškiai pažymėta kaip <strong>Dar nepaskelbta (TBA)</strong>.",
        "method_p2": "Svarbus 2027 m. pokytis: Scrum Alliance atnaujina Global Scrum Gatherings grafiką ir šiuo metu sutelkia dėmesį į vietinius <strong>Regional Scrum Gatherings (RSG)</strong> renginius Azijoje, Europoje, Afrikoje ir Centrinėje Amerikoje (jau patvirtinti 9 renginiai). Afrikoje ir dalyje Pietų Amerikos už Brazilijos ribų bendruomenės datas dažnai paskelbia tik likus 3–6 mėnesiams.",
        "stat_sub": {
            "europe": "Rekomendacija: 20. Scrum Day Štutgartas",
            "north-america": "Rekomendacija: Agile2027 San Diegas",
            "south-america": "Rekomendacija: Trends San Paulas",
            "asia": "Rekomendacija: RSG Tokijas (Hibridinis)",
            "africa": "Rekomendacija: RSG Keiptaunas",
        },
        "continents": {
            "all": "Visi žemynai",
            "europe": "Europa",
            "north-america": "Šiaurės Amerika",
            "south-america": "Pietų Amerika",
            "asia": "Azija",
            "africa": "Afrika",
        },
        "quarters": {
            "all": "Visi laikotarpiai (2027)",
            "q1": "2027 I ketv. (Sau – Kov)",
            "q2": "2027 II ketv. (Bal – Bir)",
            "q3": "2027 III ketv. (Lie – Rgs)",
            "q4": "2027 IV ketv. (Spa – Grd)",
            "tba": "2027 patvirtinta (data TBA)",
        },
        "formats": {
            "all": "Visi formatai ir pasirinkimai",
            "recommended": "Tik žemynų rekomendacijos (5)",
            "in-person": "Tik gyvai",
            "hybrid": "Hibridinis (Gyvai + Online)",
        },
        "format_labels": {
            "in-person": "Gyvai",
            "hybrid": "Hibridinis",
        },
        "explorer_h2": "2027 m. konferencijų paieška",
        "jump_picks": "Pereiti prie 5 žemynų rekomendacijų &darr;",
        "search_label": "Paieška (miestas, šalis, vieta, tema)",
        "search_ph": "Pvz.: Štutgartas, Tokijas, Hibridinis...",
        "country_label": "Šalis",
        "country_all": "Visos šalys",
        "quarter_label": "Laikotarpis",
        "format_label": "Formatas / Atranka",
        "count_tpl": "Rodoma <strong>{n}</strong> iš {total} patikrintų 2027 m. renginių",
        "reset_btn": "Išvalyti filtrus",
        "empty_text": "Pagal dabartinius filtrus 2027 m. patvirtintų konferencijų nerasta.",
        "pick_badge": "Žemyno pasirinkimas",
        "lbl_city_country": "Miestas ir šalis",
        "lbl_dates": "Laikotarpis",
        "lbl_venue": "Vieta / Salė",
        "lbl_organizer": "Organizatorius",
        "cta_official": "Oficiali renginio svetainė &rarr;",
        "source_badge": "Patikrintas pirminis šaltinis",
        "rec_h2": "Pagrįsta rekomendacija kiekvienam žemynui",
        "rec_intro": "Kelionių biudžetas ir darbo dienos visada ribotos. Šios penkios konferencijos kiekviename žemyne išsiskiria praktine programa, aiškiu fokusavimu ir nauda tiek Scrum praktikams, tiek ne IT komandoms.",
        "rec_alt_label": "Stipri alternatyva:",
        "check_title": "Trumpas patikrinimas prieš perkant 2027 m. bilietą",
        "check_preview": "Keturios taisyklės, padedančios atskirti tikrą praktikų konferenciją nuo tuščių skaidrių.",
        "check_badge": "4 žingsniai",
        "check_items": [
            ("1. Realios patirtys vietoj teorinių skaidrių:", "Peržvelkite ankstesnių metų programą, ar pranešėjai atvirai dalijasi realiomis klaidomis ir sprendimais."),
            ("2. Nauda už IT ribų:", "Pirkimams, operacijoms, personalui, finansams ar viešajam sektoriui verta rinktis renginius su Product Ownership ir veiklos srautų temomis."),
            ("3. Gyvas darbas mažose grupėse:", "Open Space sesijos, Coaches Clinic ir dviejų valandų dirbtuvės duoda daugiau naudos nei vien frontalinės paskaitos."),
            ("4. Kelionė arba hibridinis dalyvavimas:", "Hibridiniai renginiai, tokie kaip <em>RSG Tokijas</em> (anglų k. srautas) ar <em>Agile Austria</em>, suteikia tarptautinę patirtį be ilgų skrydžių."),
        ],
        "check_note": "Prieš prašydami kelionės biudžeto, užsirašykite vieną konkretų komandos trikdį 2027 metams. Gera konferencija padeda jį spręsti jau pirmadienį.",
        "chips": [
            ("/lt/scrum-news/scrum-metu-apzvalga-2026/", "2026 m. Scrum apžvalga"),
            ("/lt/scrum-paprastai/", "Scrum paprastai"),
            ("/scrum-tools/daily-timer/#lang=lt", "15 min. Daily laikmatis"),
            ("/lt/scrum-news/", "Visos naujienos ir gidai"),
        ],
        "closing_h3": "Pamatyk Scrum už IT ribų per tikrovišką istoriją",
        "closing_p": "Knygoje <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767) atsarginių dalių komanda Hamburge atranda, kas pasikeičia, kai pagražintos žalios ataskaitos dingsta ir ant sienos atsiranda tiesa.",
        "closing_p1": "Apie The Number on the Wall",
        "closing_p2": "Nemokama 1 puslapio atmintinė",
        "nav_prev": "&larr; Visos naujienos ir gidai",
        "nav_next": "Skaityti 2026 m. Scrum apžvalgą &rarr;",
        "nav_next_href": "/lt/scrum-news/scrum-metu-apzvalga-2026/",
        "footer_editions_label": "Kalba:",
        "footer_editions_note": "Aktyvus pirmasis leidimas anglų kalba. Planuojami leidimai vokiečių, ispanų, portugalų ir lietuvių kalbomis.",
        "footer_plain": "Scrum paprastai",
        "footer_plain_href": "/lt/scrum-paprastai/",
        "footer_imprint": "Rekvizitai",
        "footer_tm": "Prekių ženklai ir licencijos",
        "footer_privacy": "Privatumas",
    },
}

EVENTS = [
    # EUROPE (10)
    {
        "id": "scanagile-2027",
        "name": "ScanAgile 27",
        "continent": "europe",
        "quarter": "q1",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.scan-agile.org/",
        "city": {"en": "Helsinki", "de": "Helsinki", "es": "Helsinki", "pt": "Helsínquia", "lt": "Helsinkis"},
        "country": {"en": "Finland", "de": "Finnland", "es": "Finlandia", "pt": "Finlândia", "lt": "Suomija"},
        "dates": {
            "en": "10–11 March 2027",
            "de": "10.–11. März 2027",
            "es": "10–11 de marzo de 2027",
            "pt": "10–11 de março de 2027",
            "lt": "2027 m. kovo 10–11 d.",
        },
        "venue": {
            "en": "Original Sokos Hotel Presidentti, Eteläinen Rautatiekatu 4, Helsinki",
            "de": "Original Sokos Hotel Presidentti, Eteläinen Rautatiekatu 4, Helsinki",
            "es": "Original Sokos Hotel Presidentti, Eteläinen Rautatiekatu 4, Helsinki",
            "pt": "Original Sokos Hotel Presidentti, Eteläinen Rautatiekatu 4, Helsínquia",
            "lt": "Original Sokos Hotel Presidentti, Eteläinen Rautatiekatu 4, Helsinkis",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Agile Finland ry (Non-Profit)",
            "de": "Agile Finland ry (Non-Profit)",
            "es": "Agile Finland ry (sin ánimo de lucro)",
            "pt": "Agile Finland ry (sem fins lucrativos)",
            "lt": "Agile Finland ry (ne pelno)",
        },
        "desc": {
            "en": "Nordic non-profit community flagship under the 2027 theme \"AI Amplified, Human Centered\". Features three tracks (Human-Centered Agile Leadership, Engineering Excellence & Flow, AI as an Agile Teammate), hands-on workshops, and an Open Mic & Pop-Up Track for Scrum Masters and Product Owners.",
            "de": "Nordische Non-Profit-Konferenz unter dem Motto \"AI Amplified, Human Centered\". Drei Tracks (Human-Centered Agile Leadership, Engineering Excellence & Flow, AI as an Agile Teammate), Workshops sowie Open Mic & Pop-Up Track gezielt für Scrum Masters, Product Owners und Coaches.",
            "es": "Conferencia nórdica sin ánimo de lucro bajo el lema \"AI Amplified, Human Centered\", con tres itinerarios sobre liderazgo ágil humano, flujo de entrega e IA como compañera de equipo, talleres prácticos y Open Mic para Scrum Masters y Product Owners.",
            "pt": "Conferência nórdica comunitária com o tema \"AI Amplified, Human Centered\", três faixas (liderança ágil centrada nas pessoas, fluxo de entrega e IA em equipa), workshops práticos e Open Mic para Scrum Masters e Product Owners.",
            "lt": "Šiaurės Europos ne pelno konferencija tema \"AI Amplified, Human Centered\". Trys srautai (žmogiška lyderystė, darbo srautas ir DI komandoje), praktinės dirbtuvės bei Open Mic Scrum Master ir Product Owner specialistams.",
        },
    },
    {
        "id": "agile-france-2027",
        "name": "Agile France 2027",
        "continent": "europe",
        "quarter": "q1",
        "format": "in-person",
        "recommended": False,
        "url": "https://sessionize.com/agile-france-2027/",
        "city": {"en": "Paris", "de": "Paris", "es": "París", "pt": "Paris", "lt": "Paryžius"},
        "country": {"en": "France", "de": "Frankreich", "es": "Francia", "pt": "França", "lt": "Prancūzija"},
        "dates": {
            "en": "18–19 March 2027",
            "de": "18.–19. März 2027",
            "es": "18–19 de marzo de 2027",
            "pt": "18–19 de março de 2027",
            "lt": "2027 m. kovo 18–19 d.",
        },
        "venue": {
            "en": "Boom Boom Villette, Paris",
            "de": "Boom Boom Villette, Paris",
            "es": "Boom Boom Villette, París",
            "pt": "Boom Boom Villette, Paris",
            "lt": "Boom Boom Villette, Paryžius",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Agile France (volunteer community)",
            "de": "Agile France (ehrenamtliche Community)",
            "es": "Agile France (comunidad voluntaria)",
            "pt": "Agile France (comunidade voluntária)",
            "lt": "Agile France (savanorių bendruomenė)",
        },
        "desc": {
            "en": "Independent volunteer-led community conference held in French around the 2027 theme \"Transformons dans un monde incertain\". Focuses on field experience reports, participative workshops, product, facilitation, collective intelligence, and human transformations.",
            "de": "Unabhängige, rein ehrenamtliche Community-Konferenz auf Französisch zum Jahresthema \"Transformons dans un monde incertain\". Schwerpunkt auf Erfahrungsberichten aus dem Alltag, Produktarbeit, Moderation, kollektiver Intelligenz und partizipativen Workshops.",
            "es": "Conferencia independiente organizada por voluntarios en francés bajo el lema \"Transformons dans un monde incertain\", centrada en casos reales de campo, producto, facilitación, inteligencia colectiva y talleres participativos.",
            "pt": "Conferência independente dinamizada por voluntários em francês sob o lema \"Transformons dans un monde incertain\", focada em relatos reais de terreno, produto, facilitação, inteligência coletiva e oficinas participativas.",
            "lt": "Nepriklausoma savanorių konferencija prancūzų kalba tema \"Transformons dans un monde incertain\": praktiniai atvejai, produktų kūrimas, fasilitavimas, kolektyvinis intelektas ir interaktyvios dirbtuvės.",
        },
    },
    {
        "id": "agile-austria-2027",
        "name": "Agile Austria Conference 2027 (AAC)",
        "continent": "europe",
        "quarter": "q2",
        "format": "hybrid",
        "recommended": False,
        "url": {"de": "https://agile-austria.org/", "default": "https://agile-austria.org/en/"},
        "city": {"en": "Graz", "de": "Graz", "es": "Graz", "pt": "Graz", "lt": "Gracas"},
        "country": {"en": "Austria", "de": "Österreich", "es": "Austria", "pt": "Áustria", "lt": "Austrija"},
        "dates": {
            "en": "29–30 April 2027",
            "de": "29.–30. April 2027",
            "es": "29–30 de abril de 2027",
            "pt": "29–30 de abril de 2027",
            "lt": "2027 m. balandžio 29–30 d.",
        },
        "venue": {
            "en": "NOVAPARK Flugzeughotel, Fischeraustraße 22, Graz + Online",
            "de": "NOVAPARK Flugzeughotel, Fischeraustraße 22, 8051 Graz + Online",
            "es": "NOVAPARK Flugzeughotel, Fischeraustraße 22, Graz + Online",
            "pt": "NOVAPARK Flugzeughotel, Fischeraustraße 22, Graz + Online",
            "lt": "NOVAPARK Flugzeughotel, Fischeraustraße 22, Gracas + Online",
        },
        "venue_tba": False,
        "organizer": {
            "en": "JIPP.IT, BearingPoint, APUS & Setting Milestones (Charity Green Event)",
            "de": "JIPP.IT, BearingPoint, APUS & Setting Milestones (Charity Green Event)",
            "es": "JIPP.IT, BearingPoint, APUS & Setting Milestones (Charity Green Event)",
            "pt": "JIPP.IT, BearingPoint, APUS & Setting Milestones (Charity Green Event)",
            "lt": "JIPP.IT, BearingPoint, APUS & Setting Milestones (Charity Green Event)",
        },
        "desc": {
            "en": "10-year anniversary edition (300+ attendees, 30 talks, 3 workshops, 2 keynotes including Dr. Thomas Pisar and Prof. Wolfgang Slany) in German and English. Theme: \"From Manifesto to Machine\". Net proceeds support local charities Hobby Lobby and LebensGroß.",
            "de": "10-Jahres-Jubiläumsausgabe mit über 300 Teilnehmenden, 30 Vorträgen, 3 Workshops und 2 Keynotes (u. a. Dr. Thomas Pisar, Prof. Wolfgang Slany) auf Deutsch und Englisch. Motto: \"From Manifesto to Machine\". Der Reinerlös geht an Hobby Lobby und LebensGroß.",
            "es": "Edición del 10.º aniversario (más de 300 asistentes, 30 charlas, 3 talleres y 2 ponencias principales) en alemán e inglés bajo el lema \"From Manifesto to Machine\". Evento benéfico a favor de Hobby Lobby y LebensGroß.",
            "pt": "Edição comemorativa dos 10 anos (mais de 300 participantes, 30 sessões, 3 workshops e 2 keynotes) em alemão e inglês sob o tema \"From Manifesto to Machine\". Receitas líquidas revertidas para instituições sociais.",
            "lt": "10-mečio renginys (300+ dalyvių, 30 pranešimų, 3 dirbtuvės, 2 pagrindiniai pranešimai) vokiečių ir anglų kalbomis tema \"From Manifesto to Machine\". Grynasis pelnas skiriamas labdaros projektams.",
        },
    },
    {
        "id": "agile-manchester-2027",
        "name": "Agile Manchester 2027",
        "continent": "europe",
        "quarter": "q2",
        "format": "in-person",
        "recommended": False,
        "url": "https://agilemanchester.net/",
        "city": {"en": "Manchester", "de": "Manchester", "es": "Mánchester", "pt": "Manchester", "lt": "Mančesteris"},
        "country": {"en": "United Kingdom", "de": "Vereinigtes Königreich", "es": "Reino Unido", "pt": "Reino Unido", "lt": "Jungtinė Karalystė"},
        "dates": {
            "en": "12–13 May 2027",
            "de": "12.–13. Mai 2027",
            "es": "12–13 de mayo de 2027",
            "pt": "12–13 de maio de 2027",
            "lt": "2027 m. gegužės 12–13 d.",
        },
        "venue": {
            "en": "thestudio, Northern Quarter, Manchester",
            "de": "thestudio, Northern Quarter, Manchester",
            "es": "thestudio, Northern Quarter, Mánchester",
            "pt": "thestudio, Northern Quarter, Manchester",
            "lt": "thestudio, Northern Quarter, Mančesteris",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Software Acumen Limited (11th edition)",
            "de": "Software Acumen Limited (11. Ausgabe)",
            "es": "Software Acumen Limited (11.ª edición)",
            "pt": "Software Acumen Limited (11.ª edição)",
            "lt": "Software Acumen Limited (11-asis renginys)",
        },
        "desc": {
            "en": "Practitioner-led two-day conference (~200 participants annually) featuring real organisational case studies and hands-on workshops up to two hours for Scrum Masters, Product Owners, delivery leads, and engineers. CPD accredited.",
            "de": "Von Praktikern gestaltete Zweitageskonferenz (~200 Teilnehmende pro Jahr) mit internen Praxis-Fallstudien und bis zu zweistündigen Workshops für Scrum Masters, Product Owners, Delivery Manager und Führungskräfte. Mit CPD-Fortbildungsnachweis.",
            "es": "Conferencia dirigida por profesionales en ejercicio (~200 asistentes cada año) con casos reales de organizaciones y talleres prácticos de hasta dos horas para Scrum Masters, Product Owners y responsables de entrega.",
            "pt": "Conferência prática (~200 profissionais por edição) com estudos de caso reais de organizações e workshops de até duas horas para Scrum Masters, Product Owners e líderes de entrega.",
            "lt": "Praktikų vedama dvejų dienų konferencija (~200 dalyvių) su tikrais organizacijų atvejais ir iki dviejų valandų trukmės dirbtuvėmis Scrum Master, Product Owner ir komandų vadovams.",
        },
    },
    {
        "id": "rsg-lisbon-2027",
        "name": "Regional Scrum Gathering Lisbon 2027",
        "continent": "europe",
        "quarter": "q2",
        "format": "in-person",
        "recommended": False,
        "url": "https://rsglisbon.com/",
        "city": {"en": "Lisbon", "de": "Lissabon", "es": "Lisboa", "pt": "Lisboa", "lt": "Lisabona"},
        "country": {"en": "Portugal", "de": "Portugal", "es": "Portugal", "pt": "Portugal", "lt": "Portugalija"},
        "dates": {
            "en": "20 May 2027",
            "de": "20. Mai 2027",
            "es": "20 de mayo de 2027",
            "pt": "20 de maio de 2027",
            "lt": "2027 m. gegužės 20 d.",
        },
        "venue": {
            "en": "TBA (venue in Lisbon not yet published for 2027)",
            "de": "Noch nicht bekanntgegeben (TBA; Raum Lissabon)",
            "es": "Por confirmar (TBA; sede en Lisboa pendiente para 2027)",
            "pt": "A anunciar (TBA; espaço em Lisboa ainda por publicar para 2027)",
            "lt": "Dar nepaskelbta (TBA; vieta Lisabonoje dar derinama)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "TugÁgil & Scrum Alliance",
            "de": "TugÁgil & Scrum Alliance",
            "es": "TugÁgil y Scrum Alliance",
            "pt": "TugÁgil e Scrum Alliance",
            "lt": "TugÁgil ir Scrum Alliance",
        },
        "desc": {
            "en": "Official Scrum Alliance Regional Scrum Gathering in Portugal hosted by the TugÁgil community, bringing together practitioners across Iberia and Europe for practical Scrum case studies and peer exchange.",
            "de": "Offizielles Regional Scrum Gathering der Scrum Alliance in Portugal, organisiert von der TugÁgil-Community für praktischen Scrum-Austausch und reale Fallbeispiele auf der Iberischen Halbinsel und in Europa.",
            "es": "Regional Scrum Gathering oficial de Scrum Alliance en Portugal organizado por la comunidad TugÁgil, orientado al intercambio práctico de Scrum y casos reales en la península ibérica y Europa.",
            "pt": "Regional Scrum Gathering oficial da Scrum Alliance em Portugal organizado pela comunidade TugÁgil, dedicado à partilha prática de Scrum, casos reais e ligação entre equipas ágeis ibéricas e europeias.",
            "lt": "Oficialus Scrum Alliance Regional Scrum Gathering renginys Portugalijoje, rengiamas TugÁgil bendruomenės praktikams iš Pirėnų pusiasalio ir visos Europos.",
        },
    },
    {
        "id": "xp-2027",
        "name": "XP 2027 (28th International Agile Conference)",
        "continent": "europe",
        "quarter": "q2",
        "format": "in-person",
        "recommended": False,
        "url": "https://conf.researchr.org/home/xp-2027",
        "city": {"en": "Tampere", "de": "Tampere", "es": "Tampere", "pt": "Tampere", "lt": "Tamperė"},
        "country": {"en": "Finland", "de": "Finnland", "es": "Finlandia", "pt": "Finlândia", "lt": "Suomija"},
        "dates": {
            "en": "31 May – 3 June 2027",
            "de": "31. Mai – 3. Juni 2027",
            "es": "31 de mayo – 3 de junio de 2027",
            "pt": "31 de maio – 3 de junho de 2027",
            "lt": "2027 m. gegužės 31 d. – birželio 3 d.",
        },
        "venue": {
            "en": "Scandic Rosendahl, Pyynikki, Tampere",
            "de": "Scandic Rosendahl, Pyynikki, Tampere",
            "es": "Scandic Rosendahl, Pyynikki, Tampere",
            "pt": "Scandic Rosendahl, Pyynikki, Tampere",
            "lt": "Scandic Rosendahl, Pyynikki, Tamperė",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Tampere University (Partner: Agile Alliance)",
            "de": "Tampere University (Partner: Agile Alliance)",
            "es": "Universidad de Tampere (Socio: Agile Alliance)",
            "pt": "Universidade de Tampere (Parceiro: Agile Alliance)",
            "lt": "Tamperės universitetas (Partneris: Agile Alliance)",
        },
        "desc": {
            "en": "Long-running international conference bridging academic agile research and industry practice. 2027 theme \"Agile in the Era of AI\" across seven tracks including Experience Reports, Industry & Practice, Workshops, and Open Space.",
            "de": "Internationale Fachkonferenz an der Schnittstelle zwischen agiler Praxis und Forschung. Motto 2027: \"Agile in the Era of AI\" mit sieben Tracks, darunter Experience Reports, Industry & Practice, Workshops und Open Space.",
            "es": "Conferencia internacional histórica que conecta práctica empresarial e investigación ágil. Tema de 2027: \"Agile in the Era of AI\", con siete bloques de experiencia industrial, talleres y Open Space.",
            "pt": "Conferência internacional de referência que une prática industrial e investigação ágil. Tema de 2027: \"Agile in the Era of AI\", com sete trilhos incluindo relatos de experiência e Open Space.",
            "lt": "Tarptautinė konferencija, jungianti mokslinius tyrimus ir verslo praktiką. 2027 m. tema \"Agile in the Era of AI\", septyni srautai su praktiniais pranešimais ir Open Space.",
        },
    },
    {
        "id": "scrum-day-de-2027",
        "name": "20. Scrum Day 2027 (Deutschland)",
        "continent": "europe",
        "quarter": "q2",
        "format": "in-person",
        "recommended": True,
        "url": "https://www.scrum-day.de/",
        "city": {"en": "Stuttgart", "de": "Stuttgart", "es": "Stuttgart", "pt": "Estugarda", "lt": "Štutgartas"},
        "country": {"en": "Germany", "de": "Deutschland", "es": "Alemania", "pt": "Alemanha", "lt": "Vokietija"},
        "dates": {
            "en": "17 June 2027",
            "de": "17. Juni 2027",
            "es": "17 de junio de 2027",
            "pt": "17 de junho de 2027",
            "lt": "2027 m. birželio 17 d.",
        },
        "venue": {
            "en": "memox Stuttgart, Theodor-Heuss-Straße 2, 70174 Stuttgart",
            "de": "memox Stuttgart, Theodor-Heuss-Straße 2, 70174 Stuttgart",
            "es": "memox Stuttgart, Theodor-Heuss-Straße 2, 70174 Stuttgart",
            "pt": "memox Stuttgart, Theodor-Heuss-Straße 2, 70174 Estugarda",
            "lt": "memox Stuttgart, Theodor-Heuss-Straße 2, 70174 Štutgartas",
        },
        "venue_tba": False,
        "organizer": {
            "en": "HLSC GmbH / Scrum Events (running since 2007)",
            "de": "HLSC GmbH / Scrum Events (seit 2007)",
            "es": "HLSC GmbH / Scrum Events (desde 2007)",
            "pt": "HLSC GmbH / Scrum Events (desde 2007)",
            "lt": "HLSC GmbH / Scrum Events (nuo 2007 m.)",
        },
        "desc": {
            "en": "20th anniversary edition of Germany's longest-running dedicated Scrum conference. 2027 theme \"SPEED – Are we reaching our goals in the time we have?\", addressing Scrum Masters, Product Owners, and executives eliminating waiting times and organisational friction.",
            "de": "20. Jubiläumsausgabe von Deutschlands ältester reiner Scrum-Konferenz (seit 2007). Unter dem Leitthema \"SPEED – Erreichen wir unsere Ziele in der Zeit, die wir haben?\" stehen Liegezeiten, Blockaden und echte Handlungsfähigkeit für Teams und Führung im Mittelpunkt.",
            "es": "20.ª edición de la conferencia dedicada a Scrum más veterana de Alemania (desde 2007). Bajo el lema \"SPEED\", analiza cómo eliminar tiempos de espera y bloqueos organizativos en equipos y dirección.",
            "pt": "20.ª edição da conferência mais antiga da Alemanha dedicada exclusivamente ao Scrum (desde 2007). Sob o tema \"SPEED\", centra-se em eliminar filas, burocracia e bloqueios reais em equipas e liderança.",
            "lt": "20-oji seniausios Vokietijos specializuotos Scrum konferencijos (nuo 2007 m.) laida. 2027 m. tema \"SPEED\" skirta Scrum Master, Product Owner ir vadovams, mažinantiems organizacines prastovas.",
        },
    },
    {
        "id": "aotb-2027",
        "name": "Agile on the Beach 2027",
        "continent": "europe",
        "quarter": "q3",
        "format": "in-person",
        "recommended": False,
        "url": "https://agileonthebeach.com/",
        "city": {"en": "Falmouth (Cornwall)", "de": "Falmouth (Cornwall)", "es": "Falmouth (Cornualles)", "pt": "Falmouth (Cornualha)", "lt": "Falmutes (Kornvalis)"},
        "country": {"en": "United Kingdom", "de": "Vereinigtes Königreich", "es": "Reino Unido", "pt": "Reino Unido", "lt": "Jungtinė Karalystė"},
        "dates": {
            "en": "1–2 July 2027",
            "de": "1.–2. Juli 2027",
            "es": "1–2 de julio de 2027",
            "pt": "1–2 de julho de 2027",
            "lt": "2027 m. liepos 1–2 d.",
        },
        "venue": {
            "en": "AMATA, Falmouth University Campus, Cornwall, TR11 4RH",
            "de": "AMATA, Falmouth University Campus, Cornwall, TR11 4RH",
            "es": "AMATA, Falmouth University Campus, Cornualles, TR11 4RH",
            "pt": "AMATA, Falmouth University Campus, Cornualha, TR11 4RH",
            "lt": "AMATA, Falmouth University Campus, Kornvalis, TR11 4RH",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Agile on the Beach (16th year)",
            "de": "Agile on the Beach (16. Jahr)",
            "es": "Agile on the Beach (16.ª edición)",
            "pt": "Agile on the Beach (16.ª edição)",
            "lt": "Agile on the Beach (16-ieji metai)",
        },
        "desc": {
            "en": "16th edition of Cornwall's international agile conference (~450–500 attendees) under the banner \"Methodologies not technologies\". Covers Agility in Business, Team Working, Product Design & Management, and Software Delivery; confirmed 2027 keynote Gitte Klitgaard.",
            "de": "16. Ausgabe der britischen Küstenkonferenz (~450–500 Teilnehmende) unter dem Leitsatz \"Methodologies not technologies\" mit Tracks zu Agility in Business, Team Working, Product Management und Delivery. Erste bestätigte Keynote 2027: Gitte Klitgaard.",
            "es": "16.ª edición (~450–500 asistentes) bajo el principio \"Methodologies not technologies\", con ponencias y talleres sobre agilidad de negocio, trabajo en equipo y gestión de producto. Ponente magistral confirmada: Gitte Klitgaard.",
            "pt": "16.ª edição (~450–500 participantes) guiada pelo lema \"Methodologies not technologies\", com sessões sobre agilidade organizacional, trabalho de equipa e gestão de produto. Oradora principal confirmada: Gitte Klitgaard.",
            "lt": "16-oji konferencija (~450–500 dalyvių) su šūkiu \"Methodologies not technologies\", apimanti verslo agilumo, komandinio darbo ir produktų valdymo temas. Pagrindinė pranešėja: Gitte Klitgaard.",
        },
    },
    {
        "id": "agile-prague-2027",
        "name": "Agile Prague Conference 2027",
        "continent": "europe",
        "quarter": "q3",
        "format": "in-person",
        "recommended": False,
        "url": "https://agileprague.com/",
        "city": {"en": "Prague", "de": "Prag", "es": "Praga", "pt": "Praga", "lt": "Praha"},
        "country": {"en": "Czech Republic", "de": "Tschechien", "es": "República Checa", "pt": "Chéquia", "lt": "Čekija"},
        "dates": {
            "en": "20–21 September 2027",
            "de": "20.–21. September 2027",
            "es": "20–21 de septiembre de 2027",
            "pt": "20–21 de setembro de 2027",
            "lt": "2027 m. rugsėjo 20–21 d.",
        },
        "venue": {
            "en": "OK System Conference Center, Na Pankráci 125, Prague 4",
            "de": "OK System Conference Center, Na Pankráci 125, Prag 4",
            "es": "OK System Conference Center, Na Pankráci 125, Praga 4",
            "pt": "OK System Conference Center, Na Pankráci 125, Praga 4",
            "lt": "OK System Conference Center, Na Pankráci 125, Praha 4",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Agilní Asociace",
            "de": "Agilní Asociace",
            "es": "Agilní Asociace",
            "pt": "Agilní Asociace",
            "lt": "Agilní Asociace",
        },
        "desc": {
            "en": "English-language two-day conference with 25+ speakers, midday Open Space, and all-day Coaches Clinic. 2027 theme \"Product Management in the Modern World – Delivery Is Easy. Knowing What Matters Is Hard.\", tailored for Product Owners, Scrum Masters, and managers.",
            "de": "Englischsprachige Zweitageskonferenz mit über 25 Speakern, Mittags-Open-Space und durchgehender Coaches Clinic. Fokus 2027: \"Product Management in the Modern World\" (Outcome statt reinem Output) für Product Owners, Scrum Masters und Entscheider.",
            "es": "Conferencia de dos días en inglés con más de 25 ponentes, Open Space diario y Coaches Clinic permanente. En 2027 aborda \"Product Management in the Modern World\" (resultados frente a mero volumen de entregas) para Product Owners y Scrum Masters.",
            "pt": "Conferência de dois dias em inglês com mais de 25 oradores, Open Space ao almoço e Coaches Clinic contínua. Tema de 2027: \"Product Management in the Modern World\" (valor acima de volume) para Product Owners e Scrum Masters.",
            "lt": "Dvejų dienų konferencija anglų kalba su 25+ pranešėjais, Open Space ir Coaches Clinic. 2027 m. tema \"Product Management in the Modern World\" (rezultatas vietoj tuščio kiekio) Product Owner ir Scrum Master rolęms.",
        },
    },
    {
        "id": "scrum-day-europe-2027",
        "name": "Scrum Day Europe 2027",
        "continent": "europe",
        "quarter": "q4",
        "format": "in-person",
        "recommended": False,
        "url": "https://emagine.org/knowledge-hub/events/scrum-day-europe-2027",
        "city": {"en": "Utrecht", "de": "Utrecht", "es": "Utrecht", "pt": "Utrecht", "lt": "Utrechtas"},
        "country": {"en": "Netherlands", "de": "Niederlande", "es": "Países Bajos", "pt": "Países Baixos", "lt": "Nyderlandai"},
        "dates": {
            "en": "9 December 2027",
            "de": "9. Dezember 2027",
            "es": "9 de diciembre de 2027",
            "pt": "9 de dezembro de 2027",
            "lt": "2027 m. gruodžio 9 d.",
        },
        "venue": {
            "en": "TBA (venue in Utrecht not yet confirmed for 2027)",
            "de": "Noch nicht bekanntgegeben (TBA; Utrecht)",
            "es": "Por confirmar (TBA; Utrecht)",
            "pt": "A anunciar (TBA; Utrecht)",
            "lt": "Dar nepaskelbta (TBA; Utrechtas)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Scrum Day Europe (partner listing via emagine)",
            "de": "Scrum Day Europe (Partner-Ankündigung über emagine)",
            "es": "Scrum Day Europe (listado de socio oficial emagine)",
            "pt": "Scrum Day Europe (anúncio de parceiro via emagine)",
            "lt": "Scrum Day Europe (oficialus partneris emagine)",
        },
        "desc": {
            "en": "One of Europe's largest one-day Scrum community conferences featuring keynotes, breakouts, and real-life case studies. Announced 2027 speakers include Jitske Kramer, Mr. Frank Visser, and Rini van Solingen.",
            "de": "Eines der größten eintägigen Scrum-Community-Events Europas mit Keynotes, Breakout-Sessions und Praxis-Fallstudien. Als Speaker für 2027 angekündigt sind bereits Jitske Kramer, Mr. Frank Visser und Rini van Solingen.",
            "es": "Uno de los mayores eventos comunitarios de un día sobre Scrum en Europa, con ponencias principales, sesiones paralelas y casos reales. Entre los ponentes anunciados para 2027 figuran Jitske Kramer, Frank Visser y Rini van Solingen.",
            "pt": "Um dos maiores encontros comunitários de um dia dedicados ao Scrum na Europa, com palestras principais, sessões temáticas e casos práticos. Entre os oradores anunciados para 2027 estão Jitske Kramer, Frank Visser e Rini van Solingen.",
            "lt": "Vienas didžiausių vienos dienos Scrum bendruomenės renginių Europoje su pagrindiniais pranešimais ir praktiniais atvejais. 2027 m. jau paskelbti pranešėjai: Jitske Kramer, Frank Visser ir Rini van Solingen.",
        },
    },

    # NORTH AMERICA (5)
    {
        "id": "aonw-2027",
        "name": "Agile Open Northwest 2027",
        "continent": "north-america",
        "quarter": "q1",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.agileopennorthwest.org/home/2027",
        "city": {"en": "Bothell (Greater Seattle), WA", "de": "Bothell (Großraum Seattle), WA", "es": "Bothell (Seattle), WA", "pt": "Bothell (Seattle), WA", "lt": "Botelis (Sietlo regionas), WA"},
        "country": {"en": "USA", "de": "USA", "es": "EE. UU.", "pt": "EUA", "lt": "JAV"},
        "dates": {
            "en": "19–20 February 2027",
            "de": "19.–20. Februar 2027",
            "es": "19–20 de febrero de 2027",
            "pt": "19–20 de fevereiro de 2027",
            "lt": "2027 m. vasario 19–20 d.",
        },
        "venue": {
            "en": "McMenamins Anderson School, 18607 Bothell Way NE, Bothell, WA",
            "de": "McMenamins Anderson School, 18607 Bothell Way NE, Bothell, WA",
            "es": "McMenamins Anderson School, 18607 Bothell Way NE, Bothell, WA",
            "pt": "McMenamins Anderson School, 18607 Bothell Way NE, Bothell, WA",
            "lt": "McMenamins Anderson School, 18607 Bothell Way NE, Botelis, WA",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Agile Open Northwest (Non-Profit)",
            "de": "Agile Open Northwest (Non-Profit)",
            "es": "Agile Open Northwest (sin ánimo de lucro)",
            "pt": "Agile Open Northwest (sem fins lucrativos)",
            "lt": "Agile Open Northwest (ne pelno)",
        },
        "desc": {
            "en": "Participant-driven Open Space gathering for the Pacific Northwest Agile & Scrum community. 2027 theme \"Agile Meets AI\" with morning Lean Coffee, live Open Space agenda creation, and small-group working sessions.",
            "de": "Von den Teilnehmenden selbst gestaltete Open-Space-Konferenz (Non-Profit) im Großraum Seattle. Thema 2027: \"Agile Meets AI\" mit täglichem Lean Coffee, eigenem Themen-Marktplatz und Arbeitsgruppen ohne Frontal-Vorträge.",
            "es": "Encuentro sin ánimo de lucro en formato Open Space diseñado por los asistentes del noroeste estadounidense. Tema 2027: \"Agile Meets AI\", con Lean Coffee matinal y sesiones en grupos pequeños.",
            "pt": "Encontro comunitário em formato Open Space dinamizado pelos próprios participantes na região de Seattle. Tema 2027: \"Agile Meets AI\", com Lean Coffee matinal e sessões em pequenos grupos.",
            "lt": "Dalyvių kuriama ne pelno Open Space konferencija Šiaurės Vakarų JAV bendruomenei. 2027 m. tema \"Agile Meets AI\" su Lean Coffee ir gyvu darbo grupių darbotvarkės kūrimu.",
        },
    },
    {
        "id": "aic-miami-2027",
        "name": "Agile International Conference (AIC 2027)",
        "continent": "north-america",
        "quarter": "q1",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.eventbrite.com/e/agile-international-conference-aic-2027-tickets-1984055661894",
        "city": {"en": "Miami, FL", "de": "Miami, FL", "es": "Miami, FL", "pt": "Miami, FL", "lt": "Majamis, FL"},
        "country": {"en": "USA", "de": "USA", "es": "EE. UU.", "pt": "EUA", "lt": "JAV"},
        "dates": {
            "en": "13 March 2027",
            "de": "13. März 2027",
            "es": "13 de marzo de 2027",
            "pt": "13 de março de 2027",
            "lt": "2027 m. kovo 13 d.",
        },
        "venue": {
            "en": "The LAB Miami, 2750 NW 3rd Avenue #24, Miami, FL 33127",
            "de": "The LAB Miami, 2750 NW 3rd Avenue #24, Miami, FL 33127",
            "es": "The LAB Miami, 2750 NW 3rd Avenue #24, Miami, FL 33127",
            "pt": "The LAB Miami, 2750 NW 3rd Avenue #24, Miami, FL 33127",
            "lt": "The LAB Miami, 2750 NW 3rd Avenue #24, Majamis, FL 33127",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Transformation Experts",
            "de": "Transformation Experts",
            "es": "Transformation Experts",
            "pt": "Transformation Experts",
            "lt": "Transformation Experts",
        },
        "desc": {
            "en": "One-day in-person gathering (8:00 AM–5:00 PM ET) connecting agile practitioners, executives, and transformation coaches in South Florida on business agility, leadership, organisational transformation, and AI.",
            "de": "Eintägige Vor-Ort-Konferenz in Miami (8:00–17:00 Uhr ET) für agile Praktiker, Führungskräfte und Transformation-Coaches mit Schwerpunkten auf Business Agility, Führung, Organisationswandel und KI.",
            "es": "Jornada presencial de un día en Miami enfocada en agilidad de negocio, liderazgo, transformación organizativa e IA para profesionales ágiles y directivos.",
            "pt": "Conferência presencial de um dia em Miami dedicada à agilidade organizacional, liderança, transformação empresarial e IA para profissionais ágeis e gestores.",
            "lt": "Vienos dienos gyvas renginys Majamyje verslo agilumo, lyderystės, organizacinės transformacijos ir DI temomis.",
        },
    },
    {
        "id": "agile2027-sandiego",
        "name": "Agile2027: An Agile Alliance x PMI Event",
        "continent": "north-america",
        "quarter": "q3",
        "format": "in-person",
        "recommended": True,
        "url": "https://agilealliance.org/event/agile2027-an-agile-alliance-x-pmi-event/",
        "city": {"en": "San Diego, CA", "de": "San Diego, CA", "es": "San Diego, CA", "pt": "San Diego, CA", "lt": "San Diegas, CA"},
        "country": {"en": "USA", "de": "USA", "es": "EE. UU.", "pt": "EUA", "lt": "JAV"},
        "dates": {
            "en": "9–11 August 2027",
            "de": "9.–11. August 2027",
            "es": "9–11 de agosto de 2027",
            "pt": "9–11 de agosto de 2027",
            "lt": "2027 m. rugpjūčio 9–11 d.",
        },
        "venue": {
            "en": "TBA (venue in San Diego, California not yet announced)",
            "de": "Noch nicht bekanntgegeben (TBA; San Diego, Kalifornien)",
            "es": "Por confirmar (TBA; San Diego, California)",
            "pt": "A anunciar (TBA; San Diego, Califórnia)",
            "lt": "Dar nepaskelbta (TBA; San Diegas, Kalifornija)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Agile Alliance & PMI",
            "de": "Agile Alliance & PMI",
            "es": "Agile Alliance y PMI",
            "pt": "Agile Alliance e PMI",
            "lt": "Agile Alliance ir PMI",
        },
        "desc": {
            "en": "North America's flagship annual Agile conference jointly run by Agile Alliance and PMI. Three days uniting global practitioners, Scrum Masters, Product Owners, and executives across Agile delivery and Enterprise Agility.",
            "de": "Nordamerikas große Jahreskonferenz von Agile Alliance und PMI. Drei Tage für Praktiker, Change Agents und Führungskräfte rund um Scrum, Lieferfähigkeit und Enterprise Agility weit über einzelne IT-Teams hinaus.",
            "es": "La gran cita anual de Agile Alliance junto con PMI en Norteamérica: tres días centrados en entrega ágil, Scrum y agilidad empresarial para profesionales, líderes y agentes de cambio.",
            "pt": "A principal conferência anual da Agile Alliance em parceria com o PMI na América do Norte: três dias focados em entrega ágil, Scrum e agilidade organizacional em toda a empresa.",
            "lt": "Pagrindinė metinė Agile Alliance ir PMI konferencija Šiaurės Amerikoje, skirta Agile praktikai, Scrum ir visos organizacijos lankstumui.",
        },
    },
    {
        "id": "scrum-day-madison-2027",
        "name": "Scrum Day Madison 2027 (5th Annual)",
        "continent": "north-america",
        "quarter": "q3",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.scrumday.org/post/scrum-day-madison-returns-for-its-5th-year-on-september-16-2027",
        "city": {"en": "Middleton (Madison), WI", "de": "Middleton (Madison), WI", "es": "Middleton (Madison), WI", "pt": "Middleton (Madison), WI", "lt": "Midltonas (Madisonas), WI"},
        "country": {"en": "USA", "de": "USA", "es": "EE. UU.", "pt": "EUA", "lt": "JAV"},
        "dates": {
            "en": "16 September 2027",
            "de": "16. September 2027",
            "es": "16 de septiembre de 2027",
            "pt": "16 de setembro de 2027",
            "lt": "2027 m. rugsėjo 16 d.",
        },
        "venue": {
            "en": "Madison Marriott West, Middleton, WI",
            "de": "Madison Marriott West, Middleton, WI",
            "es": "Madison Marriott West, Middleton, WI",
            "pt": "Madison Marriott West, Middleton, WI",
            "lt": "Madison Marriott West, Midltonas, WI",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Rebel Scrum",
            "de": "Rebel Scrum",
            "es": "Rebel Scrum",
            "pt": "Rebel Scrum",
            "lt": "Rebel Scrum",
        },
        "desc": {
            "en": "5th annual one-day dedicated Scrum conference in Wisconsin (150+ attendees in 2026). Built around real conversations and practical takeaways for Scrum Masters, Product Owners, and Agile leaders.",
            "de": "Fünfte Jahresausgabe des eintägigen US-Scrum-Events in Wisconsin (über 150 Teilnehmende in 2026). Speziell für Scrum Masters, Product Owners und agile Führungskräfte mit Fokus auf ehrlichen Dialog statt bloßer Folienparaden.",
            "es": "Quinta edición anual en Wisconsin dedicada específicamente a Scrum (más de 150 asistentes en 2026), diseñada para Scrum Masters, Product Owners y líderes que buscan diálogo práctico.",
            "pt": "Quinta edição anual de um dia dedicada especificamente ao Scrum no Wisconsin (mais de 150 participantes em 2026), pensada para conversas reais entre Scrum Masters, Product Owners e líderes.",
            "lt": "Penktoji metinė vienos dienos Scrum konferencija Viskonsine (150+ dalyvių 2026 m.), skirta praktiškiems Scrum Master ir Product Owner pokalbiams.",
        },
    },
    {
        "id": "rsg-central-america-2027",
        "name": "Regional Scrum Gathering Central America 2027",
        "continent": "north-america",
        "quarter": "q4",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.scrumalliance.org/events/regional",
        "city": {"en": "Antigua", "de": "Antigua", "es": "Antigua Guatemala", "pt": "Antígua", "lt": "Antigva"},
        "country": {"en": "Guatemala", "de": "Guatemala", "es": "Guatemala", "pt": "Guatemala", "lt": "Gvatemala"},
        "dates": {
            "en": "5–6 November 2027",
            "de": "5.–6. November 2027",
            "es": "5–6 de noviembre de 2027",
            "pt": "5–6 de novembro de 2027",
            "lt": "2027 m. lapkričio 5–6 d.",
        },
        "venue": {
            "en": "TBA (venue in Antigua, Guatemala not yet announced)",
            "de": "Noch nicht bekanntgegeben (TBA; Antigua Guatemala)",
            "es": "Por confirmar (TBA; Antigua Guatemala)",
            "pt": "A anunciar (TBA; Antígua, Guatemala)",
            "lt": "Dar nepaskelbta (TBA; Antigva, Gvatemala)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Scrum Alliance & regional community",
            "de": "Scrum Alliance & regionale Community",
            "es": "Scrum Alliance y comunidad regional",
            "pt": "Scrum Alliance e comunidade regional",
            "lt": "Scrum Alliance ir regiono bendruomenė",
        },
        "desc": {
            "en": "Official two-day Scrum Alliance Regional Scrum Gathering serving Central America and Spanish-speaking practitioners, coaches, and team leads across the northern Americas.",
            "de": "Offizielles zweitägiges Regional Scrum Gathering der Scrum Alliance für Mittelamerika mit Fokus auf Peer-Learning und Erfahrungsaustausch spanisch- und englischsprachiger Scrum-Teams.",
            "es": "Regional Scrum Gathering oficial de Scrum Alliance de dos días para Centroamérica, punto de encuentro para Scrum Masters, Product Owners y líderes ágiles de habla hispana.",
            "pt": "Regional Scrum Gathering oficial da Scrum Alliance de dois dias para a América Central, reunindo praticantes de Scrum, coaches e líderes da região.",
            "lt": "Oficialus dvejų dienų Scrum Alliance Regional Scrum Gathering renginys Centrinėje Amerikoje, suburiantis regiono Scrum praktikus.",
        },
    },

    # SOUTH AMERICA (4)
    {
        "id": "trends-sp-2027",
        "name": "Trends São Paulo 2027 (by Agile Trends)",
        "continent": "south-america",
        "quarter": "q2",
        "format": "in-person",
        "recommended": True,
        "url": "https://agiletrendsbr.com/",
        "city": {"en": "São Paulo", "de": "São Paulo", "es": "São Paulo", "pt": "São Paulo", "lt": "San Paulas"},
        "country": {"en": "Brazil", "de": "Brasilien", "es": "Brasil", "pt": "Brasil", "lt": "Brazilija"},
        "dates": {
            "en": "4–7 May 2027",
            "de": "4.–7. Mai 2027",
            "es": "4–7 de mayo de 2027",
            "pt": "4–7 de maio de 2027",
            "lt": "2027 m. gegužės 4–7 d.",
        },
        "venue": {
            "en": "Frei Caneca, São Paulo",
            "de": "Frei Caneca, São Paulo",
            "es": "Frei Caneca, São Paulo",
            "pt": "Frei Caneca, São Paulo",
            "lt": "Frei Caneca, San Paulas",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Agile Trends (running since 2013)",
            "de": "Agile Trends (seit 2013)",
            "es": "Agile Trends (desde 2013)",
            "pt": "Agile Trends (desde 2013)",
            "lt": "Agile Trends (nuo 2013 m.)",
        },
        "desc": {
            "en": "Four-day flagship of Brazil's largest Agile conference series (since 2013; 50+ past events, 80,000+ cumulative participants; renamed Trends in 2027). Explicitly tailored for Scrum Masters, Product Owners, Agile Coaches, directors, and teams sharing real company cases.",
            "de": "Viertägiges Flaggschiff von Südamerikas größter Agile-Konferenzreihe (seit 2013, über 50 Events mit 80.000+ Teilnehmenden, ab 2027 unter dem Namen Trends). Ausdrücklich ausgerichtet auf Scrum Masters, Product Owners, Agile Coaches und Fachbereichsleitungen anhand realer Unternehmens-Cases.",
            "es": "Gran encuentro de cuatro días de la mayor serie ágil de Sudamérica (desde 2013, más de 50 eventos). Dirigido expresamente a Scrum Masters, Product Owners, directivos y equipos con casos reales de organizaciones.",
            "pt": "Encontro principal de quatro dias da maior série de conferências ágeis do Brasil (desde 2013, mais de 50 edições e 80 mil participantes acumulados). Direcionado a Scrum Masters, Product Owners, Agile Coaches e líderes empresariais.",
            "lt": "Keturias dienas trunkantis didžiausios Pietų Amerikos Agile konferencijų serijos (nuo 2013 m.) renginys su realiais verslo atvejais Scrum Master, Product Owner ir vadovams.",
        },
    },
    {
        "id": "trends-nordeste-2027",
        "name": "Trends Nordeste 2027 (by Agile Trends)",
        "continent": "south-america",
        "quarter": "q2",
        "format": "in-person",
        "recommended": False,
        "url": "https://agiletrendsbr.com/",
        "city": {"en": "Recife", "de": "Recife", "es": "Recife", "pt": "Recife", "lt": "Resifė"},
        "country": {"en": "Brazil", "de": "Brasilien", "es": "Brasil", "pt": "Brasil", "lt": "Brazilija"},
        "dates": {
            "en": "June 2027 (exact days TBA)",
            "de": "Juni 2027 (genaue Tage noch TBA)",
            "es": "Junio de 2027 (días exactos TBA)",
            "pt": "Junho de 2027 (dias exatos TBA)",
            "lt": "2027 m. birželis (tikslios dienos TBA)",
        },
        "venue": {
            "en": "TBA (venue in Recife not yet announced)",
            "de": "Noch nicht bekanntgegeben (TBA; Recife)",
            "es": "Por confirmar (TBA; Recife)",
            "pt": "A anunciar (TBA; Recife)",
            "lt": "Dar nepaskelbta (TBA; Resifė)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Agile Trends",
            "de": "Agile Trends",
            "es": "Agile Trends",
            "pt": "Agile Trends",
            "lt": "Agile Trends",
        },
        "desc": {
            "en": "Regional Agile Trends edition in Northeast Brazil showcasing public and private case studies in Scrum, product management, delivery flow, leadership, and AI.",
            "de": "Regionalausgabe von Agile Trends im Nordosten Brasiliens mit Praxisberichten aus regionalen Unternehmen und Institutionen zu Scrum, Produktmanagement, Delivery und KI.",
            "es": "Edición regional de Agile Trends en el noreste de Brasil con casos prácticos locales sobre Scrum, producto, entrega, liderazgo e IA.",
            "pt": "Edição regional da Agile Trends no Nordeste do Brasil com casos práticos regionais em Scrum, gestão de produto, entrega, liderança e IA.",
            "lt": "Regioninė Agile Trends konferencija šiaurės rytų Brazilijoje su vietos organizacijų Scrum, produktų ir lyderystės atvejais.",
        },
    },
    {
        "id": "trends-gov-2027",
        "name": "Trends Gov 2027 (by Agile Trends)",
        "continent": "south-america",
        "quarter": "q3",
        "format": "in-person",
        "recommended": False,
        "url": "https://agiletrendsbr.com/",
        "city": {"en": "Brasília", "de": "Brasília", "es": "Brasilia", "pt": "Brasília", "lt": "Brazilija"},
        "country": {"en": "Brazil", "de": "Brasilien", "es": "Brasil", "pt": "Brasil", "lt": "Brazilija"},
        "dates": {
            "en": "30 August – 2 September 2027",
            "de": "30. August – 2. September 2027",
            "es": "30 de agosto – 2 de septiembre de 2027",
            "pt": "30 de agosto – 2 de setembro de 2027",
            "lt": "2027 m. rugpjūčio 30 d. – rugsėjo 2 d.",
        },
        "venue": {
            "en": "Espaço Dois Ipês, Brasília",
            "de": "Espaço Dois Ipês, Brasília",
            "es": "Espaço Dois Ipês, Brasilia",
            "pt": "Espaço Dois Ipês, Brasília",
            "lt": "Espaço Dois Ipês, Brazilija",
        },
        "venue_tba": False,
        "organizer": {
            "en": "Agile Trends",
            "de": "Agile Trends",
            "es": "Agile Trends",
            "pt": "Agile Trends",
            "lt": "Agile Trends",
        },
        "desc": {
            "en": "Four-day conference dedicated specifically to agile delivery, Scrum, digital governance, and transformation in the public sector and government agencies – a standout Beyond-IT showcase.",
            "de": "Viertägige Konferenz speziell für agile Methoden, Scrum, digitale Steuerung und Transformation im öffentlichen Sektor und in Behörden – ein starker Beyond-IT-Praxisfokus.",
            "es": "Conferencia de cuatro días centrada específicamente en agilidad, Scrum y transformación de servicios en el sector público y administraciones gubernamentales.",
            "pt": "Conferência de quatro dias dedicada à agilidade, Scrum e modernização no setor público e na administração pública – um destaque claro de Scrum fora de TI comercial.",
            "lt": "Keturias dienas trunkanti konferencija, skirta Scrum ir lankstaus darbo metodams viešajame sektoriuje bei valstybės institucijose.",
        },
    },
    {
        "id": "scrum-day-brazil-2027",
        "name": "Scrum Day Brazil 2027",
        "continent": "south-america",
        "quarter": "tba",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.scrumday.com.br/",
        "city": {"en": "Brazil (city TBA)", "de": "Brasilien (Stadt noch TBA)", "es": "Brasil (ciudad TBA)", "pt": "Brasil (cidade TBA)", "lt": "Brazilija (miestas TBA)"},
        "country": {"en": "Brazil", "de": "Brasilien", "es": "Brasil", "pt": "Brasil", "lt": "Brazilija"},
        "dates": {
            "en": "TBA 2027 (2027 edition confirmed; exact date pending)",
            "de": "Termin 2027 noch TBA (Ausgabe 2027 offiziell angekündigt)",
            "es": "Fecha 2027 TBA (edición 2027 confirmada oficialmente)",
            "pt": "Data de 2027 TBA (edição confirmada oficialmente: \"Nos vemos em 2027!\")",
            "lt": "2027 m. data TBA (renginys oficialiai patvirtintas)",
        },
        "venue": {
            "en": "TBA (not yet published for 2027)",
            "de": "Noch nicht bekanntgegeben (TBA)",
            "es": "Por confirmar (TBA)",
            "pt": "A anunciar (TBA)",
            "lt": "Dar nepaskelbta (TBA)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Agile Inc / AgileSchool",
            "de": "Agile Inc / AgileSchool",
            "es": "Agile Inc / AgileSchool",
            "pt": "Agile Inc / AgileSchool",
            "lt": "Agile Inc / AgileSchool",
        },
        "desc": {
            "en": "Dedicated Brazilian Scrum community conference. The official organiser site explicitly confirms a 2027 edition (\"Nos vemos em 2027!\"), while exact dates and venue remain to be published.",
            "de": "Brasilianische Community-Konferenz rund um Scrum. Auf der offiziellen Website ist die Ausgabe 2027 ausdrücklich angekündigt (\"Nos vemos em 2027!\"); konkretes Datum und Location werden noch veröffentlicht.",
            "es": "Conferencia comunitaria brasileña dedicada a Scrum. La web oficial confirma la edición de 2027 (\"Nos vemos em 2027!\"), con fechas exactas y sede aún pendientes de anuncio.",
            "pt": "Conferência comunitária brasileira dedicada ao Scrum. O sítio oficial confirma a edição de 2027 (\"Nos vemos em 2027!\"), estando ainda por anunciar a data exata e o espaço.",
            "lt": "Brazilijos Scrum bendruomenės konferencija. Oficiali svetainė jau patvirtino 2027 m. laidą (\"Nos vemos em 2027!\"), o tiksli data ir vieta bus paskelbtos vėliau.",
        },
    },

    # ASIA (6)
    {
        "id": "rsg-tokyo-2027",
        "name": "Regional Scrum Gathering Tokyo 2027 (RSGT)",
        "continent": "asia",
        "quarter": "q1",
        "format": "hybrid",
        "recommended": True,
        "url": "https://2027.scrumgatheringtokyo.org/",
        "city": {"en": "Tokyo", "de": "Tokio", "es": "Tokio", "pt": "Tóquio", "lt": "Tokijas"},
        "country": {"en": "Japan", "de": "Japan", "es": "Japón", "pt": "Japão", "lt": "Japonija"},
        "dates": {
            "en": "6–8 January 2027 (online check-in 5 Jan)",
            "de": "6.–8. Januar 2027 (Online-Check-in 5. Jan)",
            "es": "6–8 de enero de 2027 (check-in online 5 ene)",
            "pt": "6–8 de janeiro de 2027 (check-in online 5 jan)",
            "lt": "2027 m. sausio 6–8 d. (registracija online sausio 5 d.)",
        },
        "venue": {
            "en": "Bellesalle Haneda Airport, 2-7-1 Hanedakuko, Ota City, Tokyo + Online",
            "de": "Bellesalle Haneda Airport, 2-7-1 Hanedakuko, Ota City, Tokio + Online",
            "es": "Bellesalle Haneda Airport, 2-7-1 Hanedakuko, Ota City, Tokio + Online",
            "pt": "Bellesalle Haneda Airport, 2-7-1 Hanedakuko, Ota City, Tóquio + Online",
            "lt": "Bellesalle Haneda Airport, 2-7-1 Hanedakuko, Ota City, Tokijas + Online",
        },
        "venue_tba": False,
        "organizer": {
            "en": "NPO Scrum Tokyo & Scrum Alliance (16th edition)",
            "de": "NPO Scrum Tokyo & Scrum Alliance (16. Ausgabe)",
            "es": "NPO Scrum Tokyo y Scrum Alliance (16.ª edición)",
            "pt": "NPO Scrum Tokyo e Scrum Alliance (16.ª edição)",
            "lt": "NPO Scrum Tokyo ir Scrum Alliance (16-oji laida)",
        },
        "desc": {
            "en": "16th annual edition of Japan's flagship Scrum Gathering, held hybrid right at Haneda Airport. Includes English keynotes, a dedicated English session track, simultaneous translation, a Coaches Clinic, and Open Space Technology on Day 3.",
            "de": "16. Jahresausgabe von Japans traditionsreichstem Scrum-Event im Hybrid-Format direkt am Flughafen Haneda. Bietet englische Keynotes, einen eigenen englischsprachigen Track, Simultanübersetzung, Coaches Clinic und Open Space an Tag 3.",
            "es": "16.ª edición anual del gran encuentro japonés de Scrum en formato híbrido junto al aeropuerto de Haneda, con ponencias y pista dedicada en inglés, traducción simultánea, Coaches Clinic y Open Space el tercer día.",
            "pt": "16.ª edição anual do maior encontro de Scrum do Japão em formato híbrido junto ao aeroporto de Haneda, com keynotes e trilho em inglês, tradução simultânea, Coaches Clinic e Open Space no 3.º dia.",
            "lt": "16-oji Japonijos Scrum konferencija hibridiniu formatu prie Hanedos oro uosto. Programa anglų kalba, sinchroninis vertimas, Coaches Clinic ir Open Space trečią dieną.",
        },
    },
    {
        "id": "rsg-singapore-2027",
        "name": "Regional Scrum Gathering Singapore 2027",
        "continent": "asia",
        "quarter": "q2",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.scrumalliance.org/events/regional",
        "city": {"en": "Singapore", "de": "Singapur", "es": "Singapur", "pt": "Singapura", "lt": "Singapūras"},
        "country": {"en": "Singapore", "de": "Singapur", "es": "Singapur", "pt": "Singapura", "lt": "Singapūras"},
        "dates": {
            "en": "6 May 2027",
            "de": "6. Mai 2027",
            "es": "6 de mayo de 2027",
            "pt": "6 de maio de 2027",
            "lt": "2027 m. gegužės 6 d.",
        },
        "venue": {
            "en": "TBA (venue in Singapore not yet published for 2027)",
            "de": "Noch nicht bekanntgegeben (TBA; Singapur)",
            "es": "Por confirmar (TBA; Singapur)",
            "pt": "A anunciar (TBA; Singapura)",
            "lt": "Dar nepaskelbta (TBA; Singapūras)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Scrum Alliance & Singapore community",
            "de": "Scrum Alliance & lokale Community Singapur",
            "es": "Scrum Alliance y comunidad de Singapur",
            "pt": "Scrum Alliance e comunidade de Singapura",
            "lt": "Scrum Alliance ir Singapūro bendruomenė",
        },
        "desc": {
            "en": "Official Scrum Alliance Regional Scrum Gathering in Southeast Asia's central business hub, uniting Scrum Masters, Product Owners, Agile Coaches, and product leaders across APAC.",
            "de": "Offizielles Regional Scrum Gathering der Scrum Alliance im südostasiatischen Wirtschaftszentrum für Scrum Masters, Product Owners, Coaches und Führungskräfte aus dem gesamten APAC-Raum.",
            "es": "Regional Scrum Gathering oficial de Scrum Alliance en el centro financiero del sudeste asiático, punto de reunión de Scrum Masters, Product Owners y líderes ágiles de Asia-Pacífico.",
            "pt": "Regional Scrum Gathering oficial da Scrum Alliance no polo empresarial do Sudeste Asiático, reunindo Scrum Masters, Product Owners e líderes de toda a região Ásia-Pacífico.",
            "lt": "Oficialus Scrum Alliance Regional Scrum Gathering renginys Pietryčių Azijos verslo centre, suburiantis APAC regiono Scrum praktikus ir lyderius.",
        },
    },
    {
        "id": "rsg-bengaluru-2027",
        "name": "Regional Scrum Gathering Bengaluru 2027",
        "continent": "asia",
        "quarter": "q3",
        "format": "in-person",
        "recommended": False,
        "url": "https://regionalscrumgathering.tryscrum.com/",
        "city": {"en": "Bengaluru", "de": "Bengaluru", "es": "Bangalore (Bengaluru)", "pt": "Bengaluru", "lt": "Bengalūras"},
        "country": {"en": "India", "de": "Indien", "es": "India", "pt": "Índia", "lt": "Indija"},
        "dates": {
            "en": "9–10 July 2027",
            "de": "9.–10. Juli 2027",
            "es": "9–10 de julio de 2027",
            "pt": "9–10 de julho de 2027",
            "lt": "2027 m. liepos 9–10 d.",
        },
        "venue": {
            "en": "Novotel, Outer Ring Road, Bengaluru",
            "de": "Novotel, Outer Ring Road, Bengaluru",
            "es": "Novotel, Outer Ring Road, Bangalore",
            "pt": "Novotel, Outer Ring Road, Bengaluru",
            "lt": "Novotel, Outer Ring Road, Bengalūras",
        },
        "venue_tba": False,
        "organizer": {
            "en": "tryScrum & tryBusinessAgility (Partner: Scrum Alliance)",
            "de": "tryScrum & tryBusinessAgility (Partner: Scrum Alliance)",
            "es": "tryScrum y tryBusinessAgility (Socio: Scrum Alliance)",
            "pt": "tryScrum e tryBusinessAgility (Parceiro: Scrum Alliance)",
            "lt": "tryScrum ir tryBusinessAgility (Partneris: Scrum Alliance)",
        },
        "desc": {
            "en": "Two-day in-person Gathering (4th RSG by host). 2027 theme \"When agents can say 'done', what is the human's job?\" – evidence-based stories on human-AI collaboration expressly welcoming HR, business leaders, Product Owners, and non-IT roles.",
            "de": "Zweitägiges Vor-Ort-Gathering unter dem Leitmotiv \"When agents can say 'done', what is the human's job?\". Statt KI-Hype stehen reale Erfahrungsberichte (inkl. Fehlschlägen) im Fokus, ausdrücklich auch für HR, Fachbereiche, Product Owners und Führungskräfte außerhalb der IT.",
            "es": "Encuentro presencial de dos días bajo el lema \"When agents can say 'done', what is the human's job?\", centrado en casos reales de colaboración humano-IA incluyendo errores aprendidos, abierto a RR. HH., negocio y dirección.",
            "pt": "Encontro presencial de dois dias sob o tema \"When agents can say 'done', what is the human's job?\", focado em casos reais (incluindo o que falhou) sobre trabalho entre pessoas e agentes de IA dentro e fora de TI.",
            "lt": "Dvejų dienų gyvas renginys tema \"When agents can say 'done', what is the human's job?\". Tikri žmogaus ir DI agentų bendradarbiavimo atvejai (įskaitant klaidas) tiek IT, tiek personalo ir verslo lyderiams.",
        },
    },
    {
        "id": "rsg-taipei-2027",
        "name": "Regional Scrum Gathering Taipei 2027",
        "continent": "asia",
        "quarter": "q3",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.scrumalliance.org/events/regional",
        "city": {"en": "Taipei", "de": "Taipeh", "es": "Taipéi", "pt": "Taipé", "lt": "Taipėjus"},
        "country": {"en": "Taiwan", "de": "Taiwan", "es": "Taiwán", "pt": "Taiwan", "lt": "Taivanas"},
        "dates": {
            "en": "14 August 2027",
            "de": "14. August 2027",
            "es": "14 de agosto de 2027",
            "pt": "14 de agosto de 2027",
            "lt": "2027 m. rugpjūčio 14 d.",
        },
        "venue": {
            "en": "TBA (venue in Taipei not yet announced for 2027)",
            "de": "Noch nicht bekanntgegeben (TBA; Taipeh)",
            "es": "Por confirmar (TBA; Taipéi)",
            "pt": "A anunciar (TBA; Taipé)",
            "lt": "Dar nepaskelbta (TBA; Taipėjus)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Scrum Alliance & Taiwan community",
            "de": "Scrum Alliance & Taiwan-Community",
            "es": "Scrum Alliance y comunidad de Taiwán",
            "pt": "Scrum Alliance e comunidade de Taiwan",
            "lt": "Scrum Alliance ir Taivano bendruomenė",
        },
        "desc": {
            "en": "Official one-day Scrum Alliance Regional Scrum Gathering in Taiwan, connecting East Asian Scrum practitioners, agile coaches, and decision-makers.",
            "de": "Offizielles eintägiges Regional Scrum Gathering der Scrum Alliance in Taiwan für Scrum-Praktiker, Agile Coaches und Führungskräfte in Ostasien.",
            "es": "Regional Scrum Gathering oficial de un día de Scrum Alliance en Taiwán para practicantes, coaches ágiles y responsables de decisión en Asia Oriental.",
            "pt": "Regional Scrum Gathering oficial de um dia da Scrum Alliance em Taiwan, reunindo praticantes de Scrum, coaches e decisores da Ásia Oriental.",
            "lt": "Oficialus vienos dienos Scrum Alliance Regional Scrum Gathering renginys Taivane, skirtas Rytų Azijos Scrum praktikams ir vadovams.",
        },
    },
    {
        "id": "rsg-shanghai-2027",
        "name": "Regional Scrum Gathering Shanghai 2027",
        "continent": "asia",
        "quarter": "q3",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.scrumalliance.org/events/regional",
        "city": {"en": "Shanghai", "de": "Shanghai", "es": "Shanghái", "pt": "Xangai", "lt": "Šanchajus"},
        "country": {"en": "China", "de": "China", "es": "China", "pt": "China", "lt": "Kinija"},
        "dates": {
            "en": "11–12 September 2027",
            "de": "11.–12. September 2027",
            "es": "11–12 de septiembre de 2027",
            "pt": "11–12 de setembro de 2027",
            "lt": "2027 m. rugsėjo 11–12 d.",
        },
        "venue": {
            "en": "TBA (venue in Shanghai not yet announced for 2027)",
            "de": "Noch nicht bekanntgegeben (TBA; Shanghai)",
            "es": "Por confirmar (TBA; Shanghái)",
            "pt": "A anunciar (TBA; Xangai)",
            "lt": "Dar nepaskelbta (TBA; Šanchajus)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Scrum Alliance & China community",
            "de": "Scrum Alliance & lokale Community China",
            "es": "Scrum Alliance y comunidad en China",
            "pt": "Scrum Alliance e comunidade na China",
            "lt": "Scrum Alliance ir Kinijos bendruomenė",
        },
        "desc": {
            "en": "Official two-day Scrum Alliance Regional Scrum Gathering in China convening Scrum practitioners, coaches, and enterprise agility teams.",
            "de": "Offizielles zweitägiges Regional Scrum Gathering der Scrum Alliance in China für Scrum-Teams, Coaches und Unternehmens-Transformation.",
            "es": "Regional Scrum Gathering oficial de dos días de Scrum Alliance en China orientado a equipos Scrum, coaches y transformación empresarial.",
            "pt": "Regional Scrum Gathering oficial de dois dias da Scrum Alliance na China para equipas Scrum, coaches e transformação organizacional.",
            "lt": "Oficialus dvejų dienų Scrum Alliance Regional Scrum Gathering renginys Kinijoje Scrum komandoms ir organizacijų transformacijos lyderiams.",
        },
    },
    {
        "id": "rsg-dubai-2027",
        "name": "Regional Scrum Gathering Dubai 2027",
        "continent": "asia",
        "quarter": "q4",
        "format": "in-person",
        "recommended": False,
        "url": "https://www.scrumalliance.org/events/regional",
        "city": {"en": "Dubai", "de": "Dubai", "es": "Dubái", "pt": "Dubai", "lt": "Dubajus"},
        "country": {"en": "United Arab Emirates", "de": "Vereinigte Arabische Emirate", "es": "Emiratos Árabes Unidos", "pt": "Emirados Árabes Unidos", "lt": "Jungtiniai Arabų Emyratai"},
        "dates": {
            "en": "14–15 October 2027",
            "de": "14.–15. Oktober 2027",
            "es": "14–15 de octubre de 2027",
            "pt": "14–15 de outubro de 2027",
            "lt": "2027 m. spalio 14–15 d.",
        },
        "venue": {
            "en": "TBA (venue in Dubai not yet announced for 2027)",
            "de": "Noch nicht bekanntgegeben (TBA; Dubai)",
            "es": "Por confirmar (TBA; Dubái)",
            "pt": "A anunciar (TBA; Dubai)",
            "lt": "Dar nepaskelbta (TBA; Dubajus)",
        },
        "venue_tba": True,
        "organizer": {
            "en": "Scrum Alliance & regional community",
            "de": "Scrum Alliance & regionale Golf-Community",
            "es": "Scrum Alliance y comunidad regional",
            "pt": "Scrum Alliance e comunidade regional",
            "lt": "Scrum Alliance ir regiono bendruomenė",
        },
        "desc": {
            "en": "Official two-day Scrum Alliance Regional Scrum Gathering in West Asia / Middle East, connecting agile leaders and Scrum practitioners from across the Gulf and EMEA.",
            "de": "Offizielles zweitägiges Regional Scrum Gathering der Scrum Alliance in Westasien / Nahost für agile Teams und Führungskräfte aus dem Golf- und EMEA-Raum.",
            "es": "Regional Scrum Gathering oficial de dos días de Scrum Alliance en Asia Occidental y Oriente Medio, punto de encuentro para profesionales del Golfo y EMEA.",
            "pt": "Regional Scrum Gathering oficial de dois dias da Scrum Alliance na Ásia Ocidental e Médio Oriente, ligando praticantes do Golfo e da região EMEA.",
            "lt": "Oficialus dvejų dienų Scrum Alliance Regional Scrum Gathering renginys Vakarų Azijoje ir Artimuosiuose Rytuose.",
        },
    },

    # AFRICA (1 confirmed)
    {
        "id": "rsg-cape-town-2027",
        "name": "Regional Scrum Gathering Cape Town 2027 (SGZA)",
        "continent": "africa",
        "quarter": "q3",
        "format": "in-person",
        "recommended": True,
        "url": "https://sgza.co.za/",
        "city": {"en": "Cape Town", "de": "Kapstadt", "es": "Ciudad del Cabo", "pt": "Cidade do Cabo", "lt": "Keiptaunas"},
        "country": {"en": "South Africa", "de": "Südafrika", "es": "Sudáfrica", "pt": "África do Sul", "lt": "Pietų Afrika"},
        "dates": {
            "en": "26–27 August 2027",
            "de": "26.–27. August 2027",
            "es": "26–27 de agosto de 2027",
            "pt": "26–27 de agosto de 2027",
            "lt": "2027 m. rugpjūčio 26–27 d.",
        },
        "venue": {
            "en": "Lagoon Beach Hotel & Spa, Cape Town, South Africa",
            "de": "Lagoon Beach Hotel & Spa, Kapstadt, Südafrika",
            "es": "Lagoon Beach Hotel & Spa, Ciudad del Cabo, Sudáfrica",
            "pt": "Lagoon Beach Hotel & Spa, Cidade do Cabo, África do Sul",
            "lt": "Lagoon Beach Hotel & Spa, Keiptaunas, Pietų Afrika",
        },
        "venue_tba": False,
        "organizer": {
            "en": "SUGSA (Scrum User Group of South Africa) & Scrum Alliance",
            "de": "SUGSA (Scrum User Group of South Africa) & Scrum Alliance",
            "es": "SUGSA (Scrum User Group of South Africa) y Scrum Alliance",
            "pt": "SUGSA (Scrum User Group of South Africa) e Scrum Alliance",
            "lt": "SUGSA (Scrum User Group of South Africa) ir Scrum Alliance",
        },
        "desc": {
            "en": "Africa's flagship community Scrum conference, verified on both SUGSA's SGZA portal and Scrum Alliance's 2027 Regional calendar. Two days of community-led sessions, practical workshops, and peer exchange in Cape Town.",
            "de": "Afrikas etabliertes Flaggschiff-Community-Event rund um Scrum, doppelt bestätigt über SUGSA und den offiziellen Scrum-Alliance-Kalender 2027. Zwei Tage Community-Sessions, Praxis-Workshops und Austausch am Lagoon Beach.",
            "es": "La principal cita comunitaria de Scrum en África, confirmada tanto en la web oficial de SUGSA como en el calendario oficial de Scrum Alliance para 2027. Dos días de sesiones prácticas y talleres.",
            "pt": "A conferência comunitária de referência do Scrum em África, duplamente confirmada pela SUGSA e pelo calendário oficial da Scrum Alliance para 2027. Dois dias de sessões práticas e partilha comunitária.",
            "lt": "Pagrindinė Afrikos Scrum bendruomenės konferencija, patvirtinta tiek SUGSA svetainėje, tiek Scrum Alliance 2027 m. kalendoriuje. Dvi dienos praktinių sesijų ir dirbtuvių.",
        },
    },
]

RECS = {
    "en": [
        {
            "continent": "Europe",
            "title": "20. Scrum Day 2027 (Stuttgart, Germany)",
            "url": "https://www.scrum-day.de/",
            "meta": "17 June 2027 &middot; memox Stuttgart &middot; On-site (German / DACH)",
            "reason": "Running uninterrupted since 2007, the 20th anniversary edition concentrates tightly on real organisational speed – cutting hand-off delays, queues, and status bureaucracy rather than repeating introductory Scrum theory. Compact one-day format right near Stuttgart main station.",
            "alt": "<strong>Agile Prague (20–21 Sep)</strong> for an English-language, Product-Owner-focused two-day format, or <strong>ScanAgile 27 (Helsinki, 10–11 Mar)</strong> for Nordic non-profit depth.",
        },
        {
            "continent": "North America",
            "title": "Agile2027: An Agile Alliance x PMI Event (San Diego, USA)",
            "url": "https://agilealliance.org/event/agile2027-an-agile-alliance-x-pmi-event/",
            "meta": "9–11 August 2027 &middot; San Diego, CA (Venue TBA) &middot; On-site",
            "reason": "With Global Scrum Gatherings paused/adjusted in 2027, the joint Agile Alliance and PMI flagship offers the widest cross-industry lens in North America – connecting Scrum delivery directly with Enterprise Agility and non-IT leadership realities.",
            "alt": "<strong>Scrum Day Madison (16 Sep, Middleton WI)</strong> for a compact, pure Scrum day at a modest ticket price ($300 early bird).",
        },
        {
            "continent": "South America",
            "title": "Trends São Paulo 2027 by Agile Trends (Brazil)",
            "url": "https://agiletrendsbr.com/",
            "meta": "4–7 May 2027 &middot; Frei Caneca, São Paulo &middot; On-site",
            "reason": "Twelve years running with over 80,000 cumulative attendees makes this South America's most mature practical forum. Its FAQ explicitly targets Scrum Masters, Product Owners, and business leaders exchanging verified company cases rather than pure consultancy pitches.",
            "alt": "<strong>Trends Gov 2027 (30 Aug – 2 Sep, Brasília)</strong> stands out for Beyond-IT teams in public administration and government.",
        },
        {
            "continent": "Asia",
            "title": "Regional Scrum Gathering Tokyo 2027 (RSGT)",
            "url": "https://2027.scrumgatheringtokyo.org/",
            "meta": "6–8 January 2027 &middot; Bellesalle Haneda Airport &amp; Online &middot; Hybrid",
            "reason": "Sixteen consecutive editions combine international keynotes, a dedicated English session track, simultaneous translation, a Coaches Clinic, and a full Day-3 Open Space. Hybrid access and a venue inside Haneda Airport make international attendance remarkably friction-free.",
            "alt": "<strong>RSG Bengaluru (9–10 Jul, Novotel ORR)</strong> for teams tackling AI agents, human accountability, and non-IT leadership.",
        },
        {
            "continent": "Africa",
            "title": "Regional Scrum Gathering Cape Town 2027 (SGZA)",
            "url": "https://sgza.co.za/",
            "meta": "26–27 August 2027 &middot; Lagoon Beach Hotel &amp; Spa, Cape Town &middot; On-site",
            "reason": "As of December 2026, SGZA Cape Town is the continent's only non-predatory Scrum conference with dual official confirmation (SUGSA + Scrum Alliance) and a locked hotel venue. Other established African events such as Agile in Africa typically announce dates three to six months ahead.",
            "alt": "Re-check <strong>Agile in Africa</strong> (Accra) in spring 2027 once 2027 dates follow its October 2026 edition.",
        },
    ],
    "de": [
        {
            "continent": "Europa",
            "title": "20. Scrum Day 2027 (Stuttgart, Deutschland)",
            "url": "https://www.scrum-day.de/",
            "meta": "17. Juni 2027 &middot; memox Stuttgart &middot; Vor Ort",
            "reason": "Deutschlands älteste eigenständige Scrum-Konferenz (seit 2007) liefert zur 20. Ausgabe einen klaren Schwerpunkt ohne Folien-Ballast: Unter dem Thema \"SPEED\" geht es um echte Liegezeiten, Entscheidungsstaus und Handlungsfähigkeit für Scrum Masters, Product Owners und Führung. Zentral am Stuttgarter Hbf und in einem Tag machbar.",
            "alt": "<strong>Agile Prague (20.–21. Sep)</strong> für englischsprachige Product-Owner-Praxis oder <strong>ScanAgile 27 (Helsinki, 10.–11. Mär)</strong> als Non-Profit-Konferenz im Norden.",
        },
        {
            "continent": "Nordamerika",
            "title": "Agile2027: Agile Alliance x PMI (San Diego, USA)",
            "url": "https://agilealliance.org/event/agile2027-an-agile-alliance-x-pmi-event/",
            "meta": "9.–11. August 2027 &middot; San Diego, CA (Location TBA) &middot; Vor Ort",
            "reason": "Da Scrum Alliance 2027 auf regionale Gatherings umstellt, bietet die gemeinsame Hauptkonferenz von Agile Alliance und PMI die größte Branchenbreite in Nordamerika – inklusive starkem Fokus auf Enterprise Agility und Zusammenarbeit jenseits reiner Software-Teams.",
            "alt": "<strong>Scrum Day Madison (16. Sep, Middleton WI)</strong> als kompakter, preislich zugänglicher reiner Scrum-Tag.",
        },
        {
            "continent": "Südamerika",
            "title": "Trends São Paulo 2027 (by Agile Trends, Brasilien)",
            "url": "https://agiletrendsbr.com/",
            "meta": "4.–7. Mai 2027 &middot; Frei Caneca, São Paulo &middot; Vor Ort",
            "reason": "Seit 2013 gewachsen (über 50 Konferenzen, mehr als 80.000 Teilnehmende bisher) und ausdrücklich auf Scrum Masters, Product Owners, Coaches und Fachbereichsleitungen zugeschnitten. Vier Tage echte Fallstudien statt reiner Berater-Theorie.",
            "alt": "<strong>Trends Gov 2027 (30. Aug – 2. Sep, Brasília)</strong> als spezialisierter Beyond-IT-Tipp für Verwaltung und öffentlichen Sektor.",
        },
        {
            "continent": "Asien",
            "title": "Regional Scrum Gathering Tokyo 2027 (RSGT)",
            "url": "https://2027.scrumgatheringtokyo.org/",
            "meta": "6.–8. Januar 2027 &middot; Bellesalle Haneda Airport &amp; Online &middot; Hybrid",
            "reason": "Die 16. Ausgabe verbindet englische Keynotes, einen eigenen englischsprachigen Track, Simultanübersetzung, Coaches Clinic und einen kompletten Open-Space-Tag am 3. Konferenztag. Durch den Hybrid-Zugang und die Lage direkt am Flughafen Haneda ist sie auch international perfekt erreichbar.",
            "alt": "<strong>RSG Bengaluru (9.–10. Jul, Novotel ORR)</strong> speziell für Teams mit Fokus auf KI-Agenten, HR und Fachbereiche außerhalb der IT.",
        },
        {
            "continent": "Afrika",
            "title": "Regional Scrum Gathering Cape Town 2027 (SGZA)",
            "url": "https://sgza.co.za/",
            "meta": "26.–27. August 2027 &middot; Lagoon Beach Hotel &amp; Spa, Kapstadt &middot; Vor Ort",
            "reason": "Stand Dezember 2026 die einzige doppelt verifizierte (SUGSA + Scrum Alliance), bereits mit festem Termin und Hotel bestätigte Scrum-Konferenz des Kontinents. Starke Community-Ausrichtung im direkten Austausch ohne Konzern-Show.",
            "alt": "Für Westafrika im Frühjahr 2027 die 2027-Ankündigung von <strong>Agile in Africa</strong> (Accra) prüfen.",
        },
    ],
    "es": [
        {
            "continent": "Europa",
            "title": "20. Scrum Day 2027 (Stuttgart, Alemania)",
            "url": "https://www.scrum-day.de/",
            "meta": "17 de junio de 2027 &middot; memox Stuttgart &middot; Presencial",
            "reason": "En su 20.º aniversario (desde 2007), es la cita más veterana de Europa dedicada específicamente a Scrum. Su enfoque de 2027 en \"SPEED\" ataca tiempos de espera y bloqueos organizativos con formato concentrado en un solo día.",
            "alt": "<strong>Agile Prague (20–21 sep)</strong> para una agenda en inglés orientada a Product Owners, o <strong>RSG Lisboa (20 may)</strong> en la península ibérica.",
        },
        {
            "continent": "Norteamérica",
            "title": "Agile2027: Agile Alliance x PMI (San Diego, EE. UU.)",
            "url": "https://agilealliance.org/event/agile2027-an-agile-alliance-x-pmi-event/",
            "meta": "9–11 de agosto de 2027 &middot; San Diego, CA (Sede TBA) &middot; Presencial",
            "reason": "Con la transición de Scrum Alliance hacia eventos regionales en 2027, la conferencia conjunta de Agile Alliance y PMI concentra el programa más completo sobre Scrum, entrega de producto y agilidad empresarial fuera de TI.",
            "alt": "<strong>Scrum Day Madison (16 sep, Wisconsin)</strong> como formato compacto de un día 100 % centrado en Scrum.",
        },
        {
            "continent": "Sudamérica",
            "title": "Trends São Paulo 2027 (Agile Trends, Brasil)",
            "url": "https://agiletrendsbr.com/",
            "meta": "4–7 de mayo de 2027 &middot; Frei Caneca, São Paulo &middot; Presencial",
            "reason": "Más de una década de trayectoria y 80.000 asistentes acumulados avalan el evento más consolidado de la región, dirigido explícitamente a Scrum Masters, Product Owners y responsables de negocio mediante casos reales.",
            "alt": "<strong>Trends Gov 2027 (30 ago – 2 sep, Brasilia)</strong> para agilidad en sector público y administración.",
        },
        {
            "continent": "Asia",
            "title": "Regional Scrum Gathering Tokyo 2027 (RSGT)",
            "url": "https://2027.scrumgatheringtokyo.org/",
            "meta": "6–8 de enero de 2027 &middot; Bellesalle Haneda Airport + Online &middot; Híbrido",
            "reason": "En su 16.ª edición reúne pista íntegra en inglés, traducción simultánea, Coaches Clinic y Open Space el tercer día, con participación híbrida abierta al público internacional.",
            "alt": "<strong>RSG Bangalore (9–10 jul)</strong> para equipos que debaten el impacto real de agentes de IA en roles humanos.",
        },
        {
            "continent": "África",
            "title": "Regional Scrum Gathering Cape Town 2027 (SGZA)",
            "url": "https://sgza.co.za/",
            "meta": "26–27 de agosto de 2027 &middot; Lagoon Beach Hotel &amp; Spa, Ciudad del Cabo &middot; Presencial",
            "reason": "A diciembre de 2026 es la única conferencia de Scrum en África ya confirmada oficialmente con fechas y sede cerradas (SUGSA y Scrum Alliance), con sólido espíritu práctico y comunitario.",
            "alt": "Seguir los anuncios de primavera de 2027 para <strong>Agile in Africa</strong> (Acra).",
        },
    ],
    "pt": [
        {
            "continent": "Europa",
            "title": "20. Scrum Day 2027 (Estugarda, Alemanha)",
            "url": "https://www.scrum-day.de/",
            "meta": "17 de junho de 2027 &middot; memox Stuttgart &middot; Presencial",
            "reason": "Na sua 20.ª edição (desde 2007), destaca-se pela densidade prática num único dia de trabalho: o tema \"SPEED\" foca-se em reduzir filas de espera, burocracia e bloqueios reais para Scrum Masters, Product Owners e liderança.",
            "alt": "<strong>Regional Scrum Gathering Lisboa (20 mai)</strong> para a comunidade ibérica, ou <strong>Agile Prague (20–21 set)</strong> em inglês para Product Owners.",
        },
        {
            "continent": "América do Norte",
            "title": "Agile2027: Agile Alliance x PMI (San Diego, EUA)",
            "url": "https://agilealliance.org/event/agile2027-an-agile-alliance-x-pmi-event/",
            "meta": "9–11 de agosto de 2027 &middot; San Diego, CA (Local TBA) &middot; Presencial",
            "reason": "Perante a aposta da Scrum Alliance nos Gatherings Regionais em 2027, o evento conjunto da Agile Alliance com o PMI concentra o programa mais amplo sobre entrega ágil, Scrum e agilidade fora de TI.",
            "alt": "<strong>Scrum Day Madison (16 set, Wisconsin)</strong> como opção focada e acessível de um só dia.",
        },
        {
            "continent": "América do Sul",
            "title": "Trends São Paulo 2027 (Agile Trends, Brasil)",
            "url": "https://agiletrendsbr.com/",
            "meta": "4–7 de maio de 2027 &middot; Frei Caneca, São Paulo &middot; Presencial",
            "reason": "Com mais de 50 edições desde 2013, mantém um foco claro em relatos reais de empresas para Scrum Masters, Product Owners, Agile Coaches e direções de negócio.",
            "alt": "<strong>Trends Gov 2027 (30 ago – 2 set, Brasília)</strong> para agilidade na administração pública e governação.",
        },
        {
            "continent": "Ásia",
            "title": "Regional Scrum Gathering Tokyo 2027 (RSGT)",
            "url": "https://2027.scrumgatheringtokyo.org/",
            "meta": "6–8 de janeiro de 2027 &middot; Bellesalle Haneda Airport + Online &middot; Híbrido",
            "reason": "A 16.ª edição oferece trilho próprio em inglês, tradução simultânea, Coaches Clinic, Open Space ao 3.º dia e acesso híbrido internacional direto a partir de Tóquio.",
            "alt": "<strong>RSG Bengaluru (9–10 jul)</strong> para equipas de produto, RH e liderança a trabalhar com agentes de IA.",
        },
        {
            "continent": "África",
            "title": "Regional Scrum Gathering Cape Town 2027 (SGZA)",
            "url": "https://sgza.co.za/",
            "meta": "26–27 de agosto de 2027 &middot; Lagoon Beach Hotel &amp; Spa, Cidade do Cabo &middot; Presencial",
            "reason": "Em dezembro de 2026 é a única conferência africana de Scrum já duplamente confirmada (SUGSA e Scrum Alliance) com datas e hotel fechados e forte espírito comunitário.",
            "alt": "Acompanhar durante a primavera de 2027 as datas da próxima edição de <strong>Agile in Africa</strong> (Acra).",
        },
    ],
    "lt": [
        {
            "continent": "Europa",
            "title": "20. Scrum Day 2027 (Štutgartas, Vokietija)",
            "url": "https://www.scrum-day.de/",
            "meta": "2027 m. birželio 17 d. &middot; memox Stuttgart &middot; Gyvai",
            "reason": "20-oji seniausios Vokietijos Scrum konferencijos (nuo 2007 m.) laida pasižymi maksimaliu praktiniu dėmesiu per vieną dieną: tema \"SPEED\" skirta kliūtims ir darbų eilių mažinimui komandose ir vadovybėje.",
            "alt": "<strong>Agile Prague (rugsėjo 20–21 d.)</strong> anglų kalba Product Owner rolėms arba <strong>ScanAgile 27 (Helsinkis, kovo 10–11 d.)</strong>.",
        },
        {
            "continent": "Šiaurės Amerika",
            "title": "Agile2027: Agile Alliance x PMI (San Diegas, JAV)",
            "url": "https://agilealliance.org/event/agile2027-an-agile-alliance-x-pmi-event/",
            "meta": "2027 m. rugpjūčio 9–11 d. &middot; San Diegas, CA (Vieta TBA) &middot; Gyvai",
            "reason": "Scrum Alliance 2027 m. sutelkus dėmesį į regioninius susitikimus, bendra Agile Alliance ir PMI konferencija yra plačiausia Šiaurės Amerikos platforma tiek Scrum komandoms, tiek ne IT vadovams.",
            "alt": "<strong>Scrum Day Madison (rugsėjo 16 d., Viskonsinas)</strong> kaip kompaktiškas vienos dienos Scrum renginys.",
        },
        {
            "continent": "Pietų Amerika",
            "title": "Trends São Paulo 2027 (Agile Trends, Brazilija)",
            "url": "https://agiletrendsbr.com/",
            "meta": "2027 m. gegužės 4–7 d. &middot; Frei Caneca, San Paulas &middot; Gyvai",
            "reason": "Nuo 2013 m. rengiama konferencijų serija (50+ renginių) suburia Scrum Master, Product Owner ir verslo vadovus dalintis tikromis įmonių patirtimis.",
            "alt": "<strong>Trends Gov 2027 (rugpjūčio 30 d. – rugsėjo 2 d., Brazilija)</strong> viešojo sektoriaus komandoms.",
        },
        {
            "continent": "Azija",
            "title": "Regional Scrum Gathering Tokyo 2027 (RSGT)",
            "url": "https://2027.scrumgatheringtokyo.org/",
            "meta": "2027 m. sausio 6–8 d. &middot; Bellesalle Haneda Airport + Online &middot; Hibridinis",
            "reason": "16-asis renginys siūlo atskirą programą anglų kalba, sinchroninį vertimą, Coaches Clinic, Open Space dieną ir patogų hibridinį formatą tarptautiniams dalyviams.",
            "alt": "<strong>RSG Bengaluru (liepos 9–10 d.)</strong> komandoms, sprendžiančioms DI agentų ir žmogaus atsakomybės klausimus.",
        },
        {
            "continent": "Afrika",
            "title": "Regional Scrum Gathering Cape Town 2027 (SGZA)",
            "url": "https://sgza.co.za/",
            "meta": "2027 m. rugpjūčio 26–27 d. &middot; Lagoon Beach Hotel &amp; Spa, Keiptaunas &middot; Gyvai",
            "reason": "2026 m. gruodį tai vienintelis Afrikos Scrum renginys su dvigubu oficialiu patvirtinimu (SUGSA ir Scrum Alliance), aiškiomis datomis ir fiksuota vieta.",
            "alt": "Pavasarį verta pasitikrinti <strong>Agile in Africa</strong> (Akra) 2027 m. datos paskelbimą.",
        },
    ],
}


def get_url(event, lang):
    u = event["url"]
    if isinstance(u, dict):
        return u.get(lang, u["default"])
    return u


def build_lang_page(lang: str) -> str:
    t = UI[lang]
    canonical = DOMAIN + SLUGS[lang]

    continent_order = ["europe", "north-america", "south-america", "asia", "africa"]
    continent_counts = {
        c: sum(1 for e in EVENTS if e["continent"] == c)
        for c in continent_order
    }

    sorted_events = sorted(
        EVENTS,
        key=lambda e: (
            (e.get("start") or EVENT_DATES.get(e["id"], ("", ""))[0]) or "9999-99-99",
            e["name"],
        ),
    )

    # Build JSON-LD ItemList
    item_list = []
    for idx, ev in enumerate(sorted_events, 1):
        ev_url = get_url(ev, lang)
        item_list.append({
            "@type": "ListItem",
            "position": idx,
            "name": f"{ev['name']} ({ev['city'][lang]}, {ev['country'][lang]} — {ev['dates'][lang]})".replace("\u2014", "-"),
            "url": ev_url,
        })

    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": t["h1"],
            "description": t["meta_desc"],
            "datePublished": "2026-12-11",
            "dateModified": VERIFIED_DATE_ISO,
            "inLanguage": t["jsonld_lang"],
            "author": {
                "@type": "Person",
                "@id": f"{DOMAIN}/#author",
                "name": "Carlos Lucas",
                "url": f"{DOMAIN}/",
            },
            "publisher": {
                "@type": "Person",
                "name": "Carlos Lucas",
                "url": f"{DOMAIN}/",
            },
            "mainEntityOfPage": canonical,
            "image": f"{DOMAIN}/assets/og-the-number-on-the-wall.jpg",
            "about": {
                "@type": "Book",
                "@id": f"{DOMAIN}/#book",
                "name": "The Number on the Wall: A Business Novel About Scrum Beyond IT",
                "isbn": "9798146680767",
            },
        },
        {
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": t["h1"],
            "numberOfItems": len(EVENTS),
            "itemListElement": item_list,
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": t["nav_book"], "item": DOMAIN + t["home_href"]},
                {"@type": "ListItem", "position": 2, "name": t["nav_news"], "item": DOMAIN + t["news_href"]},
                {"@type": "ListItem", "position": 3, "name": t["crumb_last"], "item": canonical},
            ],
        },
    ]

    hreflang_links = "\n".join(
        f'  <link rel="alternate" hreflang="{hl}" href="{href}">'
        for hl, href in HREFLANG_MAP
    )

    # Header language switcher
    lang_map_ui = [
        ("en", "EN", SLUGS["en"]),
        ("de", "DE", SLUGS["de"]),
        ("es-ES", "ES", SLUGS["es"]),
        ("pt-PT", "PT", SLUGS["pt"]),
        ("lt", "LT", SLUGS["lt"]),
    ]
    current_hl = {"en": "en", "de": "de", "es": "es-ES", "pt": "pt-PT", "lt": "lt"}[lang]

    header_langs_html = "\n          ".join(
        f'<span class="lang-current" aria-current="page">{label}</span>'
        if hl == current_hl
        else f'<a href="{slug}" lang="{hl}">{label}</a>'
        for hl, label, slug in lang_map_ui
    )
    footer_langs_html = "\n          ".join(
        f'<span class="edition-current" aria-current="page">{label}</span>'
        if hl == current_hl
        else f'<a href="{slug}" lang="{hl}">{label}</a>'
        for hl, label, slug in lang_map_ui
    )

    # Summary stat strip (5 continents)
    stat_cards_html = "\n".join(
        f"""          <button type="button" class="conf-stat-card" data-jump-continent="{c}" aria-pressed="false">
            <span class="conf-stat-num">{continent_counts[c]}</span>
            <span class="conf-stat-label">{escape(t["continents"][c])}</span>
            <span class="conf-stat-sub">{escape(t["stat_sub"][c])}</span>
          </button>"""
        for c in continent_order
    )

    # Continent filter pills
    pills_order = ["all"] + continent_order
    pills_html = "\n".join(
        f'            <button type="button" class="cat-btn" data-continent="{c}" aria-pressed="{"true" if c == "all" else "false"}">{escape(t["continents"][c])} ({len(EVENTS) if c == "all" else continent_counts[c]})</button>'
        for c in pills_order
    )

    # Quarter select options
    quarter_options_html = "\n".join(
        f'                <option value="{q}">{escape(label)}</option>'
        for q, label in t["quarters"].items()
    )

    # Format select options
    format_options_html = "\n".join(
        f'                <option value="{fk}">{escape(fv)}</option>'
        for fk, fv in t["formats"].items()
    )

    # Event cards
    cards_parts = []
    for ev_idx, ev in enumerate(sorted_events):
        ev_start = ev.get("start") or EVENT_DATES.get(ev["id"], ("", ""))[0]
        ev_end = ev.get("end") or EVENT_DATES.get(ev["id"], ("", ""))[1]
        ev_url = get_url(ev, lang)
        city_s = ev["city"][lang]
        country_s = ev["country"][lang]
        dates_s = ev["dates"][lang]
        venue_s = ev["venue"][lang]
        org_s = ev["organizer"][lang]
        desc_s = ev["desc"][lang]
        cont_label = t["continents"][ev["continent"]]
        fmt_label = t["format_labels"][ev["format"]]
        ev_status = ev.get("status", "open")
        status_label = STATUS_LABELS[lang].get(ev_status, "")
        status_badge_html = (
            f'\n              <span class="conf-badge conf-badge-status is-{escape(ev_status)}">{escape(status_label)}</span>'
            if status_label
            else ""
        )
        ev_price = ev.get("price")
        if isinstance(ev_price, dict):
            ev_price = ev_price.get(lang, ev_price.get("default", ""))
        price_row_html = (
            f"""
              <div class="conf-meta-row">
                <dt>{escape(PRICE_LABEL[lang])}</dt>
                <dd>{escape(ev_price)}</dd>
              </div>"""
            if ev_price
            else ""
        )
        search_blob = " ".join([
            ev["name"],
            cont_label,
            city_s,
            country_s,
            dates_s,
            venue_s,
            org_s,
            desc_s,
            fmt_label,
            ev_price or "",
            status_label,
        ]).lower()

        pick_badge_html = (
            f'\n              <span class="conf-badge conf-badge-pick">{escape(t["pick_badge"])}</span>'
            if ev["recommended"]
            else ""
        )
        tba_cls = ' class="is-tba"' if ev["venue_tba"] else ""
        rec_cls = " is-recommended" if ev["recommended"] else ""
        hidden_init = " is-hidden" if ev_idx >= 3 else ""

        cards_parts.append(
            f"""          <article class="conf-card{rec_cls}{hidden_init}"
                   data-continent="{ev['continent']}"
                   data-country="{escape(country_s)}"
                   data-quarter="{ev['quarter']}"
                   data-format="{ev['format']}"
                   data-start="{escape(ev_start)}"
                   data-end="{escape(ev_end)}"
                   data-recommended="{"1" if ev['recommended'] else "0"}"
                   data-search="{escape(search_blob)}">
            <div class="conf-card-badges">
              <span class="conf-badge">{escape(cont_label)}</span>
              <span class="conf-badge conf-badge-format">{escape(fmt_label)}</span>{pick_badge_html}{status_badge_html}
            </div>
            <h3 class="conf-card-title"><a href="{escape(ev_url)}" target="_blank" rel="noopener noreferrer">{escape(ev["name"])}</a></h3>
            <dl class="conf-meta-grid">
              <div class="conf-meta-row">
                <dt>{escape(t["lbl_city_country"])}</dt>
                <dd>{escape(city_s)}, {escape(country_s)}</dd>
              </div>
              <div class="conf-meta-row">
                <dt>{escape(t["lbl_dates"])}</dt>
                <dd>{escape(dates_s)}</dd>
              </div>
              <div class="conf-meta-row">
                <dt>{escape(t["lbl_venue"])}</dt>
                <dd{tba_cls}>{escape(venue_s)}</dd>
              </div>
              <div class="conf-meta-row">
                <dt>{escape(t["lbl_organizer"])}</dt>
                <dd>{escape(org_s)}</dd>
              </div>{price_row_html}
            </dl>
            <p class="conf-card-desc">{escape(desc_s)}</p>
            <div class="conf-card-footer">
              <a href="{escape(ev_url)}" class="conf-ext-link" target="_blank" rel="noopener noreferrer">{t["cta_official"].replace("&rarr;", "&#8599;")}</a>
              <span class="conf-source-tag">{escape(t["source_badge"])}</span>
            </div>
          </article>"""
        )
    cards_html = "\n".join(cards_parts)

    # Continent recommendations
    rec_cards_html = "\n".join(
        f"""          <article class="conf-rec-card">
            <span class="conf-rec-continent">{escape(rc["continent"])}</span>
            <h3><a href="{escape(rc["url"])}" target="_blank" rel="noopener noreferrer">{escape(rc["title"])}</a></h3>
            <div class="conf-rec-meta">{rc["meta"]}</div>
            <p>{escape(rc["reason"])}</p>
            <div class="conf-rec-alt">{escape(t["rec_alt_label"])} {rc["alt"]}</div>
            <div class="conf-rec-footer">
              <a href="{escape(rc["url"])}" class="conf-ext-link" target="_blank" rel="noopener noreferrer">{t["cta_official"].replace("&rarr;", "&#8599;")}</a>
            </div>
          </article>"""
        for rc in RECS[lang]
    )

    # Checklist
    check_items_html = "\n".join(
        f"              <li><strong>{escape(head)}</strong> {body}</li>"
        for head, body in t["check_items"]
    )

    # Chips
    chips_html = "\n".join(
        f'          <a href="{href}" class="hub-chip">{escape(lbl)}</a>'
        for href, lbl in t["chips"]
    )

    why = WHY_ATTEND[lang]
    byline_html = BYLINE_FMT[lang].format(date=escape(VERIFIED_DATE_LABEL[lang]), total=len(EVENTS))
    fineprint_head_html = FINEPRINT_HEAD[lang].format(date=escape(VERIFIED_DATE_LABEL[lang]))
    fineprint_aria = escape(FINEPRINT_HEAD[lang].format(date=VERIFIED_DATE_LABEL[lang]).replace("&amp;", "&").rstrip(":"))

    initial_count_html = t["count_tpl"].format(n=len(EVENTS), total=len(EVENTS))
    js_count_tpl = t["count_tpl"].replace('"', '\\"')
    prev_ui = PREVIEW_UI[lang]
    initial_preview_html = prev_ui["preview_count_tpl"].format(
        n=min(3, len(sorted_events)), total=len(sorted_events)
    )
    js_preview_tpl = prev_ui["preview_count_tpl"].replace('"', '\\"')
    js_show_all = prev_ui["show_all"].format(total=len(sorted_events)).replace('"', '\\"')
    js_show_next3 = prev_ui["show_next3"].replace('"', '\\"')

    html = f"""<!DOCTYPE html>
<html lang="{t['html_lang']}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{escape(t['title'])}</title>
  <meta name="description" content="{escape(t['meta_desc'])}">
  <meta name="author" content="Carlos Lucas">
  <meta name="date" content="{VERIFIED_DATE_ISO}">
  <link rel="canonical" href="{canonical}">
{hreflang_links}

  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Carlos Lucas">
  <meta property="og:locale" content="{t['og_locale']}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:title" content="{escape(t['h1'])}">
  <meta property="og:description" content="{escape(t['meta_desc'])}">
  <meta property="og:image" content="{DOMAIN}/assets/og-the-number-on-the-wall.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{escape(t['h1'])}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{escape(t['h1'])}">
  <meta name="twitter:description" content="{escape(t['meta_desc'])}">
  <meta name="twitter:image" content="{DOMAIN}/assets/og-the-number-on-the-wall.jpg">

  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/style.css?v=20261211c">

  <script type="application/ld+json">
{json.dumps(jsonld, ensure_ascii=False, indent=2)}
  </script>
</head>
<body class="page-article">
  <a href="#main-content" class="skip-link">{escape(t['skip'])}</a>

  <header class="site-header">
    <div class="container">
      <a href="{t['home_href']}" class="brand">Carlos Lucas</a>
      <div class="header-right">
        <nav class="site-nav" aria-label="{escape(t['nav_label'])}">
          <a href="{t['home_href']}" title="{escape(t['nav_book_title'])}">{escape(t['nav_book'])}</a>
          <a href="{t['tools_href']}" title="{escape(t['nav_tools_title'])}">{escape(t['nav_tools'])}</a>
          <a href="{t['news_href']}" aria-current="page" title="{escape(t['nav_news_title'])}">{escape(t['nav_news'])}</a>
          <a href="{t['cta_href']}" class="nav-cta" title="{escape(t['nav_cta_title'])}">{escape(t['nav_cta'])}</a>
        </nav>
        <div class="header-lang" role="navigation" aria-label="{escape(t['lang_label'])}">
          {header_langs_html}
        </div>
      </div>
    </div>
  </header>

  <main id="main-content">
    <div class="container">
      <article class="doc-sheet article-sheet">
        <nav class="breadcrumb-trail" aria-label="Breadcrumb">
          <a href="{t['home_href']}">{escape(t['nav_book'])}</a> / <a href="{t['news_href']}">{escape(t['nav_news'])}</a> / <span>{escape(t['crumb_last'])}</span>
        </nav>

        <header class="article-header">
          <span class="eyebrow">{escape(t['eyebrow'])}</span>
          <h1>{escape(t['h1'])}</h1>
          <p class="article-lead">{escape(t['lead'])}</p>
          <span class="article-meta">{byline_html}</span>
        </header>

        <div class="conf-summary-bar" role="group" aria-label="{escape(t['continents']['all'])}">
{stat_cards_html}
        </div>

        <section class="conf-why-box" aria-labelledby="conf-why-title">
          <h2 id="conf-why-title" class="conf-why-title">{escape(why['title'])}</h2>
          <p>{escape(why['p1'])}</p>
          <p>{escape(why['p2'])}</p>
        </section>

        <section class="conf-explorer" id="conf-explorer" aria-labelledby="conf-explorer-title">
          <div class="conf-explorer-head">
            <h2 id="conf-explorer-title">{escape(t['explorer_h2'])}</h2>
            <a href="#continent-picks" class="conf-jump-picks">{t['jump_picks']}</a>
          </div>

          <div class="conf-continent-pills" id="conf-continent-pills" role="group" aria-label="{escape(t['continents']['all'])}">
{pills_html}
          </div>

          <div class="conf-controls-grid">
            <div class="conf-field">
              <label for="conf-search">{escape(t['search_label'])}</label>
              <input type="search" id="conf-search" class="conf-input" placeholder="{escape(t['search_ph'])}">
            </div>
            <div class="conf-field">
              <label for="conf-country">{escape(t['country_label'])}</label>
              <select id="conf-country" class="conf-select">
                <option value="all">{escape(t['country_all'])}</option>
              </select>
            </div>
            <div class="conf-field">
              <label for="conf-quarter">{escape(t['quarter_label'])}</label>
              <select id="conf-quarter" class="conf-select">
{quarter_options_html}
              </select>
            </div>
            <div class="conf-field">
              <label for="conf-format">{escape(t['format_label'])}</label>
              <select id="conf-format" class="conf-select">
{format_options_html}
              </select>
            </div>
          </div>

          <div class="conf-status-bar">
            <span class="conf-status-count" id="conf-count" aria-live="polite">{initial_preview_html}</span>
            <div class="conf-status-actions">
              <button type="button" class="conf-toggle-btn" id="conf-toggle-all" aria-expanded="false">{escape(prev_ui['show_all'].format(total=len(sorted_events)))}</button>
              <button type="button" class="conf-reset-btn is-hidden" id="conf-reset">{escape(t['reset_btn'])}</button>
            </div>
          </div>

          <div class="conf-grid is-preview-3" id="conf-grid">
{cards_html}
          </div>

          <div class="conf-empty" id="conf-empty">
            <p>{escape(t['empty_text'])}</p>
            <button type="button" class="conf-reset-btn" id="conf-empty-reset">{escape(t['reset_btn'])}</button>
          </div>
        </section>

        <section class="conf-rec-section" id="continent-picks" aria-labelledby="rec-heading">
          <h2 id="rec-heading">{escape(t['rec_h2'])}</h2>
          <p class="conf-rec-intro">{escape(t['rec_intro'])}</p>
          <div class="conf-rec-grid">
{rec_cards_html}
          </div>
        </section>

        <details class="praxis-fold" id="conf-checklist" open>
          <summary class="praxis-summary">
            <div class="praxis-summary-main">
              <span class="praxis-step-title">{escape(t['check_title'])}</span>
              <span class="praxis-step-preview">{escape(t['check_preview'])}</span>
            </div>
            <span class="fold-badge" aria-hidden="true">{escape(t['check_badge'])}</span>
          </summary>
          <div class="praxis-body">
            <ol>
{check_items_html}
            </ol>
            <div class="note-box">
              {escape(t['check_note'])}
            </div>
          </div>
        </details>

        <aside class="conf-fineprint" aria-label="{fineprint_aria}">
          <p><strong>{fineprint_head_html}</strong> {t['method_p1']} {t['method_p2']}</p>
          <p>{escape(FINEPRINT_MONTHLY[lang])}</p>
        </aside>

        <div class="hub-chip-row">
{chips_html}
        </div>

        <div class="book-closing">
          <div class="index-card">
            <div class="index-card-pin" aria-hidden="true"></div>
            <div class="index-card-inner">
              <h3>{escape(t['closing_h3'])}</h3>
              <p>{t['closing_p']}</p>
              <div class="cta-row">
                <a href="{t['home_href']}" class="cta-btn-primary">{escape(t['closing_p1'])}</a>
                <a href="{t['cta_href']}" class="cta-btn-secondary">{escape(t['closing_p2'])}</a>
              </div>
            </div>
          </div>
        </div>

        <nav class="article-footer-nav" aria-label="Article navigation">
          <a href="{t['news_href']}">{t['nav_prev']}</a>
          <a href="{t['nav_next_href']}">{t['nav_next']}</a>
        </nav>
      </article>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-row">
        <span>&copy; 2026 Carlos Lucas</span>
        <div class="footer-links">
          <a href="{t['home_href']}">{escape(t['nav_book'])}</a>
          <a href="{t['tools_href']}">{escape(t['nav_tools'])}</a>
          <a href="{t['news_href']}">{escape(t['nav_news'])}</a>
          <a href="{t['footer_plain_href']}">{escape(t['footer_plain'])}</a>
          <a href="/imprint">{escape(t['footer_imprint'])}</a>
          <a href="/imprint#trademarks">{t['footer_tm']}</a>
          <a href="/privacy">{escape(t['footer_privacy'])}</a>
          <a href="https://www.linkedin.com/in/it-for-humans/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://open.spotify.com/artist/0n5fZ8BYZffnaL8Ug45Vjm" target="_blank" rel="noopener noreferrer">CINZA (Spotify)</a>
        </div>
      </div>
      <div class="footer-editions">
        <div class="edition-links" role="navigation" aria-label="{escape(t['lang_label'])}">
          <span>{escape(t['footer_editions_label'])}</span>
          {footer_langs_html}
        </div>
        <span>{escape(t['footer_editions_note'])}</span>
      </div>
    </div>
  </footer>

  <script>
    (function () {{
      'use strict';
      var gridEl = document.getElementById('conf-grid');
      var cards = Array.prototype.slice.call(document.querySelectorAll('#conf-grid .conf-card'));
      var pillsWrap = document.getElementById('conf-continent-pills');
      var statBtns = Array.prototype.slice.call(document.querySelectorAll('.conf-stat-card'));
      var searchInput = document.getElementById('conf-search');
      var countrySelect = document.getElementById('conf-country');
      var quarterSelect = document.getElementById('conf-quarter');
      var formatSelect = document.getElementById('conf-format');
      var countEl = document.getElementById('conf-count');
      var emptyEl = document.getElementById('conf-empty');
      var toggleAllBtn = document.getElementById('conf-toggle-all');
      var resetBtn = document.getElementById('conf-reset');
      var emptyResetBtn = document.getElementById('conf-empty-reset');
      var countTpl = "{js_count_tpl}";
      var previewTpl = "{js_preview_tpl}";
      var showAllLabel = "{js_show_all}";
      var showNext3Label = "{js_show_next3}";

      if (!cards.length || !pillsWrap || !countrySelect) return;

      var now = new Date();
      var mm = now.getMonth() + 1;
      var dd = now.getDate();
      var todayISO = now.getFullYear() + '-' + (mm < 10 ? '0' + mm : mm) + '-' + (dd < 10 ? '0' + dd : dd);
      var activeContinent = 'all';
      var showAll = false;

      // Populate unique country options from verified cards
      var countrySet = {{}};
      cards.forEach(function (card) {{
        var c = card.getAttribute('data-country');
        if (c) countrySet[c] = true;
      }});
      Object.keys(countrySet).sort(function (a, b) {{
        return a.localeCompare(b);
      }}).forEach(function (countryName) {{
        var opt = document.createElement('option');
        opt.value = countryName;
        opt.textContent = countryName;
        countrySelect.appendChild(opt);
      }});

      function syncContinentButtons() {{
        var pillBtns = Array.prototype.slice.call(pillsWrap.querySelectorAll('.cat-btn'));
        pillBtns.forEach(function (btn) {{
          var val = btn.getAttribute('data-continent');
          btn.setAttribute('aria-pressed', val === activeContinent ? 'true' : 'false');
        }});
        statBtns.forEach(function (btn) {{
          var val = btn.getAttribute('data-jump-continent');
          btn.setAttribute('aria-pressed', val === activeContinent ? 'true' : 'false');
        }});
      }}

      function getNextThreeUpcoming() {{
        var upcoming = cards.filter(function (card) {{
          var s = card.getAttribute('data-start') || '';
          var e = card.getAttribute('data-end') || s;
          return s && e >= todayISO;
        }}).sort(function (a, b) {{
          var sa = a.getAttribute('data-start') || '';
          var sb = b.getAttribute('data-start') || '';
          return sa < sb ? -1 : (sa > sb ? 1 : 0);
        }});
        return upcoming.length ? upcoming.slice(0, 3) : cards.slice(0, 3);
      }}

      function hasActiveFilter() {{
        var q = (searchInput ? searchInput.value : '').trim();
        var countryVal = countrySelect.value || 'all';
        var quarterVal = quarterSelect ? quarterSelect.value : 'all';
        var formatVal = formatSelect ? formatSelect.value : 'all';
        return activeContinent !== 'all' || !!q || countryVal !== 'all' || quarterVal !== 'all' || formatVal !== 'all';
      }}

      function applyFilters() {{
        var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
        var countryVal = countrySelect.value || 'all';
        var quarterVal = quarterSelect ? quarterSelect.value : 'all';
        var formatVal = formatSelect ? formatSelect.value : 'all';
        var filtering = hasActiveFilter();
        var isPreview = !filtering && !showAll;
        var nextThree = isPreview ? getNextThreeUpcoming() : [];
        var visible = 0;

        cards.forEach(function (card) {{
          var show;
          if (isPreview) {{
            show = nextThree.indexOf(card) !== -1;
          }} else {{
            var okCont = activeContinent === 'all' || card.getAttribute('data-continent') === activeContinent;
            var okCountry = countryVal === 'all' || card.getAttribute('data-country') === countryVal;
            var okQuarter = quarterVal === 'all' || card.getAttribute('data-quarter') === quarterVal;
            var okFormat = true;
            if (formatVal === 'recommended') {{
              okFormat = card.getAttribute('data-recommended') === '1';
            }} else if (formatVal === 'in-person' || formatVal === 'hybrid') {{
              okFormat = card.getAttribute('data-format') === formatVal;
            }}
            var okSearch = !q || (card.getAttribute('data-search') || '').indexOf(q) !== -1;
            show = okCont && okCountry && okQuarter && okFormat && okSearch;
          }}
          card.classList.toggle('is-hidden', !show);
          if (show) visible += 1;
        }});

        if (gridEl) {{
          gridEl.classList.toggle('is-preview-3', isPreview);
        }}
        if (countEl) {{
          var activeTpl = isPreview ? previewTpl : countTpl;
          countEl.innerHTML = activeTpl
            .replace('{{n}}', String(visible))
            .replace('{{total}}', String(cards.length));
        }}
        if (toggleAllBtn) {{
          toggleAllBtn.classList.toggle('is-hidden', filtering);
          toggleAllBtn.textContent = showAll ? showNext3Label : showAllLabel;
          toggleAllBtn.setAttribute('aria-expanded', showAll ? 'true' : 'false');
        }}
        if (resetBtn) {{
          resetBtn.classList.toggle('is-hidden', !filtering);
        }}
        if (emptyEl) {{
          emptyEl.classList.toggle('is-visible', visible === 0);
        }}
      }}

      function resetAll() {{
        activeContinent = 'all';
        showAll = false;
        if (searchInput) searchInput.value = '';
        countrySelect.value = 'all';
        if (quarterSelect) quarterSelect.value = 'all';
        if (formatSelect) formatSelect.value = 'all';
        syncContinentButtons();
        applyFilters();
      }}

      pillsWrap.addEventListener('click', function (ev) {{
        var btn = ev.target && ev.target.closest ? ev.target.closest('.cat-btn') : null;
        if (!btn) return;
        var clicked = btn.getAttribute('data-continent') || 'all';
        activeContinent = clicked;
        showAll = (clicked === 'all');
        syncContinentButtons();
        applyFilters();
      }});

      statBtns.forEach(function (btn) {{
        btn.addEventListener('click', function () {{
          var targetCont = btn.getAttribute('data-jump-continent') || 'all';
          activeContinent = (activeContinent === targetCont) ? 'all' : targetCont;
          showAll = false;
          syncContinentButtons();
          applyFilters();
          var explorer = document.getElementById('conf-explorer');
          if (explorer && explorer.scrollIntoView) {{
            explorer.scrollIntoView({{ behavior: 'smooth', block: 'start' }});
          }}
        }});
      }});

      if (toggleAllBtn) {{
        toggleAllBtn.addEventListener('click', function () {{
          showAll = !showAll;
          applyFilters();
        }});
      }}

      if (searchInput) searchInput.addEventListener('input', applyFilters);
      countrySelect.addEventListener('change', applyFilters);
      if (quarterSelect) quarterSelect.addEventListener('change', applyFilters);
      if (formatSelect) formatSelect.addEventListener('change', applyFilters);
      if (resetBtn) resetBtn.addEventListener('click', resetAll);
      if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAll);

      syncContinentButtons();
      applyFilters();
    }})();
  </script>
</body>
</html>
"""
    assert "\u2014" not in html, f"Em-dash found in {lang} output!"
    return html


def main():
    for lang, rel_url in SLUGS.items():
        out_path = ROOT / rel_url.strip("/") / "index.html"
        out_path.parent.mkdir(parents=True, exist_ok=True)
        html = build_lang_page(lang)
        out_path.write_text(html, encoding="utf-8")
        print(f"Wrote {out_path} ({len(html)} bytes)")


if __name__ == "__main__":
    main()
