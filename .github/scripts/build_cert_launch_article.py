#!/usr/bin/env python3
"""
Builds the 5-language Launch Special Article introducing the 177-provider
Global Scrum Certification Comparison Directory across carloslucas.de.
Zero em-dashes, zero AI cliches, natural AI term variation (AI-Wortregel),
strict PT-PT / EN-GB / DE du / ES tu / LT, animated Canvas chart (zero SVG).
"""
from __future__ import annotations

import json
import sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOMAIN = "https://carloslucas.de"
PUBLISH_DATE = "2026-12-17"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cert_country_guides import HUB_PATHS, NAV_LABELS  # type: ignore

LANGS = ("en", "de", "es", "pt", "lt")

ARTICLE_SLUGS = {
    "en": "/scrum-news/scrum-certification-providers-compared-worldwide/",
    "de": "/de/scrum-news/scrum-zertifikat-anbieter-weltweit-vergleichen/",
    "es": "/es/scrum-news/comparativa-proveedores-certificacion-scrum-mundo/",
    "pt": "/pt/scrum-news/comparar-fornecedores-certificacao-scrum-mundo/",
    "lt": "/lt/scrum-news/scrum-sertifikatu-teikeju-palyginimas-pasaulyje/",
}

ARTICLES = {
    "en": {
        "title": "177 Scrum Certification Providers Compared Worldwide: Free Tracks, State Grants &amp; Real Costs | Carlos Lucas",
        "h1": "177 Scrum Certification Providers Compared Worldwide: Avoid the €2,500 Trap",
        "crumb": "Certification Directory Launch",
        "eyebrow": "Special Guide · Global Directory",
        "lead": "Two colleagues in the same operations department can hold equivalent entry-level Scrum credentials while spending either €0, €185, or €2,200 over four years. Our new interactive directory compares 177 certification bodies and local training academies across 17 countries.",
        "meta": "By Carlos Lucas · 17 December 2026 · 6 min read",
        "hook_cards": [
            ("Hidden Renewal Costs", "Some entry certificates look affordable on booking day but charge $50 to $995 per year or biennial renewal fees plus continuing education units."),
            ("Untapped State Grants", "Across Germany, Austria, Ireland, Spain, Portugal, Lithuania, Canada, and Pakistan, public vouchers routinely fund 25% to 100% of tuition."),
            ("Platform Review Traps", "High star averages can mask removed-review warnings, tiny 1-review samples, or conglomerate domains mixing IT training with vehicle testing."),
        ],
        "s1_tag": "1. Structure Beats Marketing",
        "s1_h2": "Certification Issuer vs. Training Provider: Who Actually Awards the Credential?",
        "s1_p1": "Most non-IT professionals start by googling a course date in their city and paying a commercial bootcamp €1,400, unaware that certification issuers and local training academies are often two completely different entities. An issuer such as Scrum.org, EXIN, PMI, CertiProf, or SCRUMstudy owns the syllabus and exam standard, while a training provider delivers live tuition.",
        "s1_p2": "That distinction matters directly to your budget. Scrum.org lets you take its PSM I or PSPO I online exam for $200 USD without buying a course, and its Open Assessments cost zero. Conversely, Scrum Alliance (CSM / CSPO) and Scaled Agile (SAFe) bundle mandatory multi-day classes into higher upfront prices and add recurring renewal fees.",
        "chart": {
            "title": "Estimated 4-Year Total Cost per Certification Track (EUR equivalent orientation)",
            "subtitle": "Initial upfront outlay (solid bar) vs. cumulative multi-year renewal fees (light tail)",
            "maxVal": 2200,
            "legend": "Orientation comparison (Dec 2026): State-funded tracks cover tuition where eligible; commercial fees depend on exchange rates and provider.",
            "tracks": [
                {"label": "Free Entry (Scrum.org Open / CertiProf SFPC / SCRUMstudy SFC)", "initial": 45, "total": 45, "totalLabel": "0 – 45 EUR", "detail": "0 EUR exams & open assessments; optional $50 CertiProf badge", "tone": "green"},
                {"label": "Public Voucher Track (AZAV DE / NAVTTC PK / Kursuok LT / Skillnet IE)", "initial": 0, "total": 185, "totalLabel": "0 – 185 EUR", "detail": "0 EUR public tuition; optional external exam voucher if unbundled", "tone": "navy"},
                {"label": "Direct Exam-Only + Self-Study (Scrum.org PSM I / EXIN ASF)", "initial": 185, "total": 185, "totalLabel": "~185 – 220 EUR", "detail": "One-off assessment fee ($200 – $240 USD), lifetime validity, 0 EUR renewal", "tone": "gold"},
                {"label": "Live Course + Renewal (Scrum Alliance CSM / SAFe SSM)", "initial": 1150, "total": 1950, "totalLabel": "950 – 2,000+ EUR", "detail": "Mandatory course tuition plus periodic 2-year or annual renewal fees", "tone": "red"},
            ],
        },
        "s1_caption": "Looking strictly at four-year cost shows why checking the renewal policy matters as much as the ticket price.",
        "s2_tag": "2. Public Funding &amp; AI Study Reality",
        "s2_h2": "17 Country Guides, Public Vouchers, and Smart Exam Prep",
        "s2_p1": "Instead of limiting comparisons to North America and Western Europe, our new directory covers 17 specific countries with verified street addresses, business telephone numbers, and official websites: Germany (AZAV Bildungsgutschein, QCG, KOMPASS), Austria (WAFF, AK vouchers), Switzerland (eduQua, CAS), the UK (Apprenticeship Levy, ELCAS), Ireland (Skillnet National Training Fund), the USA (WIOA, GI Bill, GSA), Canada (COJG, OSAP), Australia, New Zealand, India, Pakistan (NAVTTC 0 PKR CSM and PSEB PKR 70,000 reimbursement), Spain (100% FUNDAE credit), Portugal (DGERT and Cheque-Formação + Digital up to €750), Brazil, Angola, Mozambique, and Lithuania (UŽT and Kursuok €500 voucher).",
        "s2_p2": "When preparing for exam-only routes outside software engineering, Artificial Intelligence tools such as ChatGPT, Claude, or Gemini act as helpful drill partners for practicing scenario questions, though real exam traps still hinge on human judgement under Scrum rules. Pairing an interactive mock quiz with our 50-scenario Exam Traps tool closes that gap without extra course spend.",
        "s3_tag": "3. Shareable Side-by-Side Comparison",
        "s3_h2": "How to Send a 3-Provider Comparison Directly to HR or Your Manager",
        "s3_p1": "Selecting any two or three providers builds a side-by-side matrix inside a clean, cookie-free URL hash (#compare=...). Use the compact share icon in the comparison modal to forward the exact shortlist by email, WhatsApp, LinkedIn, or X to your team lead, works council, or caseworker.",
        "s3_p2": "Every listed review profile also applies strict reading discipline: scores show a clear check date (December 2026), surface platform integrity warnings transparently when reviews have been flagged, and never paste scraped third-party quotes or misleading star schemas into search results.",
        "cta_hub": "Open 177-Provider Comparison Directory ->",
        "cta_preset": "View Sample 3-Way Comparison ->",
        "cta_preset_hash": "#compare=scrum-org,scrum-alliance,qa-ltd",
        "country_links": [
            ("Germany Guide (AZAV)", "germany"),
            ("UK Guide (Levy)", "united-kingdom"),
            ("Ireland Guide (Skillnet)", "ireland"),
            ("USA Guide (WIOA/GSA)", "united-states"),
            ("Pakistan Guide (NAVTTC/PSEB)", "pakistan"),
            ("India Guide (13 Providers)", "india"),
        ],
    },
    "de": {
        "title": "177 Scrum-Zertifikat-Anbieter im Vergleich: Kostenlos bis staatlich gefördert | Carlos Lucas",
        "h1": "177 Scrum-Zertifikate weltweit vergleichen: So umgehst du die 2.500-Euro-Falle",
        "crumb": "Zertifikats-Verzeichnis",
        "eyebrow": "Sonderartikel · Weltweites Verzeichnis",
        "lead": "Zwei Kolleginnen im selben Fachbereich erwerben ein gleichwertiges Scrum-Zertifikat: Die eine zahlt über vier Jahre null oder 185 Euro, die andere über 2.000 Euro. Unser neues Vergleichsverzeichnis bündelt 177 echte Zertifizierungsstellen und Trainingshäuser in 17 Ländern mit Adresse, Telefonnummer, Website und Förderregeln.",
        "meta": "Von Carlos Lucas · 17. Dezember 2026 · 6 Min. Lesezeit",
        "hook_cards": [
            ("Versteckte Folgekosten", "Manche Einstiegszertifikate wirken günstig, verlangen aber alle 1 bis 2 Jahre Verlängerungsgebühren plus Pflichtpunkte (SEUs)."),
            ("Verschenkte Staatszuschüsse", "Ob Bildungsgutschein (AZAV), QCG, WAFF, Skillnet, FUNDAE, Cheque-Formação oder Kursuok: Oft trägt der Staat 25 % bis 100 %."),
            ("Irreführende Sterne", "Hohe Durchschnittsnoten verdecken teils entfernte Fake-Bewertungen, Mini-Stichproben mit 1 Eintrag oder gemischte Konzerndomains."),
        ],
        "s1_tag": "1. Aussteller vs. Trainingshaus",
        "s1_h2": "Wer vergibt das Zertifikat eigentlich – und wann reicht die reine Prüfung?",
        "s1_p1": "Viele Fachkräfte buchen intuitiv ein zweitägiges Präsenz- oder Live-Online-Seminar für 1.300 Euro, ohne zu wissen, dass Zertifizierungsstelle und Schulungsanbieter zwei Paar Schuhe sind. Globale Aussteller wie Scrum.org, EXIN, PMI, CertiProf oder SCRUMstudy legen die Prüfungsordnung fest; Trainingshäuser wie WBS TRAINING, Haufe Akademie oder Netmind bereiten auf die Prüfung vor.",
        "s1_p2": "Genau diese Trennung entscheidet über dein Budget. Bei Scrum.org kannst du das offizielle PSM-I- oder PSPO-I-Assessment ohne Pflichtkurs für 200 USD ablegen, und die Open Assessments zum Üben sind komplett kostenlos. Scrum Alliance (CSM / CSPO) und Scaled Agile (SAFe) koppeln das Zertifikat hingegen zwingend an kostenpflichtige Live-Trainings inklusive späterer Verlängerungskosten.",
        "chart": {
            "title": "Geschätzte 4-Jahres-Gesamtkosten pro Zertifizierungspfad (Orientierung in EUR)",
            "subtitle": "Direkte Startkosten (dunkel) plus laufende Verlängerungsgebühren bis Jahr 4 (hell)",
            "maxVal": 2200,
            "legend": "Orientierungswert (Stand: Dez. 2026): Förderprogramme übernehmen Kurse bei Anspruch zu 100 %; Kurs- und Wechselkurse variieren je Anbieter.",
            "tracks": [
                {"label": "Gratis-Einstieg (Scrum.org Open / CertiProf SFPC / SCRUMstudy SFC)", "initial": 45, "total": 45, "totalLabel": "0 – 45 EUR", "detail": "0 EUR Prüfung & Selbsttest; optional 50 USD Badge bei CertiProf", "tone": "green"},
                {"label": "Staatlicher Gutschein (AZAV DE / NAVTTC PK / Kursuok LT / Skillnet IE)", "initial": 0, "total": 185, "totalLabel": "0 – 185 EUR", "detail": "0 EUR Kurskosten bei Bewilligung; ggf. externer Prüfungs-Voucher", "tone": "navy"},
                {"label": "Direktprüfung + Selbststudium (Scrum.org PSM I / EXIN ASF)", "initial": 185, "total": 185, "totalLabel": "ca. 185 – 220 EUR", "detail": "Einmalige Prüfungsgebühr (200 – 240 USD), lebenslang gültig", "tone": "gold"},
                {"label": "Live-Pflichtkurs + Verlängerung (Scrum Alliance CSM / SAFe SSM)", "initial": 1150, "total": 1950, "totalLabel": "950 – 2.000+ EUR", "detail": "Kurspflicht am Start plus jährliche oder 2-jährige Gebühren", "tone": "red"},
            ],
        },
        "s1_caption": "Erst der Blick auf vier Jahre zeigt den wahren Unterschied zwischen Einmalprüfung, Abo-Modell und staatlich geförderten Maßnahmen.",
        "s2_tag": "2. Förderung vor Ort &amp; KI-Lernhilfe",
        "s2_h2": "17 Länder-Ratgeber mit echten Kontakten – und wie KI beim Üben hilft",
        "s2_p1": "Unser Verzeichnis bildet neben Deutschland (AZAV Bildungsgutschein, QCG, KOMPASS, Bildungsurlaub), Österreich (WAFF, AK, Bildungskonto) und der Schweiz (eduQua, CAS) bewusst 14 weitere Märkte ab: UK (Apprenticeship Levy), Irland (Skillnet / Skills Connect), USA (WIOA, GI Bill, GSA), Kanada (COJG), Australien, Neuseeland, Indien, Pakistan (NAVTTC gratis &amp; PSEB bis 70.000 PKR Erstattung), Spanien (100 % FUNDAE), Portugal (DGERT &amp; Cheque-Formação + Digital bis 750 EUR), Brasilien, Angola, Mosambik und Litauen (UŽT &amp; Kursuok 500 EUR).",
        "s2_p2": "Wer ohne teures Live-Seminar lernt, nutzt häufig Werkzeuge der Künstlichen Intelligenz wie ChatGPT, Claude oder Gemini als digitalen Sparringspartner für Szenariofragen. Für typische Fangfragen rund um Product Owner, Daily und Sprint-Grenzen hilft ergänzend unser kostenloses 50-Szenarien-Prüfungsfallen-Quiz direkt im Browser.",
        "s3_tag": "3. Teilbarer Side-by-Side-Vergleich",
        "s3_h2": "Drei Anbieter markieren und per Klick an Chef, HR oder Jobcenter senden",
        "s3_p1": "Sobald du im Verzeichnis zwei oder drei Häuser auswählst, entsteht eine direkte Vergleichstabelle inklusive Straße, Telefonnummer, Link zur Website, Kosten und Bewertungsprofil. Über das kompakte Teilen-Icon im Vergleichsfenster kopierst du genau diese Auswahl als Link oder schickst sie direkt per WhatsApp, E-Mail, X oder LinkedIn weiter.",
        "s3_p2": "Genauso offen ordnen wir Bewertungen ein: Plattformen wie Trustpilot oder Google verlinken wir mit Stand Dezember 2026 und klaren Warnhinweisen, sobald ein Anbieter wegen Richtlinienverstößen gesperrt ist oder eine Konzerndomain Pkw-Prüfungen und Seminare vermischt.",
        "cta_hub": "Alle 177 Anbieter im Vergleich öffnen ->",
        "cta_preset": "Beispiel-Vergleich (Scrum.org vs. Scrum Alliance vs. WBS) ->",
        "cta_preset_hash": "#compare=scrum-org,scrum-alliance,wbs-training",
        "country_links": [
            ("Deutschland (AZAV)", "deutschland"),
            ("Österreich (WAFF/AK)", "oesterreich"),
            ("Schweiz (eduQua/CAS)", "schweiz"),
            ("Spanien (FUNDAE)", "spanien"),
            ("Portugal (DGERT)", "portugal"),
            ("Litauen (Kursuok)", "litauen"),
        ],
    },
    "es": {
        "title": "Comparativa de 177 proveedores de certificación Scrum en el mundo | Carlos Lucas",
        "h1": "177 certificaciones y centros Scrum comparados: evita pagar 2.500 € de más",
        "crumb": "Directorio de certificaciones",
        "eyebrow": "Guía especial · Directorio global",
        "lead": "Dos profesionales del mismo equipo pueden obtener credenciales Scrum equivalentes pagando 0 €, 185 € o más de 2.000 € en cuatro años. Nuestro nuevo directorio compara 177 entidades en 17 países con dirección, teléfono, web oficial, ayudas públicas y reseñas.",
        "meta": "Por Carlos Lucas · 17 de diciembre de 2026 · 6 min de lectura",
        "hook_cards": [
            ("Cuotas de renovación", "Varios títulos exigen pagos anuales o cada dos años más créditos de formación continua tras el desembolso inicial."),
            ("Ayudas desaprovechadas", "FUNDAE en España, AZAV en Alemania, Skillnet en Irlanda o Kursuok en Lituania cubren entre el 25 % y el 100 % del curso."),
            ("Notas engañosas", "Algunas puntuaciones altas ocultan avisos por reseñas retiradas, muestras mínimas o dominios que mezclan servicios ajenos."),
        ],
        "s1_tag": "1. Emisor frente a academia",
        "s1_h2": "Quién emite el título y cuándo basta el examen directo",
        "s1_p1": "Quien busca certificar sus conocimientos suele contratar el primer curso de fin de semana sin distinguir entre el organismo emisor (Scrum.org, EXIN, PMI, Scrum Manager, CertiProf, SCRUMstudy) y el centro formador que imparte las clases.",
        "s1_p2": "Separar ambos papeles ahorra mucho dinero. Scrum.org permite examinarse directamente en línea por 200 USD sin curso obligatorio y ofrece pruebas Open Assessments gratuitas. En cambio, Scrum Alliance y SAFe obligan a pagar formación oficial en directo más renovaciones periódicas.",
        "chart": {
            "title": "Coste total estimado a 4 años según modalidad (orientación en EUR)",
            "subtitle": "Inversión inicial (barra sólida) y cuotas acumuladas de renovación hasta el año 4",
            "maxVal": 2200,
            "legend": "Referencia orientativa (dic. 2026): sujeta a tipos de cambio y a la cobertura real del crédito formativo.",
            "tracks": [
                {"label": "Acceso gratuito (Scrum.org Open / CertiProf SFPC / SCRUMstudy SFC)", "initial": 45, "total": 45, "totalLabel": "0 – 45 EUR", "detail": "0 EUR en exámenes abiertos; insignia opcional CertiProf desde 50 USD", "tone": "green"},
                {"label": "Formación subvencionada (FUNDAE ES / AZAV DE / Skillnet IE / Kursuok LT)", "initial": 0, "total": 185, "totalLabel": "0 – 185 EUR", "detail": "Matrícula bonificada o gratuita; tasa externa aparte si no está incluida", "tone": "navy"},
                {"label": "Solo examen directo + autoestudio (Scrum.org PSM I / EXIN ASF)", "initial": 185, "total": 185, "totalLabel": "~185 – 220 EUR", "detail": "Pago único (200 – 240 USD), validez vitalicia sin cuotas anuales", "tone": "gold"},
                {"label": "Curso obligatorio + renovación (Scrum Alliance CSM / SAFe SSM)", "initial": 1150, "total": 1950, "totalLabel": "950 – 2.000+ EUR", "detail": "Formación presencial u online en directo más renovaciones bienales/anuales", "tone": "red"},
            ],
        },
        "s1_caption": "Comparar a cuatro años vista revela el peso real de las renovaciones frente a los títulos sin caducidad.",
        "s2_tag": "2. 17 guías por país e IA",
        "s2_h2": "Subvenciones reales por país y apoyo de la Inteligencia Artificial al estudiar",
        "s2_p1": "Además de España (crédito empresarial FUNDAE hasta el 100 % en centros como Netmind, PUE o La Salle-URL), el catálogo incluye guías específicas para Portugal (DGERT y Cheque-Formação + Digital), Brasil, Alemania, Austria, Suiza, Reino Unido, Irlanda, EE. UU., Canadá, Australia, Nueva Zelanda, India, Pakistán (NAVTTC gratuito y reembolso PSEB), Angola, Mozambique y Lituania.",
        "s2_p2": "Si preparas el examen por tu cuenta, asistentes de IA como ChatGPT, Claude o Gemini ayudan a practicar casos prácticos fuera del desarrollo de software, combinados con nuestro simulador gratuito de 50 trampas de examen.",
        "s3_tag": "3. Comparativa compartible",
        "s3_h2": "Compara hasta 3 proveedores y comparte el enlace exacto con RR. HH.",
        "s3_p1": "Marca dos o tres entidades para abrir la matriz lado a lado con dirección, teléfono, enlace oficial, precios, subvenciones y valoración crítica, y reenvía la selección con un clic mediante el icono compacto de compartir.",
        "s3_p2": "Cada perfil indica la fecha de revisión (diciembre de 2026) y advierte de forma transparente cuando una plataforma de opiniones ha restringido la puntuación por infracciones.",
        "cta_hub": "Abrir comparador de 177 proveedores ->",
        "cta_preset": "Ver comparativa ejemplo (Scrum.org vs. Netmind vs. Scrum Manager) ->",
        "cta_preset_hash": "#compare=scrum-org,netmind,scrum-manager",
        "country_links": [
            ("Guía España (FUNDAE)", "espana"),
            ("Guía Portugal (DGERT)", "portugal"),
            ("Guía Brasil (12 centros)", "brasil"),
            ("Guía Alemania (AZAV)", "alemania"),
            ("Guía Irlanda (Skillnet)", "irlanda"),
            ("Guía Lituania (Kursuok)", "lituania"),
        ],
    },
    "pt": {
        "title": "Comparação de 177 fornecedores de certificação Scrum no mundo | Carlos Lucas",
        "h1": "177 certificações e centros Scrum comparados: evita pagar 2.500 € sem necessidade",
        "crumb": "Diretório de certificações",
        "eyebrow": "Guia especial · Diretório mundial",
        "lead": "Dois colegas da mesma área podem conquistar certificações Scrum equivalentes gastando 0 €, 185 € ou mais de 2.000 € ao longo de quatro anos. O nosso novo diretório compara 177 entidades em 17 países com morada, telefone, sítio oficial, apoios estatais e avaliações.",
        "meta": "Por Carlos Lucas · 17 de dezembro de 2026 · 6 min de leitura",
        "hook_cards": [
            ("Custos de renovação", "Muitos certificados aparentam um custo inicial acessível mas exigem taxas anuais ou bienais e unidades de educação contínua."),
            ("Apoios públicos por aproveitar", "Cheque-Formação + Digital (IEFP), FUNDAE, AZAV, Skillnet ou Kursuok financiam entre 25 % e 100 % da formação elegível."),
            ("Ciladas nas estrelas", "Classificações elevadas podem esconder avisos de remoção de avaliações falsas, amostras minúsculas ou domínios mistos."),
        ],
        "s1_tag": "1. Emissor vs. Centro de formação",
        "s1_h2": "Quem emite o certificado e quando basta fazer apenas o exame",
        "s1_p1": "Quem procura certificar competências escolhe muitas vezes uma formação comercial cara sem distinguir a entidade emissora (Scrum.org, EXIN, PMI, CertiProf, SCRUMstudy) da academia que leciona o curso preparatório.",
        "s1_p2": "Essa diferença altera por completo o orçamento. A Scrum.org permite fazer o exame PSM I ou PSPO I online por 200 USD sem curso obrigatório, além de disponibilizar Open Assessments gratuitos. Já a Scrum Alliance e a SAFe exigem curso presencial ou ao vivo obrigatório e renovações periódicas.",
        "chart": {
            "title": "Custo total estimado a 4 anos por via de certificação (orientação em EUR)",
            "subtitle": "Investimento inicial (barra sólida) e taxas cumulativas de renovação até ao ano 4",
            "maxVal": 2200,
            "legend": "Orientação comparativa (dez. 2026): sujeita a taxas de câmbio e à elegibilidade nos programas públicos.",
            "tracks": [
                {"label": "Entrada gratuita (Scrum.org Open / CertiProf SFPC / SCRUMstudy SFC)", "initial": 45, "total": 45, "totalLabel": "0 – 45 EUR", "detail": "0 EUR em exames abertos; emblema opcional CertiProf desde 50 USD", "tone": "green"},
                {"label": "Apoio público (Cheque-Formação + Digital PT / AZAV DE / Kursuok LT)", "initial": 0, "total": 185, "totalLabel": "0 – 185 EUR", "detail": "Propina cofinanciada até 100 %; exame internacional à parte se não incluído", "tone": "navy"},
                {"label": "Só exame direto + estudo autónomo (Scrum.org PSM I / EXIN ASF)", "initial": 185, "total": 185, "totalLabel": "~185 – 220 EUR", "detail": "Pagamento único (200 – 240 USD), validade vitalícia sem anuidades", "tone": "gold"},
                {"label": "Curso obrigatório + renovação (Scrum Alliance CSM / SAFe SSM)", "initial": 1150, "total": 1950, "totalLabel": "950 – 2.000+ EUR", "detail": "Formação obrigatória inicial acrescida de renovações periódicas", "tone": "red"},
            ],
        },
        "s1_caption": "Comparar o horizonte a quatro anos mostra o impacto real das anuidades face às certificações vitalícias.",
        "s2_tag": "2. 17 guias por país e estudo com IA",
        "s2_h2": "Incentivos estatais reais e preparação inteligente fora das TI",
        "s2_p1": "Além de Portugal (entidades DGERT e incentivo IEFP Cheque-Formação + Digital até 750 EUR em casas como Rumos, Galileu, Flag ou Citeforma), reunimos guias dedicados para o Brasil, Angola (Luanda), Moçambique (Maputo), Espanha (FUNDAE), Alemanha (AZAV), Áustria, Suíça, Reino Unido, Irlanda, EUA, Canadá, Austrália, Nova Zelândia, Índia, Paquistão e Lituânia.",
        "s2_p2": "Quem estuda de forma autónoma recorre hoje a ferramentas de Inteligência Artificial como o ChatGPT, o Claude ou o Gemini para treinar cenários práticos, combinando esse treino com o nosso simulador gratuito de 50 armadilhas de exame.",
        "s3_tag": "3. Comparação partilhável lado a lado",
        "s3_h2": "Compara até 3 entidades e partilha a seleção direta com a tua chefia",
        "s3_p1": "Seleciona duas ou três entidades no diretório para abrir a matriz lado a lado com morada, telefone, ligação oficial, preços e avaliações, e reencaminha o endereço exato pelo ícone compacto de partilha.",
        "s3_p2": "Todas as avaliações apresentam a data de verificação (dezembro de 2026) e sinalizam abertamente eventuais avisos de integridade ou amostras reduzidas.",
        "cta_hub": "Abrir diretório de 177 entidades ->",
        "cta_preset": "Ver comparação exemplo (Scrum.org vs. Rumos vs. K21) ->",
        "cta_preset_hash": "#compare=scrum-org,rumos,k21",
        "country_links": [
            ("Guia Portugal (DGERT/IEFP)", "portugal"),
            ("Guia Brasil (12 centros)", "brasil"),
            ("Guia Angola (Luanda)", "angola"),
            ("Guia Moçambique (Maputo)", "mocambique"),
            ("Guia Espanha (FUNDAE)", "espanha"),
            ("Guia Lituânia (Kursuok)", "lituania"),
        ],
    },
    "lt": {
        "title": "177 Scrum sertifikatų teikėjų palyginimas pasaulyje: nemokami keliai ir parama | Carlos Lucas",
        "h1": "177 Scrum sertifikatai ir mokymo centrai pasaulyje: kaip nepermokėti 2 500 €",
        "crumb": "Sertifikatų palyginimas",
        "eyebrow": "Specialus gidas · Pasaulinis katalogas",
        "lead": "Du kolegos tame pačiame padalinyje gali įgyti lygiaverčius Scrum sertifikatus per ketverius metus išleisdami 0 €, 185 € arba daugiau nei 2 000 €. Naujasis katalogas lygina 177 realius teikėjus 17 šalių su adresais, telefonais, kainomis ir valstybės parama.",
        "meta": "Autorius: Carlos Lucas · 2026 m. gruodžio 17 d. · 6 min. skaitymo",
        "hook_cards": [
            ("Paslėptas pratęsimas", "Kai kurie sertifikatai iš pradžių atrodo nebrangūs, tačiau vėliau kas 1–2 metus reikalauja mokamo pratęsimo ir kreditų."),
            ("Neišnaudoti čekiai", "Lietuvoje (Kursuok 500 € / UŽT), Vokietijoje (AZAV), Airijoje (Skillnet) ar Ispanijoje (FUNDAE) valstybė padengia iki 100 %."),
            ("Įvertinimų spąstai", "Aukštas reitingas kartais slepia platformų įspėjimus dėl pašalintų atsiliepimų arba per mažą atsiliepimų imtį."),
        ],
        "s1_tag": "1. Išdavėjas vs. mokymo centras",
        "s1_h2": "Kas iš tiesų suteikia sertifikatą ir kada pakanka vien tik egzamino?",
        "s1_p1": "Ieškantys sertifikato dažnai nusiperka brangius savaitgalio mokymus neskirdami sertifikato išdavėjo (Scrum.org, EXIN, PMI, CertiProf, SCRUMstudy) nuo mokymo centro, kuris tiesiog ruošia egzaminui.",
        "s1_p2": "Scrum.org leidžia laikyti PSM I ar PSPO I egzaminą tiesiogiai internetu už 200 USD be jokių privalomų kursų, o Open Assessments testai yra visiškai nemokami. Tuo tarpu Scrum Alliance ir SAFe į kainą įtraukia privalomus kursus ir vėlesnius pratęsimo mokesčius.",
        "chart": {
            "title": "Apytikslės 4 metų išlaidos pagal sertifikavimo kelią (EUR orientacija)",
            "subtitle": "Pradinis mokestis (tamsi dalis) ir sukaupti pratęsimo mokesčiai per 4 metus",
            "maxVal": 2200,
            "legend": "Orientacinis palyginimas (2026 m. gruodis): priklauso nuo valiutų kursų ir valstybinio finansavimo sąlygų.",
            "tracks": [
                {"label": "Nemokamas kelias (Scrum.org Open / CertiProf SFPC / SCRUMstudy SFC)", "initial": 45, "total": 45, "totalLabel": "0 – 45 EUR", "detail": "0 EUR už atvirus testus; neprivalomas CertiProf ženkliukas nuo 50 USD", "tone": "green"},
                {"label": "Valstybės finansavimas (Kursuok 500 € LT / AZAV DE / NAVTTC PK)", "initial": 0, "total": 185, "totalLabel": "0 – 185 EUR", "detail": "Mokymų kaina kompensuojama iki 100 %; išorinis egzaminas pagal programą", "tone": "navy"},
                {"label": "Tik tiesioginis egzaminas (Scrum.org PSM I / EXIN ASF)", "initial": 185, "total": 185, "totalLabel": "~185 – 220 EUR", "detail": "Vienkartinis mokestis (200 – 240 USD), neterminuotas galiojimas", "tone": "gold"},
                {"label": "Privalomi kursai + pratęsimas (Scrum Alliance CSM / SAFe SSM)", "initial": 1150, "total": 1950, "totalLabel": "950 – 2 000+ EUR", "detail": "Kursų kaina ir kasmetinis ar dvimetis pratęsimo mokestis", "tone": "red"},
            ],
        },
        "s1_caption": "Ketverių metų perspektyva iškart parodo tikrąją metinių pratęsimo mokesčių kainą.",
        "s2_tag": "2. 17 šalių gidai ir DI pagalba",
        "s2_h2": "Valstybinės priemonės nuo „Kursuok“ iki AZAV ir praktinis mokymasis su DI",
        "s2_p1": "Greta Lietuvos („Kursuok“ 500 € suaugusiųjų krepšelis ir UŽT parama „CodeAcademy.lt“ bei „Vilnius Coding School“ programose), katalogas apima dar 16 rinkų: Vokietiją, Austriją, Šveicariją, JK, Airiją, JAV, Kanadą, Australiją, Naująją Zelandiją, Indiją, Pakistaną, Ispaniją, Portugaliją, Braziliją, Angolą ir Mozambiką.",
        "s2_p2": "Ruošiantis savarankiškai, dirbtinio intelekto įrankiai (ChatGPT, Claude ar Gemini) padeda treniruotis situacinius klausimus, o tikriems egzamino spąstams puikiai tinka mūsų nemokamas 50 scenarijų simuliatorius.",
        "s3_tag": "3. Dalijimosi palyginimo lentelė",
        "s3_h2": "Palyginkite iki 3 teikėjų ir nusiųskite tikslią nuorodą vadovui",
        "s3_p1": "Pažymėję 2 arba 3 įstaigas kataloge, matysite jų adresus, telefonus, kainas, valstybės paramą ir atsiliepimus vienoje lentelėje, kurios tikslų adresą galite persiųsti per kompaktišką dalijimosi mygtuką.",
        "s3_p2": "Kiekviename profilyje pateikiama aiški patikros data (2026 m. gruodis) ir sąžiningi įspėjimai apie platformų apribojimus.",
        "cta_hub": "Atidaryti 177 teikėjų palyginimą ->",
        "cta_preset": "Pavyzdinis palyginimas (Scrum.org vs. CodeAcademy.lt vs. Scrum Alliance) ->",
        "cta_preset_hash": "#compare=scrum-org,codeacademy-lt,scrum-alliance",
        "country_links": [
            ("Lietuvos gidas (Kursuok/UŽT)", "lietuva"),
            ("Vokietijos gidas (AZAV)", "vokietija"),
            ("Airijos gidas (Skillnet)", "airija"),
            ("JK gidas (Levy)", "jungtine-karalyste"),
            ("JAV gidas (WIOA/GSA)", "jav"),
            ("Ispanijos gidas (FUNDAE)", "ispanija"),
        ],
    },
}


META_DESC = {
    "en": "Compare 177 Scrum certification bodies and academies across 17 countries: free tracks, state vouchers (AZAV, FUNDAE, Skillnet), renewal traps, and 4-year costs.",
    "de": "177 Scrum-Zertifizierungsstellen und Trainingshäuser in 17 Ländern im Vergleich: Gratis-Einstieg, Bildungsgutschein (AZAV), Folgekosten und Bewertungen.",
    "es": "Compara 177 entidades y academias de certificación Scrum en 17 países: vías gratuitas, ayudas FUNDAE, costes de renovación a 4 años y perfiles de reseñas.",
    "pt": "Compara 177 entidades e centros de certificação Scrum em 17 países: vias gratuitas, Cheque-Formação, custos de renovação a 4 anos e perfis de avaliações.",
    "lt": "177 Scrum sertifikatų teikėjų palyginimas 17 šalių: nemokami keliai, Kursuok 500 € parama, 4 metų pratęsimo kainos ir atsiliepimų profiliai.",
}

BOOK_CLOSING = {
    "en": {
        "h3": "Understand Scrum Beyond IT Before Paying for a Course",
        "p": "Before spending €1,400 on a weekend certificate, see how Scrum actually works in an ordinary Hamburg spare-parts team in <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767).",
        "pb": "Paperback on Amazon ($12.99)",
        "kd": "Kindle ($8.99) &middot; Free with KU",
        "sample": "Read Chapter 1 Free",
        "book_cta": "Explore The Number on the Wall",
        "sheet_cta": "Free One-Page Cheat Sheet",
    },
    "de": {
        "h3": "Scrum außerhalb der IT verstehen, bevor du 1.400 Euro für ein Seminar zahlst",
        "p": "In <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767) erlebt ein Hamburger Ersatzteil-Team im Alltag, wie Scrum wirklich wirkt, statt nur Prüfungsbegriffe auswendig zu lernen.",
        "pb": "Taschenbuch auf Amazon (EN)",
        "kd": "Kindle &amp; Kindle Unlimited",
        "sample": "Kapitel 1 gratis lesen (EN)",
        "book_cta": "Mehr über The Number on the Wall",
        "sheet_cta": "Kostenloses 1-Seiten Cheat Sheet",
    },
    "es": {
        "h3": "Entiende Scrum fuera de TI antes de pagar un curso caro",
        "p": "En <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767), un equipo real de recambios en Hamburgo descubre qué cambia al sustituir informes verdes por hechos en la pared.",
        "pb": "Tapa blanda en Amazon (EN)",
        "kd": "Kindle y Kindle Unlimited",
        "sample": "Leer Capítulo 1 gratis (EN)",
        "book_cta": "Explorar The Number on the Wall",
        "sheet_cta": "Hoja resumen gratis",
    },
    "pt": {
        "h3": "Compreende o Scrum fora das TI antes de pagares um curso caro",
        "p": "Em <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767), uma equipa real de peças em Hamburgo descobre o que muda quando os relatórios verdes dão lugar a números reais na parede.",
        "pb": "Capa mole na Amazon (EN)",
        "kd": "Kindle e Kindle Unlimited",
        "sample": "Ler Capítulo 1 grátis (EN)",
        "book_cta": "Explorar The Number on the Wall",
        "sheet_cta": "Folha resumo grátis",
    },
    "lt": {
        "h3": "Supraskite Scrum už IT ribų prieš mokėdami už brangius kursus",
        "p": "Knygoje <em>The Number on the Wall: A Business Novel About Scrum Beyond IT</em> (ISBN 9798146680767) Hamburgo atsarginių dalių komanda atranda, kas pasikeičia, kai gražias skaidres pakeičia tikri skaičiai ant sienos.",
        "pb": "Popierinė knyga Amazon (EN)",
        "kd": "Kindle ir Kindle Unlimited",
        "sample": "Skaityti 1 skyrių nemokamai (EN)",
        "book_cta": "Apie knygą The Number on the Wall",
        "sheet_cta": "Nemokama 1 psl. atmintinė",
    },
}


def build_article(lang: str) -> Path:
    a = ARTICLES[lang]
    nl = NAV_LABELS[lang]
    bc = BOOK_CLOSING[lang]
    meta_desc = META_DESC[lang]
    hub_path = HUB_PATHS[lang]
    rel = ARTICLE_SLUGS[lang]
    canonical = DOMAIN + rel
    alt_urls = {lc: DOMAIN + ARTICLE_SLUGS[lc] for lc in LANGS}
    hreflangs = "\n".join(
        f'  <link rel="alternate" hreflang="{lc}" href="{alt_urls[lc]}">' for lc in LANGS
    ) + f'\n  <link rel="alternate" hreflang="x-default" href="{alt_urls["en"]}">'

    lang_btns = []
    for lc in LANGS:
        up = lc.upper()
        if lc == lang:
            lang_btns.append(f'<span class="lang-current" aria-current="page">{up}</span>')
        else:
            lang_btns.append(f'<a href="{ARTICLE_SLUGS[lc]}" lang="{lc}">{up}</a>')

    footer_langs = []
    for lc in LANGS:
        up = lc.upper()
        if lc == lang:
            footer_langs.append(f'<span class="edition-current" aria-current="page">{up}</span>')
        else:
            footer_langs.append(f'<a href="{ARTICLE_SLUGS[lc]}" lang="{lc}">{up}</a>')

    hook_html = "\n          ".join(
        f'<div class="ms-hook-card"><span class="ms-hook-role">{escape(role)}</span><p>{escape(body)}</p></div>'
        for role, body in a["hook_cards"]
    )
    country_chips = "\n          ".join(
        f'<a href="{hub_path}{slug}/" class="hub-chip">{escape(label)}</a>'
        for label, slug in a["country_links"]
    )

    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": a["h1"],
            "description": meta_desc,
            "datePublished": PUBLISH_DATE,
            "dateModified": PUBLISH_DATE,
            "inLanguage": nl["jsonld_lang"],
            "author": {"@type": "Person", "@id": f"{DOMAIN}/#author", "name": "Carlos Lucas", "url": DOMAIN + nl["home_href"]},
            "publisher": {"@type": "Person", "name": "Carlos Lucas", "url": DOMAIN + nl["home_href"]},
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
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": nl["nav_book"], "item": DOMAIN + nl["home_href"]},
                {"@type": "ListItem", "position": 2, "name": nl["nav_news"], "item": DOMAIN + nl["news_href"]},
                {"@type": "ListItem", "position": 3, "name": a["crumb"], "item": canonical},
            ],
        },
    ]

    html = f"""<!DOCTYPE html>
<html lang="{nl['html_lang']}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{a['title']}</title>
  <meta name="description" content="{escape(meta_desc)}">
  <meta name="author" content="Carlos Lucas">
  <meta name="date" content="{PUBLISH_DATE}">
  <link rel="canonical" href="{canonical}">
{hreflangs}

  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Carlos Lucas">
  <meta property="og:locale" content="{nl['og_locale']}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:title" content="{escape(a['h1'])}">
  <meta property="og:description" content="{escape(meta_desc)}">
  <meta property="og:image" content="{DOMAIN}/assets/og-the-number-on-the-wall.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{escape(a['h1'])}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{escape(a['h1'])}">
  <meta name="twitter:description" content="{escape(meta_desc)}">
  <meta name="twitter:image" content="{DOMAIN}/assets/og-the-number-on-the-wall.jpg">

  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/style.min.css?v=20261225b">
  <link rel="stylesheet" href="/assets/methods-series.min.css?v=20261225b">
  <link rel="stylesheet" href="/assets/article-ux.min.css?v=20261225b">

  <script type="application/ld+json">
{json.dumps(jsonld, ensure_ascii=False, indent=2)}
  </script>
</head>
<body class="page-article ms-article">
  <a href="#main-content" class="skip-link">{escape(nl['skip'])}</a>

  <header class="site-header">
    <div class="container">
      <a href="{nl['home_href']}" class="brand">Carlos Lucas</a>
      <div class="header-right">
        <nav class="site-nav" aria-label="{escape(nl['nav_label'])}">
          <a href="{nl['home_href']}">{escape(nl['nav_book'])}</a>
          <a href="{nl['tools_href']}">{escape(nl['nav_tools'])}</a>
          <a href="{nl['news_href']}" aria-current="page">{escape(nl['nav_news'])}</a>
          <a href="{hub_path}">{escape(nl['nav_certs_short'])}</a>
          <a href="{nl['cta_href']}" class="nav-cta">{escape(nl['nav_cta'])}</a>
        </nav>
        <div class="header-lang" role="navigation" aria-label="{escape(nl['lang_label'])}">
          {' '.join(lang_btns)}
        </div>
      </div>
    </div>
  </header>

  <main id="main-content">
    <div class="container">
      <article class="doc-sheet article-sheet">
        <nav class="breadcrumb-trail" aria-label="Breadcrumb">
          <a href="{nl['home_href']}">{escape(nl['nav_book'])}</a> / <a href="{nl['news_href']}">{escape(nl['nav_news'])}</a> / <span>{escape(a['crumb'])}</span>
        </nav>

        <header class="article-header">
          <span class="eyebrow">{escape(a['eyebrow'])}</span>
          <h1>{escape(a['h1'])}</h1>
          <p class="article-lead">{escape(a['lead'])}</p>
          <span class="article-meta">{escape(a['meta'])}</span>
        </header>

        <div class="ms-hook-grid">
          {hook_html}
        </div>

        <section class="ms-section" aria-labelledby="s1-h2">
          <span class="ms-section-tag">{a['s1_tag']}</span>
          <h2 id="s1-h2">{escape(a['s1_h2'])}</h2>
          <p class="ms-lead-copy">{escape(a['s1_p1'])}</p>
          <p class="ms-lead-copy">{escape(a['s1_p2'])}</p>

          <div class="ms-chart-panel">
            <canvas id="cd-cost-canvas" aria-label="{escape(a['chart']['title'])}"></canvas>
          </div>
          <p class="ms-caption">{escape(a['s1_caption'])}</p>
        </section>

        <section class="ms-section" aria-labelledby="s2-h2">
          <span class="ms-section-tag">{a['s2_tag']}</span>
          <h2 id="s2-h2">{escape(a['s2_h2'])}</h2>
          <p class="ms-lead-copy">{a['s2_p1']}</p>
          <p class="ms-lead-copy">{escape(a['s2_p2'])}</p>
        </section>

        <section class="ms-section" aria-labelledby="s3-h2">
          <span class="ms-section-tag">{a['s3_tag']}</span>
          <h2 id="s3-h2">{escape(a['s3_h2'])}</h2>
          <p class="ms-lead-copy">{escape(a['s3_p1'])}</p>
          <p class="ms-lead-copy">{escape(a['s3_p2'])}</p>

          <div class="cta-row">
            <a href="{hub_path}" class="cta-btn-primary">{escape(a['cta_hub'])}</a>
            <a href="{hub_path}{a['cta_preset_hash']}" class="cta-btn-secondary">{escape(a['cta_preset'])}</a>
          </div>
        </section>

        <div class="hub-chip-row">
          {country_chips}
        </div>

        <div class="book-closing">
          <div class="index-card">
            <div class="index-card-pin" aria-hidden="true"></div>
            <div class="index-card-inner">
              <h3>{escape(bc['h3'])}</h3>
              <p>{bc['p']}</p>
              <div class="closing-buy-row">
                <a href="/go/paperback?src=article&amp;lang={lang}" class="closing-buy-btn" target="_blank" rel="nofollow noopener noreferrer">{bc['pb']}</a>
                <a href="/go/kindle?src=article&amp;lang={lang}" class="closing-buy-btn is-accent" target="_blank" rel="nofollow noopener noreferrer">{bc['kd']}</a>
                <a href="/sample/" class="closing-buy-btn is-ghost">{bc['sample']}</a>
              </div>
              <div class="cta-row">
                <a href="{nl['home_href']}" class="cta-btn-primary">{escape(bc['book_cta'])}</a>
                <a href="{nl['cta_href']}" class="cta-btn-secondary">{escape(bc['sheet_cta'])}</a>
              </div>
            </div>
          </div>
        </div>

        <nav class="article-footer-nav" aria-label="Article navigation">
          <a href="{nl['news_href']}">&larr; {escape(nl['nav_news'])}</a>
          <a href="{hub_path}">{escape(nl['nav_certs'])} &rarr;</a>
        </nav>
      </article>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-row">
        <span>&copy; 2026 Carlos Lucas</span>
        <div class="footer-links">
          <a href="{nl['home_href']}">{escape(nl['nav_book'])}</a>
          <a href="{nl['tools_href']}">{escape(nl['nav_tools'])}</a>
          <a href="{nl['news_href']}">{escape(nl['nav_news'])}</a>
          <a href="{hub_path}">{escape(nl['nav_certs'])}</a>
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
          {' '.join(footer_langs)}
        </div>
        <span>{escape(nl['footer_ed_note'])}</span>
      </div>
    </div>
  </footer>

  <script type="application/json" id="cd-article-chart-data">{json.dumps(a['chart'], ensure_ascii=False)}</script>
  <script src="/assets/canvas-core.js?v=20261217b" defer></script>
  <script src="/assets/cert-article-chart.js?v=20261217b" defer></script>
  <script src="/assets/article-share.js?v=20261225b" defer></script>
  <script src="/assets/article-ux.js?v=20261225b" defer></script>
</body>
</html>"""

    assert "\u2014" not in html, f"Em-dash in launch article {lang}"
    out = ROOT / rel.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    return out


def main() -> int:
    for lang in LANGS:
        p = build_article(lang)
        print(f"Wrote {p}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
