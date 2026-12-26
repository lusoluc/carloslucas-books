/* ==========================================================================
   Shared Tools Companion Module for carloslucas.de/scrum-tools/
   Zero cookies, zero trackers, 5 languages (EN-GB, DE, ES-ES, PT-PT, LT).
   Provides:
   - Top & bottom editorial team-share bars (Web Share API, WhatsApp, LinkedIn, X, Email, Copy)
   - Contextual Newcomer Scrum Tip + 5-language Companion Guide + Plain-English Glossary + Next Tool
   - Dynamic 5-language localization of aside.index-card .closing-buy-row (with src=<slug>&lang=<lang>)
   - Dynamic document.title & footer link localization
   - Post-action human share upgrade on utility backlink boxes
   - Safe clipboard helper with execCommand fallback & aria-live toast
   ========================================================================== */
(function () {
  'use strict';

  var SUPPORTED = ['en', 'de', 'es', 'pt', 'lt'];
  var ORIGIN = 'https://carloslucas.de';

  var LOCALES = {
    en: {
      bookHref: '/',
      newsHref: '/scrum-news/',
      certsHref: '/scrum-certifications/',
      glossaryHref: '/scrum-plain-english/',
      sheetHref: '/#scrum-cheatsheet',
      fBook: 'The Book',
      fTools: 'Tools',
      fNews: 'News',
      fCerts: 'Scrum Certifications',
      fGlossary: 'Scrum in Plain English',
      fImprint: 'Imprint',
      fLicenses: 'Trademarks & Licenses',
      fPrivacy: 'Privacy',
      shareToggle: 'Share tool',
      shareAria: 'Share this tool with your team',
      shareEyebrow: 'Share with your team',
      shareTitle: 'Helpful for Monday morning? Send this free zero-cookie tool to a colleague or team chat:',
      shareHubTitle: 'Share all 11 free, zero-cookie Scrum & office tools with your team:',
      learnEyebrow: 'New to Scrum? Context & Next Step',
      readGuide: 'Read Companion Guide',
      plainEnglish: 'Scrum in Plain English',
      certsHub: 'Compare 177 Cert Providers',
      nextToolPrefix: 'Next tool: ',
      nativeShare: 'Share...',
      email: 'Email',
      copyLink: 'Copy Link',
      copied: 'Copied',
      toastCopied: 'Link copied to clipboard.',
      postShareLabel: 'Share this free tool:',
      htmlEmbedSummary: 'HTML link for a blog, handout, or team wiki',
      buyPb: 'Paperback on Amazon ($12.99)',
      buyKd: 'Kindle ($8.99) \u00b7 Free with KU',
      buySample: 'Read Chapter 1 Free',
      buySheet: 'Free 1-Page Cheat Sheet'
    },
    de: {
      bookHref: '/de/',
      newsHref: '/de/scrum-news/',
      certsHref: '/de/scrum-zertifikate/',
      glossaryHref: '/de/scrum-klartext/',
      sheetHref: '/de/#scrum-cheatsheet',
      fBook: 'Das Buch',
      fTools: 'Tools',
      fNews: 'News',
      fCerts: 'Scrum-Zertifikate',
      fGlossary: 'Scrum im Klartext',
      fImprint: 'Impressum',
      fLicenses: 'Marken & Lizenzen',
      fPrivacy: 'Datenschutz',
      shareToggle: 'Tool teilen',
      shareAria: 'Dieses Tool mit dem Team teilen',
      shareEyebrow: 'Mit dem Team teilen',
      shareTitle: 'Hilfreich f\u00fcr Montagmorgen? Sende dieses kostenlose Tool ohne Cookies an Kolleginnen oder ins Team:',
      shareHubTitle: 'Teile alle 11 kostenlosen, cookie-freien Scrum- & Praxis-Tools mit deinem Team:',
      learnEyebrow: 'Neu bei Scrum? Einordnung & n\u00e4chster Schritt',
      readGuide: 'Praxis-Leitfaden lesen',
      plainEnglish: 'Scrum im Klartext',
      certsHub: '177 Zertifikats-Anbieter vergleichen',
      nextToolPrefix: 'N\u00e4chstes Tool: ',
      nativeShare: 'Teilen...',
      email: 'E-Mail',
      copyLink: 'Link kopieren',
      copied: 'Kopiert',
      toastCopied: 'Link in die Zwischenablage kopiert.',
      postShareLabel: 'Kostenloses Tool teilen:',
      htmlEmbedSummary: 'HTML-Link f\u00fcr Blog, Handout oder Team-Wiki',
      buyPb: 'Taschenbuch auf Amazon (EN)',
      buyKd: 'Kindle & Kindle Unlimited (EN)',
      buySample: 'Kapitel 1 gratis lesen (EN)',
      buySheet: 'Kostenloses 1-Seiten-Cheat-Sheet'
    },
    es: {
      bookHref: '/es/',
      newsHref: '/es/scrum-news/',
      certsHref: '/es/certificaciones-scrum/',
      glossaryHref: '/es/scrum-claro/',
      sheetHref: '/es/#scrum-cheatsheet',
      fBook: 'El libro',
      fTools: 'Herramientas',
      fNews: 'Noticias',
      fCerts: 'Certificaciones Scrum',
      fGlossary: 'Scrum en claro',
      fImprint: 'Aviso legal',
      fLicenses: 'Marcas y licencias',
      fPrivacy: 'Privacidad',
      shareToggle: 'Compartir',
      shareAria: 'Compartir esta herramienta con tu equipo',
      shareEyebrow: 'Comparte con tu equipo',
      shareTitle: '\u00bf\u00datil para el lunes? Env\u00eda esta herramienta gratuita y sin cookies a un compa\u00f1ero o al chat del equipo:',
      shareHubTitle: 'Comparte estas 11 herramientas gratuitas y sin cookies con tu equipo:',
      learnEyebrow: '\u00bfNuevo en Scrum? Contexto y siguiente paso',
      readGuide: 'Leer gu\u00eda pr\u00e1ctica',
      plainEnglish: 'Scrum en claro',
      certsHub: 'Comparar 177 proveedores',
      nextToolPrefix: 'Siguiente herramienta: ',
      nativeShare: 'Compartir...',
      email: 'Correo',
      copyLink: 'Copiar enlace',
      copied: 'Copiado',
      toastCopied: 'Enlace copiado al portapapeles.',
      postShareLabel: 'Compartir herramienta:',
      htmlEmbedSummary: 'Enlace HTML para blog, gu\u00eda o wiki de equipo',
      buyPb: 'Tapa blanda en Amazon (EN)',
      buyKd: 'Kindle y Kindle Unlimited (EN)',
      buySample: 'Leer Cap\u00edtulo 1 gratis (EN)',
      buySheet: 'Hoja resumen gratuita'
    },
    pt: {
      bookHref: '/pt/',
      newsHref: '/pt/scrum-news/',
      certsHref: '/pt/certificacoes-scrum/',
      glossaryHref: '/pt/scrum-claro/',
      sheetHref: '/pt/#scrum-cheatsheet',
      fBook: 'O livro',
      fTools: 'Ferramentas',
      fNews: 'Not\u00edcias',
      fCerts: 'Certifica\u00e7\u00f5es Scrum',
      fGlossary: 'Scrum em claro',
      fImprint: 'Aviso legal',
      fLicenses: 'Marcas e licen\u00e7as',
      fPrivacy: 'Privacidade',
      shareToggle: 'Partilhar',
      shareAria: 'Partilhar esta ferramenta com a tua equipa',
      shareEyebrow: 'Partilha com a tua equipa',
      shareTitle: '\u00datil para segunda-feira? Envia esta ferramenta gratuita e sem cookies a um colega ou ao chat da equipa:',
      shareHubTitle: 'Partilha estas 11 ferramentas gratuitas e sem cookies com a tua equipa:',
      learnEyebrow: 'Novo em Scrum? Contexto e passo seguinte',
      readGuide: 'Ler guia pr\u00e1tico',
      plainEnglish: 'Scrum em claro',
      certsHub: 'Comparar 177 entidades',
      nextToolPrefix: 'Ferramenta seguinte: ',
      nativeShare: 'Partilhar...',
      email: 'E-mail',
      copyLink: 'Copiar liga\u00e7\u00e3o',
      copied: 'Copiado',
      toastCopied: 'Liga\u00e7\u00e3o copiada.',
      postShareLabel: 'Partilhar ferramenta:',
      htmlEmbedSummary: 'Liga\u00e7\u00e3o HTML para blogue, manual ou wiki da equipa',
      buyPb: 'Capa mole na Amazon (EN)',
      buyKd: 'Kindle e Kindle Unlimited (EN)',
      buySample: 'Ler Cap\u00edtulo 1 gr\u00e1tis (EN)',
      buySheet: 'Folha resumo gratuita'
    },
    lt: {
      bookHref: '/lt/',
      newsHref: '/lt/scrum-news/',
      certsHref: '/lt/scrum-sertifikatai/',
      glossaryHref: '/lt/scrum-paprastai/',
      sheetHref: '/lt/#scrum-cheatsheet',
      fBook: 'Knyga',
      fTools: '\u012erankiai',
      fNews: 'Naujienos',
      fCerts: 'Scrum sertifikatai',
      fGlossary: 'Scrum paprastai',
      fImprint: 'Rekvizitai',
      fLicenses: 'Preki\u0173 \u017eenklai ir licencijos',
      fPrivacy: 'Privatumas',
      shareToggle: 'Dalintis',
      shareAria: 'Dalintis \u0161iuo \u012frankiu su komanda',
      shareEyebrow: 'Pasidalink su komanda',
      shareTitle: 'Pravert\u0117 pirmadienio rytui? Nusi\u0173sk \u0161\u012f nemokam\u0105 \u012frank\u012f be slapuk\u0173 kolegai arba \u012f komandos pokalb\u012f:',
      shareHubTitle: 'Pasidalink visais 11 nemokam\u0173 Scrum ir biuro \u012franki\u0173 be slapuk\u0173 su savo komanda:',
      learnEyebrow: 'Naujokas Scrum srityje? Kontekstas ir kitas \u017eingsnis',
      readGuide: 'Skaityti praktin\u012f gid\u0105',
      plainEnglish: 'Scrum paprastai',
      certsHub: 'Palyginti 177 teik\u0117jus',
      nextToolPrefix: 'Kitas \u012frankis: ',
      nativeShare: 'Dalintis...',
      email: 'El. pa\u0161tas',
      copyLink: 'Kopijuoti nuorod\u0105',
      copied: 'Nukopijuota',
      toastCopied: 'Nuoroda nukopijuota.',
      postShareLabel: 'Dalintis \u0161iuo \u012frankiu:',
      htmlEmbedSummary: 'HTML nuoroda tinklara\u0161\u010diui, atmintinei ar komandos \u017einynui',
      buyPb: 'Popierin\u0117 knyga Amazon (EN)',
      buyKd: 'Kindle ir Kindle Unlimited (EN)',
      buySample: 'Skaityti 1 skyri\u0173 nemokamai (EN)',
      buySheet: 'Nemokama 1 psl. atmintin\u0117'
    }
  };

  var TOOLS = {
    'tools-hub': {
      slug: 'tools-hub',
      path: '/scrum-tools/',
      isHub: true,
      title: {
        en: 'Eleven Free Scrum & Privacy Tools for Monday Morning | Carlos Lucas',
        de: 'Elf kostenlose Scrum- & Praxis-Tools f\u00fcr Montagmorgen | Carlos Lucas',
        es: 'Once herramientas Scrum gratuitas para el lunes | Carlos Lucas',
        pt: 'Onze ferramentas Scrum gratuitas para segunda-feira | Carlos Lucas',
        lt: 'Vienuolika nemokam\u0173 Scrum ir biuro \u012franki\u0173 | Carlos Lucas'
      },
      shareText: {
        en: '11 free, zero-cookie Scrum & office tools (Exam Traps Quiz, 15-Min Daily Timer, Kanban Board, Retro Cards, Flow Builder, QR, Audio, SVG, Video) that run 100% locally:',
        de: '11 kostenlose, cookie-freie Scrum- & Praxis-Tools (Pr\u00fcfungsfallen-Quiz, 15-Min-Daily-Timer, Kanban-Board, Retro-Karten, Flow-Builder u.v.m.), 100 % lokal im Browser:',
        es: '11 herramientas gratuitas y sin cookies para equipos Scrum y oficina (Test de examen, Temporizador Daily, Kanban, Retrospectiva, Flujos, QR, Audio, SVG, V\u00eddeo):',
        pt: '11 ferramentas gratuitas e sem cookies para equipas Scrum e escrit\u00f3rio (Teste de exame, Temporizador Daily, Kanban, Retrospetiva, Fluxos, QR, \u00c1udio, SVG, V\u00eddeo):',
        lt: '11 nemokam\u0173 Scrum ir biuro \u012franki\u0173 be slapuk\u0173 (Egzamino testas, 15 min. Daily laikmatis, Kanban, Retro kortel\u0117s, srautai, QR, garsas, SVG, vaizdas):'
      }
    },
    'exam-traps': {
      slug: 'exam-traps',
      path: '/scrum-tools/exam-traps/',
      next: 'daily-timer',
      showCerts: true,
      title: {
        en: 'Scrum Exam Traps Quiz (50 Scenarios) | Carlos Lucas',
        de: 'Scrum-Pr\u00fcfungsfallen-Quiz (50 Szenarien) | Carlos Lucas',
        es: 'Test de trampas de examen Scrum (50 escenarios) | Carlos Lucas',
        pt: 'Teste de armadilhas de exame Scrum (50 cen\u00e1rios) | Carlos Lucas',
        lt: 'Scrum egzamino sp\u0105st\u0173 testas (50 scenarij\u0173) | Carlos Lucas'
      },
      shortName: {
        en: 'Exam Traps Quiz',
        de: 'Pr\u00fcfungsfallen-Quiz',
        es: 'Test de trampas Scrum',
        pt: 'Teste de armadilhas Scrum',
        lt: 'Egzamino sp\u0105st\u0173 testas'
      },
      shareText: {
        en: 'Try this free 50-question Scrum Exam Traps Quiz (PSM I & CSPO scenarios without IT jargon):',
        de: 'Teste dich im kostenlosen Scrum-Pr\u00fcfungsfallen-Quiz (50 Praxis-Szenarien f\u00fcr PSM I & CSPO ohne IT-Jargon):',
        es: 'Prueba este test gratuito de 50 trampas de examen Scrum (escenarios PSM I y CSPO sin jerga t\u00e9cnica):',
        pt: 'Experimenta este teste gratuito de 50 armadilhas de exame Scrum (cen\u00e1rios PSM I e CSPO sem jarg\u00e3o de TI):',
        lt: 'I\u0161bandyk \u0161\u012f nemokam\u0105 50 klausim\u0173 Scrum egzamino sp\u0105st\u0173 test\u0105 be IT \u017eargono:'
      },
      tip: {
        en: 'PSM I (Scrum.org) and CSPO (Scrum Alliance) exams love testing polite office habits against the Scrum Guide. Before paying for a course or exam, decode the terms in plain English and review the classic traps.',
        de: 'Pr\u00fcfungen wie PSM I und CSPO testen gezielt höfliche B\u00fcro-Gewohnheiten gegen den Scrum Guide. Bevor du Geld f\u00fcr einen Kurs ausgibst, pr\u00fcfe die Begriffe im Klartext und die typischen Denkfehler.',
        es: 'Los ex\u00e1menes PSM I y CSPO ponen a prueba los h\u00e1bitos de oficina frente a la Gu\u00eda Scrum. Antes de pagar un curso, aclara los t\u00e9rminos sin tecnicismos y repasa las trampas cl\u00e1sicas.',
        pt: 'Os exames PSM I e CSPO testam os h\u00e1bitos de escrit\u00f3rio face ao Guia Scrum. Antes de pagar uma forma\u00e7\u00e3o, esclarece os termos em linguagem simples e rev\u00ea as armadilhas cl\u00e1ssicas.',
        lt: 'PSM I ir CSPO egzaminai da\u017enai tikrina mandagius biuro \u012fpro\u010dius prie\u0161 Scrum vadovo taisykles. Prie\u0161 mok\u0117damas u\u017e kursus, per\u017ei\u016br\u0117k terminus paprasta kalba ir pagrindinius sp\u0105stus.'
      },
      guide: {
        en: '/scrum-news/scrum-exam-traps-for-non-it-teams/',
        de: '/de/scrum-news/scrum-pruefungsfallen-fuer-nicht-it-teams/',
        es: '/es/scrum-news/trampas-examen-scrum-equipos-no-ti/',
        pt: '/pt/scrum-news/armadilhas-exame-scrum-equipas-fora-ti/',
        lt: '/lt/scrum-news/scrum-egzamino-spastai-ne-it-komandoms/'
      }
    },
    'daily-timer': {
      slug: 'daily-timer',
      path: '/scrum-tools/daily-timer/',
      next: 'kanban-board',
      title: {
        en: '15-Minute Daily Timer "At the Wall" | Carlos Lucas',
        de: '15-Minuten Daily-Timer "At the Wall" | Carlos Lucas',
        es: 'Temporizador Daily de 15 minutos | Carlos Lucas',
        pt: 'Temporizador Daily de 15 minutos | Carlos Lucas',
        lt: '15 minu\u010di\u0173 Daily laikmatis | Carlos Lucas'
      },
      shortName: {
        en: '15-Min Daily Timer',
        de: '15-Minuten Daily-Timer',
        es: 'Temporizador Daily 15 min',
        pt: 'Temporizador Daily 15 min',
        lt: '15 min. Daily laikmatis'
      },
      shareText: {
        en: 'Keep morning stand-ups under 15 minutes with this free Daily Timer (Green/Red pacing buffer + After-Daily parking lot):',
        de: 'H\u00e4lt euer Daily fair bei 15 Minuten: kostenloser Daily-Timer mit Gr\u00fcn/Rot-Puffer und After-Daily-Parkplatz:',
        es: 'Mant\u00e9n la Daily en 15 minutos con este temporizador gratuito (margen verde/rojo y aparcamiento After-Daily):',
        pt: 'Mant\u00e9m a Daily nos 15 minutos com este temporizador gratuito (margem verde/vermelha e lista After-Daily):',
        lt: 'I\u0161laikykite rytin\u012f Daily per 15 minu\u010di\u0173 su \u0161iuo nemokamu laikma\u010diu (tempo rezervas ir tem\u0173 s\u0105ra\u0161as po Daily):'
      },
      tip: {
        en: 'A Daily Scrum is a 15-minute peer planning huddle, not a status report to a manager. Focus on what is stuck today and move deep discussions to the After-Daily parking lot.',
        de: 'Das Daily Scrum ist eine 15-min\u00fctige Tagesplanung auf Augenh\u00f6he, kein Statusbericht an die Leitung. Fokussiert euch auf Engp\u00e4sse und parkt Detailfragen f\u00fcr das After-Daily.',
        es: 'La Daily Scrum es una coordinaci\u00f3n de 15 minutos entre compa\u00f1eros, no un informe de estado para el jefe. Enfocaos en lo bloqueado hoy y aparcad debates largos para despu\u00e9s.',
        pt: 'A Daily Scrum \u00e9 uma coordena\u00e7\u00e3o de 15 minutos entre colegas, n\u00e3o um relat\u00f3rio de estado para a chefia. Foquem-se no que est\u00e1 preso hoje e estacionem detalhes para o After-Daily.',
        lt: 'Daily Scrum yra 15 minu\u010di\u0173 koleg\u0173 dienos planavimas, o ne statuso ataskaita vadovui. Sutelkite d\u0117mes\u012f \u012f \u012fstrigusius darbus, o ilgas diskusijas perkelkite po Daily.'
      },
      guide: {
        en: '/scrum-news/15-minute-daily-without-status-theater/',
        de: '/de/scrum-news/15-minuten-daily-ohne-statusbericht/',
        es: '/es/scrum-news/daily-15-minutos-sin-informe-estado/',
        pt: '/pt/scrum-news/daily-15-minutos-sem-relatorio-estado/',
        lt: '/lt/scrum-news/15-minuciu-daily-be-ataskaitu-teatro/'
      }
    },
    'kanban-board': {
      slug: 'kanban-board',
      path: '/scrum-tools/kanban-board/',
      next: 'retro-cards',
      title: {
        en: 'Monday-Morning Kanban Board (WIP Limits) | Carlos Lucas',
        de: 'Montagmorgen-Kanban-Board (WIP-Limit) | Carlos Lucas',
        es: 'Tablero Kanban para el lunes (L\u00edmite WIP) | Carlos Lucas',
        pt: 'Quadro Kanban de segunda-feira (Limite WIP) | Carlos Lucas',
        lt: 'Pirmadienio ryto Kanban lenta (WIP riba) | Carlos Lucas'
      },
      shortName: {
        en: 'Monday-Morning Kanban',
        de: 'Montagmorgen-Kanban',
        es: 'Tablero Kanban',
        pt: 'Quadro Kanban',
        lt: 'Kanban lenta'
      },
      shareText: {
        en: 'Simple zero-login Kanban board for Daily screen-shares & workshops (WIP limit alerts, non-IT templates, CSV & shareable links):',
        de: 'Einfaches Kanban-Board ohne Login f\u00fcr Daily & Workshop (WIP-Limit-Warnung, Nicht-IT-Vorlagen, CSV & Link-Teilen):',
        es: 'Tablero Kanban gratuito y sin registro para Dailys y talleres (l\u00edmite WIP, plantillas fuera de TI, CSV y enlace):',
        pt: 'Quadro Kanban gratuito e sem registo para Dailys e workshops (limite WIP, modelos fora de TI, CSV e liga\u00e7\u00e3o):',
        lt: 'Paprasta nemokama Kanban lenta be prisijungimo Daily susitikimams ir dirbtuv\u0117ms (WIP riba, \u0161ablonai, CSV ir nuoroda):'
      },
      tip: {
        en: 'WIP stands for Work in Progress. Capping "In Progress" at 2 or 3 cards stops your team from starting 12 tasks on Monday and finishing zero on Friday.',
        de: 'WIP steht f\u00fcr Work in Progress (angefangene Arbeit). Ein Limit von 2 bis 3 Karten in "In Arbeit" verhindert, dass Montag 12 Dinge starten und Freitag nichts fertig wird.',
        es: 'WIP significa trabajo en curso (Work in Progress). Limitar "En curso" a 2 o 3 tarjetas evita empezar 12 tareas el lunes y no cerrar ninguna el viernes.',
        pt: 'WIP significa trabalho em curso (Work in Progress). Limitar "Em curso" a 2 ou 3 cart\u00f5es evita come\u00e7ar 12 tarefas na segunda e n\u00e3o fechar nenhuma na sexta.',
        lt: 'WIP rei\u0161kia vienu metu vykdomus darbus (Work in Progress). Apribojus "Vykdoma" stulpel\u012f iki 2-3 korteli\u0173, komanda pirmiausia u\u017ebaigia prad\u0117tas u\u017eduotis.'
      },
      guide: {
        en: '/scrum-news/monday-morning-kanban-wip-limits/',
        de: '/de/scrum-news/montagmorgen-kanban-wip-limits/',
        es: '/es/scrum-news/kanban-lunes-limites-wip/',
        pt: '/pt/scrum-news/kanban-segunda-feira-limites-wip/',
        lt: '/lt/scrum-news/pirmadienio-kanban-wip-ribos/'
      }
    },
    'retro-cards': {
      slug: 'retro-cards',
      path: '/scrum-tools/retro-cards/',
      next: 'exam-traps',
      title: {
        en: 'Beyond-IT Retrospective Card Deck | Carlos Lucas',
        de: 'Beyond-IT Retrospektiven-Deck | Carlos Lucas',
        es: 'Baraja de retrospectivas fuera de TI | Carlos Lucas',
        pt: 'Baralho de retrospetivas fora de TI | Carlos Lucas',
        lt: 'Retrospektyvos korteli\u0173 kalad\u0117 | Carlos Lucas'
      },
      shortName: {
        en: 'Retrospective Card Deck',
        de: 'Retrospektiven-Deck',
        es: 'Baraja de retrospectiva',
        pt: 'Baralho de retrospetiva',
        lt: 'Retro korteli\u0173 kalad\u0117'
      },
      shareText: {
        en: 'Tired of boring "what went well?" retros? Try this free Beyond-IT Retrospective Card Deck with timer & 1-click action summary:',
        de: 'Schluss mit z\u00e4hen Retros: kostenloses Beyond-IT Retrospektiven-Kartenset mit Phasen-Timer und Ma\u00dfnahmen-Kurzprotokoll:',
        es: 'Acaba con las retrospectivas repetitivas: baraja gratuita fuera de TI con temporizador y resumen de acciones en un clic:',
        pt: 'Chega de retrospetivas repetitivas: baralho gratuito fora de TI com temporizador e resumo de a\u00e7\u00f5es num clique:',
        lt: 'Pavargote nuo nuobod\u017ei\u0173 retrospektyv\u0173? I\u0161bandykite nemokam\u0105 retrospektyvos korteli\u0173 kalad\u0119 su laikma\u010diu ir veiksm\u0173 santrauka:'
      },
      tip: {
        en: 'A Sprint Retrospective is a short team pause at the end of every Sprint to improve how you work together. Leave with 1 or 2 concrete changes, never a 15-item wish list.',
        de: 'Die Sprint-Retrospektive ist ein kurzer Boxenstopp am Sprint-Ende f\u00fcr eure Zusammenarbeit. Nehmt 1 bis 2 konkrete Verbesserungen mit, niemals eine 15-Punkte-Wunschliste.',
        es: 'La Retrospectiva de Sprint es una pausa breve al cerrar cada Sprint para mejorar c\u00f3mo trabaj\u00e1is juntos. Salid con 1 o 2 cambios concretos, nunca con una lista de 15 deseos.',
        pt: 'A Retrospetiva de Sprint \u00e9 uma pausa curta no fim de cada Sprint para melhorar a forma como trabalham juntos. Saiam com 1 ou 2 mudan\u00e7as concretas, nunca com 15 desejos.',
        lt: 'Sprinto retrospektyva yra trumpas komandos sustojimas kiekvieno Sprinto pabaigoje, skirtas pagerinti bendr\u0105 darb\u0105. I\u0161eikite su 1-2 konkre\u010diais poky\u010diais.'
      },
      guide: {
        en: '/scrum-news/retrospectives-beyond-what-went-well/',
        de: '/de/scrum-news/retrospektiven-jenseits-was-lief-gut/',
        es: '/es/scrum-news/retrospectivas-mas-alla-que-salio-bien/',
        pt: '/pt/scrum-news/retrospetivas-alem-do-que-correu-bem/',
        lt: '/lt/scrum-news/retrospektyvos-ne-tik-kas-pavyko/'
      }
    },
    'flow-builder': {
      slug: 'flow-builder',
      path: '/scrum-tools/flow-builder/',
      next: 'kanban-board',
      title: {
        en: 'Click-and-Drop Process & UML Flow Builder | Carlos Lucas',
        de: 'Click-&-Drop Prozess- & UML-Flow-Builder | Carlos Lucas',
        es: 'Constructor Visual de Flujos y UML | Carlos Lucas',
        pt: 'Construtor Visual de Fluxos e UML | Carlos Lucas',
        lt: 'Proces\u0173 ir UML sraut\u0173 k\u016brimo \u012frankis | Carlos Lucas'
      },
      shortName: {
        en: 'Process Flow Builder',
        de: 'Prozess-Flow-Builder',
        es: 'Constructor de Flujos',
        pt: 'Construtor de Fluxos',
        lt: 'Proces\u0173 sraut\u0173 k\u016br\u0117jas'
      },
      shareText: {
        en: 'Sketch team handoffs, swimlanes, wait times, PlantUML & Mermaid diagrams 100% locally in your browser:',
        de: 'Prozessabl\u00e4ufe, Swimlanes, Wartezeiten sowie PlantUML & Mermaid zu 100 % lokal im Browser erstellen:',
        es: 'Crea flujos de proceso, carriles por rol, esperas y diagramas PlantUML/Mermaid 100 % en local en tu navegador:',
        pt: 'Cria fluxos de processo, pistas por papel, esperas e diagramas PlantUML/Mermaid 100 % localmente no navegador:',
        lt: 'Brai\u017eykite komandos perdavimus, laukimo laikus ir PlantUML/Mermaid schemas 100 % vietoje nar\u0161ykl\u0117je:'
      },
      tip: {
        en: 'New to process mapping? Start with "Activity (Process Flow)" and turn on Swimlanes to expose where work sits waiting between departments before your next Sprint Planning.',
        de: 'Neu bei Prozessdiagrammen? Starte mit "Aktivit\u00e4tsdiagramm" und aktiviere Swimlanes, um vor dem n\u00e4chsten Sprint Planning Wartezeiten zwischen Abteilungen sichtbar zu machen.',
        es: '\u00bfNuevo en mapas de proceso? Empieza con "Actividad" y activa los carriles por rol para ver d\u00f3nde se atascan las entregas antes de la pr\u00f3xima Sprint Planning.',
        pt: 'Novo em mapas de processo? Come\u00e7a pelo fluxo de "Atividade" e ativa as pistas por papel para expor esperas entre departamentos antes do pr\u00f3ximo Sprint Planning.',
        lt: 'Naujokas proces\u0173 schemose? Prad\u0117k nuo veiklos srauto ir \u012fjunk roli\u0173 juostas (Swimlanes), kad prie\u0161 Sprinto planavim\u0105 pamatytum laukimo kli\u016btis tarp skyri\u0173.'
      },
      guide: {
        en: '/scrum-news/plantuml-mermaid-process-diagrams-explained/',
        de: '/de/scrum-news/plantuml-mermaid-prozessdiagramme-erklaert/',
        es: '/es/scrum-news/plantuml-mermaid-diagramas-proceso/',
        pt: '/pt/scrum-news/plantuml-mermaid-diagramas-processo/',
        lt: '/lt/scrum-news/plantuml-mermaid-procesu-diagramos/'
      }
    },
    'qr-generator': {
      slug: 'qr-generator',
      path: '/scrum-tools/qr-generator/',
      next: 'svg-vectorizer',
      title: {
        en: 'Safe QR Code Generator (PNG, JPG & SVG) | Carlos Lucas',
        de: 'Sicherer QR-Code-Generator (PNG, JPG & SVG) | Carlos Lucas',
        es: 'Generador Seguro de C\u00f3digos QR (PNG, JPG y SVG) | Carlos Lucas',
        pt: 'Gerador Seguro de C\u00f3digos QR (PNG, JPG e SVG) | Carlos Lucas',
        lt: 'Saugus QR kod\u0173 generatorius (PNG, JPG ir SVG) | Carlos Lucas'
      },
      shortName: {
        en: 'Safe QR Generator',
        de: 'Sicherer QR-Generator',
        es: 'Generador QR Seguro',
        pt: 'Gerador QR Seguro',
        lt: 'Saugus QR generatorius'
      },
      shareText: {
        en: 'Free static QR code generator (PNG, JPG & vector SVG, logo support, zero expiry, zero tracking):',
        de: 'Kostenloser QR-Code-Generator ohne Abo-Falle und ohne Ablaufdatum (PNG, JPG, SVG + Logo, 100 % lokal):',
        es: 'Generador gratuito de c\u00f3digos QR est\u00e1ticos que nunca caducan (PNG, JPG, SVG y logo, 100 % local):',
        pt: 'Gerador gratuito de c\u00f3digos QR est\u00e1ticos que nunca expiram (PNG, JPG, SVG e logo, 100 % local):',
        lt: 'Nemokamas statini\u0173 QR kod\u0173 generatorius be galiojimo termino ir sekimo (PNG, JPG, SVG + logotipas):'
      },
      tip: {
        en: 'Use static QR codes on workshop handouts, physical Scrum boards, and Sprint Review posters so teammates scan directly to the agenda or board without broken shortlink traps.',
        de: 'Nutze statische QR-Codes auf Workshop-Handouts, physischen Boards und Review-Postern, damit alle ohne Abo- oder Weiterleitungsfalle direkt zur Agenda gelangen.',
        es: 'Usa c\u00f3digos QR est\u00e1ticos en fichas de taller, tableros f\u00edsicos y carteles de Sprint Review para enlazar directo sin trampas de enlaces caducados.',
        pt: 'Usa c\u00f3digos QR est\u00e1ticos em fichas de workshop, quadros f\u00edsicos e cartazes de Sprint Review para abrir o destino direto sem armadilhas de subscri\u00e7\u00e3o.',
        lt: 'Naudokite statinius QR kodus dirbtuvi\u0173 lapuose ir prie fizini\u0173 Scrum lent\u0173, kad kolegos i\u0161kart pasiekt\u0173 darbotvark\u0119 be pasibaigian\u010di\u0173 trump\u0173j\u0173 nuorod\u0173.'
      },
      guide: {
        en: '/scrum-news/safe-qr-codes-png-jpg-svg-without-traps/',
        de: '/de/scrum-news/sichere-qr-codes-png-jpg-svg-ohne-abofalle/',
        es: '/es/scrum-news/codigos-qr-seguros-png-jpg-svg-sin-trampas/',
        pt: '/pt/scrum-news/codigos-qr-seguros-png-jpg-svg-sem-armadilhas/',
        lt: '/lt/scrum-news/saugus-qr-kodai-png-jpg-svg-be-spastu/'
      }
    },
    'audio-converter': {
      slug: 'audio-converter',
      path: '/scrum-tools/audio-converter/',
      next: 'video-editor',
      title: {
        en: 'Local MP3 Compressor & MP4-to-MP3 Converter | Carlos Lucas',
        de: 'Lokaler MP3-Kompressor & MP4-zu-MP3-Konverter | Carlos Lucas',
        es: 'Compresor MP3 y Conversor MP4 a MP3 Local | Carlos Lucas',
        pt: 'Compressor MP3 e Conversor MP4 para MP3 Local | Carlos Lucas',
        lt: 'Vietinis MP3 glaudintuvas ir MP4 \u012f MP3 keitiklis | Carlos Lucas'
      },
      shortName: {
        en: 'MP3 / MP4 Audio Converter',
        de: 'MP3- / MP4-Audio-Konverter',
        es: 'Conversor MP3 / MP4',
        pt: 'Conversor MP3 / MP4',
        lt: 'MP3 / MP4 garso konverteris'
      },
      shareText: {
        en: 'Shrink large MP3s or extract MP3 audio from MP4 meeting recordings 100% locally in your browser (zero server uploads):',
        de: 'Gro\u00dfe MP3-Dateien verkleinern oder Ton aus MP4-Aufnahmen ziehen, 100 % lokal im Browser ohne Server-Upload:',
        es: 'Reduce MP3 grandes o extrae el audio de v\u00eddeos MP4 al 100 % en local en tu navegador sin subir archivos:',
        pt: 'Reduz ficheiros MP3 grandes ou extrai o \u00e1udio de v\u00eddeos MP4 a 100 % localmente no navegador sem envios:',
        lt: 'Suma\u017einkite MP3 arba i\u0161traukite gars\u0105 i\u0161 MP4 susitikim\u0173 \u012fra\u0161\u0173 100 % vietoje nar\u0161ykl\u0117je be \u012fk\u0117lim\u0173:'
      },
      tip: {
        en: 'Turn a heavy 120 MB Sprint Review video recording into a lightweight 64 kbps Mono audio recap for absent colleagues without uploading company audio to third-party servers.',
        de: 'Mach aus einer 120-MB-Sprint-Review-Aufnahme eine schlanke 64-kbps-Mono-Audiodatei f\u00fcr abwesende Kolleginnen, ganz ohne Upload auf fremde Server.',
        es: 'Convierte una grabaci\u00f3n pesada de Sprint Review en un audio ligero de 64 kbps Mono para quienes faltaron, sin subir nada a servidores externos.',
        pt: 'Transforma uma grava\u00e7\u00e3o pesada de Sprint Review num \u00e1udio leve de 64 kbps Mono para colegas ausentes, sem enviar ficheiros para servidores externos.',
        lt: 'Paverskite sunk\u0173 Sprinto per\u017ei\u016bros vaizdo \u012fra\u0161\u0105 lengvu 64 kbps Mono garso failu kolegoms, ne\u012fkeldami \u012fmon\u0117s duomen\u0173 \u012f svetimus serverius.'
      },
      guide: {
        en: '/scrum-news/compress-mp3-convert-mp4-locally-in-browser/',
        de: '/de/scrum-news/mp3-verkleinern-mp4-umwandeln-lokal-im-browser/',
        es: '/es/scrum-news/comprimir-mp3-convertir-mp4-local-navegador/',
        pt: '/pt/scrum-news/comprimir-mp3-converter-mp4-local-navegador/',
        lt: '/lt/scrum-news/mp3-spaudimas-mp4-konvertavimas-narsykleje/'
      }
    },
    'yaml-reader': {
      slug: 'yaml-reader',
      path: '/scrum-tools/yaml-reader/',
      next: 'xml-xsd-validator',
      title: {
        en: 'YAML & Swagger/OpenAPI Reader for Business Teams | Carlos Lucas',
        de: 'YAML- & Swagger/OpenAPI-Reader f\u00fcr Fachteams | Carlos Lucas',
        es: 'Lector YAML y Swagger/OpenAPI para Equipos | Carlos Lucas',
        pt: 'Leitor YAML e Swagger/OpenAPI para Equipas | Carlos Lucas',
        lt: 'YAML ir Swagger/OpenAPI skaitytuvas | Carlos Lucas'
      },
      shortName: {
        en: 'YAML & OpenAPI Reader',
        de: 'YAML- & OpenAPI-Reader',
        es: 'Lector YAML y OpenAPI',
        pt: 'Leitor YAML e OpenAPI',
        lt: 'YAML ir OpenAPI skaitytuvas'
      },
      shareText: {
        en: 'Turn technical YAML / Swagger / OpenAPI files into plain-English tables for Product Owners & business teams (100% local):',
        de: 'Macht technische YAML-, Swagger- und OpenAPI-Dateien f\u00fcr Product Owner & Fachabteilungen sofort lesbar (100 % lokal):',
        es: 'Convierte archivos YAML, Swagger y OpenAPI en tablas claras para Product Owners y equipos de negocio (100 % local):',
        pt: 'Transforma ficheiros YAML, Swagger e OpenAPI em tabelas claras para Product Owners e equipas de neg\u00f3cio (100 % local):',
        lt: 'Paverskite techninius YAML, Swagger ir OpenAPI failus ai\u0161kiomis lentel\u0117mis Product Owneriams ir verslo komandoms (100 % vietoje):'
      },
      tip: {
        en: 'Product Owners outside IT often receive raw OpenAPI specs from vendors. Inspect required fields here in plain language before Backlog Refinement so handoffs stop stalling.',
        de: 'Product Owner au\u00dferhalb der IT bekommen oft rohe OpenAPI-Dateien von Dienstleistern. Pr\u00fcfe Pflichtfelder vor dem Refinement im Klartext, damit Schnittstellen nicht stocken.',
        es: 'Los Product Owners fuera de TI suelen recibir especificaciones OpenAPI en bruto. Revisa aqu\u00ed los campos obligatorios antes del Refinement para evitar malentendidos.',
        pt: 'Os Product Owners fora de TI recebem muitas vezes especifica\u00e7\u00f5es OpenAPI em bruto. Verifica aqui os campos obrigat\u00f3rios antes do Refinement para evitar bloqueios.',
        lt: 'Product Owneriai ne IT srityse da\u017enai gauna techninius OpenAPI failus. Prie\u0161 Backlog tikslinim\u0105 per\u017ei\u016br\u0117k privalomus laukus paprasta kalba.'
      },
      guide: {
        en: '/scrum-news/yaml-openapi-swagger-for-business-teams/',
        de: '/de/scrum-news/yaml-openapi-swagger-fuer-fachabteilungen/',
        es: '/es/scrum-news/yaml-openapi-swagger-para-negocio/',
        pt: '/pt/scrum-news/yaml-openapi-swagger-para-equipas/',
        lt: '/lt/scrum-news/yaml-openapi-swagger-verslo-komandoms/'
      }
    },
    'xml-xsd-validator': {
      slug: 'xml-xsd-validator',
      path: '/scrum-tools/xml-xsd-validator/',
      next: 'yaml-reader',
      title: {
        en: 'XML vs. XSD Schema Validator (100% Local) | Carlos Lucas',
        de: 'XML gegen XSD pr\u00fcfen (100 % lokal) | Carlos Lucas',
        es: 'Validador XML contra XSD (100 % local) | Carlos Lucas',
        pt: 'Validador XML contra XSD (100 % local) | Carlos Lucas',
        lt: 'XML ir XSD schemos tikrintuvas (100 % vietoje) | Carlos Lucas'
      },
      shortName: {
        en: 'XML vs. XSD Validator',
        de: 'XML/XSD-Pr\u00fcfer',
        es: 'Validador XML/XSD',
        pt: 'Validador XML/XSD',
        lt: 'XML/XSD tikrintuvas'
      },
      shareText: {
        en: 'Check confidential XML orders & invoices against an XSD schema 100% locally in your browser (zero uploads, clickable error lines):',
        de: 'Vertrauliche XML-Bestellungen & Rechnungen zu 100 % lokal im Browser gegen ein XSD-Schema pr\u00fcfen (ohne Upload):',
        es: 'Valida pedidos y facturas XML confidenciales frente a un esquema XSD 100 % en local en tu navegador (sin subidas):',
        pt: 'Valida encomendas e faturas XML confidenciais contra um esquema XSD 100 % localmente no navegador (sem envios):',
        lt: 'Tikrinkite konfidencialius XML u\u017esakymus ir s\u0105skaitas pagal XSD schem\u0105 100 % vietoje nar\u0161ykl\u0117je (be \u012fk\u0117lim\u0173):'
      },
      tip: {
        en: 'Catching missing required fields before sending an order or invoice is Definition of Done in action: it prevents multi-day supplier ping-pong without uploading company data.',
        de: 'Fehlende Pflichtfelder vor dem Versand abzufangen ist gelebte Definition of Done: es stoppt tagelanges Lieferanten-Ping-Pong ohne Daten-Upload.',
        es: 'Detectar campos obligatorios antes de enviar un pedido o factura es Definition of Done aplicada: evita d\u00edas de rebotes con proveedores sin subir datos.',
        pt: 'Detetar campos obrigat\u00f3rios antes de enviar uma encomenda ou fatura \u00e9 Definition of Done na pr\u00e1tica: evita dias de devolu\u00e7\u00f5es sem enviar dados para fora.',
        lt: 'Tr\u016bkstam\u0173 privalom\u0173 lauk\u0173 pagavimas prie\u0161 siun\u010diant u\u017esakym\u0105 yra prakti\u0161kas Definition of Done: apsaugo nuo ilg\u0173 derinim\u0173 su tiek\u0117jais.'
      },
      guide: {
        en: '/scrum-news/xml-xsd-schema-validation-for-business-teams/',
        de: '/de/scrum-news/xml-xsd-schema-pruefung-fuer-fachabteilungen/',
        es: '/es/scrum-news/validacion-xml-xsd-para-equipos-negocio/',
        pt: '/pt/scrum-news/validacao-xml-xsd-para-equipas-negocio/',
        lt: '/lt/scrum-news/xml-xsd-schemos-tikrinimas-verslo-komandoms/'
      }
    },
    'svg-vectorizer': {
      slug: 'svg-vectorizer',
      path: '/scrum-tools/svg-vectorizer/',
      next: 'qr-generator',
      title: {
        en: 'PNG, JPG & WebP to SVG Vectorizer (100% Local) | Carlos Lucas',
        de: 'PNG, JPG & WebP zu SVG vektorisieren (100 % lokal) | Carlos Lucas',
        es: 'Vectorizador PNG, JPG y WebP a SVG (100 % local) | Carlos Lucas',
        pt: 'Vetorizador PNG, JPG e WebP para SVG (100 % local) | Carlos Lucas',
        lt: 'PNG, JPG ir WebP konverteris \u012f SVG (100 % vietoje) | Carlos Lucas'
      },
      shortName: {
        en: 'Image-to-SVG Vectorizer',
        de: 'Bild-zu-SVG-Vektorisierer',
        es: 'Vectorizador a SVG',
        pt: 'Vetorizador para SVG',
        lt: 'Vaizd\u0173 keitiklis \u012f SVG'
      },
      shareText: {
        en: 'Turn blurry logos or whiteboard photos into crisp SVG vectors 100% locally in your browser (WebAssembly VTracer, zero watermarks):',
        de: 'Unscharfe Logos oder Whiteboard-Fotos zu 100 % lokal im Browser in scharfe SVG-Vektoren verwandeln (ohne Wasserzeichen):',
        es: 'Convierte logos borrosos o fotos de pizarra en vectores SVG n\u00edtidos 100 % en local en tu navegador (sin marcas de agua):',
        pt: 'Converte log\u00f3tipos desfocados ou fotos de quadro branco em vetores SVG n\u00edtidos 100 % no navegador (sem marcas de \u00e1gua):',
        lt: 'Paverskite nery\u0161kius logotipus ar lentos nuotraukas ry\u0161kiais SVG vektoriais 100 % vietoje nar\u0161ykl\u0117je (be vandens \u017eenkl\u0173):'
      },
      tip: {
        en: 'Try the "Whiteboard / Sketch" preset on a phone photo of your team flipchart or Sprint Review drawing to turn uneven room lighting into a crisp slide graphic in seconds.',
        de: 'Nutze die Vorlage "Whiteboard / Skizze" f\u00fcr Handyfotos vom Flipchart oder Sprint Review, um ungleiches Raumlicht in Sekunden in eine saubere Vektorgrafik zu verwandeln.',
        es: 'Usa el ajuste "Pizarra / Boceto" con fotos de vuestra pizarra de taller o Sprint Review para limpiar sombras y obtener un gr\u00e1fico n\u00edtido para presentaciones.',
        pt: 'Usa a predefini\u00e7\u00e3o "Quadro / Esbo\u00e7o" numa foto do quadro da equipa ou da Sprint Review para obter um gr\u00e1fico limpo para apresentar em segundos.',
        lt: 'I\u0161bandyk "Lentos eskizas" \u0161ablon\u0105 su komandos lentos nuotrauka, kad per kelias sekundes gautum \u0161vari\u0105 vektorin\u0119 grafik\u0105 skaidr\u0117ms.'
      },
      guide: {
        en: '/scrum-news/convert-png-jpg-to-svg-locally-in-browser/',
        de: '/de/scrum-news/png-jpg-zu-svg-vektorisieren-lokal-im-browser/',
        es: '/es/scrum-news/convertir-png-jpg-a-svg-local-navegador/',
        pt: '/pt/scrum-news/converter-png-jpg-para-svg-local-navegador/',
        lt: '/lt/scrum-news/png-jpg-konvertavimas-i-svg-narsykleje-lokaliai/'
      }
    },
    'video-editor': {
      slug: 'video-editor',
      path: '/scrum-tools/video-editor/',
      next: 'audio-converter',
      title: {
        en: 'Local Browser Video Editor & Restoration Studio | Carlos Lucas',
        de: 'Lokaler Video-Editor & VHS-Restaurierung im Browser | Carlos Lucas',
        es: 'Editor de V\u00eddeo Local y Restauraci\u00f3n en el Navegador | Carlos Lucas',
        pt: 'Editor de V\u00eddeo Local e Restauro no Navegador | Carlos Lucas',
        lt: 'Vietinis vaizdo redaktorius ir atk\u016brimas nar\u0161ykl\u0117je | Carlos Lucas'
      },
      shortName: {
        en: 'Local Video Editor',
        de: 'Lokaler Video-Editor',
        es: 'Editor de V\u00eddeo Local',
        pt: 'Editor de V\u00eddeo Local',
        lt: 'Vietinis vaizdo redaktorius'
      },
      shareText: {
        en: 'Trim, merge, brighten, and clean audio on MP4/MOV/WebM videos 100% locally in your browser (zero uploads, zero watermarks):',
        de: 'Videos schneiden, zusammenf\u00fcgen, aufhellen & Ton reinigen, 100 % lokal im Browser ohne Upload und ohne Wasserzeichen:',
        es: 'Recorta, une, mejora imagen y limpia audio de v\u00eddeos MP4/MOV/WebM 100 % en local en tu navegador (sin subidas ni marcas):',
        pt: 'Corta, junta, melhora imagem e limpa \u00e1udio em v\u00eddeos MP4/MOV/WebM 100 % localmente no navegador (sem envios nem marcas):',
        lt: 'Karpykite, junkite, \u0161viesinkite ir valykite gars\u0105 MP4/MOV/WebM vaizdo \u012fra\u0161uose 100 % vietoje nar\u0161ykl\u0117je (be \u012fk\u0117lim\u0173):'
      },
      tip: {
        en: 'Record a crisp 2-minute Sprint Review demo, trim dead air right in your browser, and share it with stakeholders who missed the live session without uploading internal clips.',
        de: 'Schneide eine 2-Minuten-Sprint-Review-Demo ohne Pausen direkt im Browser zurecht und teile sie mit Stakeholdern, ohne interne Clips hochzuladen.',
        es: 'Recorta una demo de Sprint Review de 2 minutos directamente en tu navegador y comp\u00e1rtela con interesados ausentes sin subir v\u00eddeos internos.',
        pt: 'Corta uma demonstra\u00e7\u00e3o de Sprint Review de 2 minutos no navegador e partilha-a com interessados ausentes sem enviar v\u00eddeos internos para fora.',
        lt: 'Apkarpykite 2 minu\u010di\u0173 Sprinto per\u017ei\u016bros demonstracij\u0105 tiesiai nar\u0161ykl\u0117je ir nusi\u0173skite kolegoms ne\u012fkeldami vidini\u0173 \u012fra\u0161\u0173 \u012f debes\u012f.'
      },
      guide: {
        en: '/scrum-news/edit-restore-videos-locally-in-browser/',
        de: '/de/scrum-news/videos-lokal-im-browser-schneiden-aufhellen-vertonen/',
        es: '/es/scrum-news/editar-restaurar-videos-local-navegador/',
        pt: '/pt/scrum-news/editar-restaurar-videos-local-navegador/',
        lt: '/lt/scrum-news/vaizdo-irasu-redagavimas-narsykleje-lokaliai/'
      }
    }
  };

  function detectToolKey() {
    var p = (window.location.pathname || '/scrum-tools/').replace(/\/+$/, '');
    if (p === '/scrum-tools') return 'tools-hub';
    var parts = p.split('/');
    var last = parts[parts.length - 1];
    return TOOLS[last] ? last : 'tools-hub';
  }

  function normalizeLang(raw) {
    var s = String(raw || '').toLowerCase().slice(0, 2);
    return SUPPORTED.indexOf(s) !== -1 ? s : 'en';
  }

  function getLang() {
    var m = (window.location.hash || '').match(/(?:^#|&)lang=([a-z]{2})(?:&|$)/i);
    if (m && SUPPORTED.indexOf(m[1].toLowerCase()) !== -1) return m[1].toLowerCase();
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      if (q && SUPPORTED.indexOf(q.toLowerCase()) !== -1) return q.toLowerCase();
    } catch (e) {}
    return normalizeLang(document.documentElement.lang || 'en');
  }

  function toolHref(path, lang) {
    var l = normalizeLang(lang);
    return l !== 'en' ? (path + '#lang=' + l) : path;
  }

  function fullToolUrl(path, lang) {
    return ORIGIN + toolHref(path, lang);
  }

  var toastEl = null;
  var toastTimer = null;

  function toast(msg) {
    if (!msg) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'tc-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (toastEl) toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    if (onDone) onDone();
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        if (onDone) onDone();
      }, function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function createSharePills(opts) {
    var lang = normalizeLang(opts.lang || getLang());
    var L = LOCALES[lang] || LOCALES.en;
    var url = opts.url || fullToolUrl(currentTool.path, lang);
    var title = opts.title || (currentTool.title[lang] || currentTool.title.en);
    var text = opts.text || (currentTool.shareText[lang] || currentTool.shareText.en);
    var payload = text + ' ' + url;

    var frag = document.createDocumentFragment();

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      var natBtn = document.createElement('button');
      natBtn.type = 'button';
      natBtn.className = 'tc-share-btn is-primary';
      natBtn.textContent = L.nativeShare;
      natBtn.addEventListener('click', function () {
        navigator.share({ title: title, text: text, url: url }).catch(function () {});
      });
      frag.appendChild(natBtn);
    }

    var channels = [
      { label: 'WhatsApp', href: 'https://wa.me/?text=' + encodeURIComponent(payload), ext: true },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url), ext: true },
      { label: 'X', href: 'https://x.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url), ext: true },
      { label: L.email, href: 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(payload), ext: false }
    ];

    channels.forEach(function (ch) {
      var a = document.createElement('a');
      a.className = 'tc-share-btn';
      a.href = ch.href;
      a.textContent = ch.label;
      if (ch.ext) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      frag.appendChild(a);
    });

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'tc-share-btn';
    copyBtn.textContent = opts.copyLabel || L.copyLink;
    copyBtn.addEventListener('click', function () {
      var targetText = opts.copyText || url;
      copyText(targetText, function () {
        copyBtn.textContent = L.copied + ' \u2713';
        copyBtn.classList.add('is-copied');
        toast(opts.toastText || L.toastCopied);
        setTimeout(function () {
          copyBtn.textContent = opts.copyLabel || L.copyLink;
          copyBtn.classList.remove('is-copied');
        }, 2000);
      });
    });
    frag.appendChild(copyBtn);

    return frag;
  }

  function renderSharePills(container, opts) {
    if (!container) return;
    container.innerHTML = '';
    container.appendChild(createSharePills(opts || {}));
  }

  var currentTool = TOOLS[detectToolKey()];
  var langListeners = [];
  var refs = {};

  function mountTopShare() {
    var bar = document.querySelector('.tool-lang-bar');
    if (!bar || bar.querySelector('.tc-top-share')) return;

    var wrap = document.createElement('div');
    wrap.className = 'tc-top-share';

    var pop = document.createElement('div');
    pop.className = 'tc-share-pop';
    pop.id = 'tc-top-share-pop';
    pop.hidden = true;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tc-share-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'tc-top-share-pop');

    btn.addEventListener('click', function () {
      var willOpen = pop.hidden;
      pop.hidden = !willOpen;
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    document.addEventListener('click', function (ev) {
      if (!pop.hidden && !wrap.contains(ev.target)) {
        pop.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !pop.hidden) {
        pop.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });

    wrap.appendChild(pop);
    wrap.appendChild(btn);
    bar.appendChild(wrap);
    refs.topPop = pop;
    refs.topBtn = btn;
  }

  function mountCompanionBand() {
    var aside = document.querySelector('main article aside.index-card');
    if (!aside || !aside.parentNode || document.getElementById('tc-companion-band')) return;

    var band = document.createElement('section');
    band.className = 'tc-companion-band';
    band.id = 'tc-companion-band';

    if (!currentTool.isHub) {
      var learnBox = document.createElement('div');
      learnBox.className = 'tc-learn-box';

      var learnEyebrow = document.createElement('span');
      learnEyebrow.className = 'tc-learn-eyebrow';
      learnBox.appendChild(learnEyebrow);

      var learnTip = document.createElement('p');
      learnTip.className = 'tc-learn-tip';
      learnBox.appendChild(learnTip);

      var learnLinks = document.createElement('div');
      learnLinks.className = 'tc-learn-links';

      var guideLink = document.createElement('a');
      guideLink.className = 'tc-link-pill is-guide';
      learnLinks.appendChild(guideLink);

      var glossLink = document.createElement('a');
      glossLink.className = 'tc-link-pill';
      learnLinks.appendChild(glossLink);

      var certsLink = null;
      if (currentTool.showCerts) {
        certsLink = document.createElement('a');
        certsLink.className = 'tc-link-pill';
        learnLinks.appendChild(certsLink);
      }

      var nextLink = document.createElement('a');
      nextLink.className = 'tc-link-pill';
      learnLinks.appendChild(nextLink);

      learnBox.appendChild(learnLinks);
      band.appendChild(learnBox);

      refs.learnEyebrow = learnEyebrow;
      refs.learnTip = learnTip;
      refs.guideLink = guideLink;
      refs.glossLink = glossLink;
      refs.certsLink = certsLink;
      refs.nextLink = nextLink;
    }

    var shareBox = document.createElement('div');
    shareBox.className = 'tc-share-box';

    var shareEyebrow = document.createElement('span');
    shareEyebrow.className = 'tc-share-eyebrow';
    shareBox.appendChild(shareEyebrow);

    var shareTitle = document.createElement('p');
    shareTitle.className = 'tc-share-heading';
    shareBox.appendChild(shareTitle);

    var shareRow = document.createElement('div');
    shareRow.className = 'tc-share-row';
    shareBox.appendChild(shareRow);

    band.appendChild(shareBox);
    aside.parentNode.insertBefore(band, aside);

    refs.shareEyebrow = shareEyebrow;
    refs.shareTitle = shareTitle;
    refs.shareRow = shareRow;
  }

  function upgradeBacklinkBoxes() {
    var hosts = document.querySelectorAll('.ac-thanks, .sv-thanks, .backlink-note');
    refs.postShareHosts = [];

    hosts.forEach(function (host) {
      if (host.querySelector('.tc-post-share')) return;
      var snippetRow = host.querySelector('.bl-snippet-row');

      var shareWrap = document.createElement('div');
      shareWrap.className = 'tc-post-share';
      var lbl = document.createElement('span');
      lbl.className = 'tc-post-share-lbl';
      var pillsWrap = document.createElement('span');
      pillsWrap.className = 'tc-share-row';
      shareWrap.appendChild(lbl);
      shareWrap.appendChild(pillsWrap);

      if (snippetRow && snippetRow.parentNode === host) {
        host.insertBefore(shareWrap, snippetRow);
        var details = document.createElement('details');
        details.className = 'tc-html-fold';
        var sum = document.createElement('summary');
        details.appendChild(sum);
        host.insertBefore(details, snippetRow);
        details.appendChild(snippetRow);
        refs.postShareHosts.push({ lbl: lbl, pills: pillsWrap, foldSum: sum, codeEl: host.querySelector('.bl-code') });
      } else {
        host.appendChild(shareWrap);
        refs.postShareHosts.push({ lbl: lbl, pills: pillsWrap, foldSum: null, codeEl: host.querySelector('.bl-code') });
      }
    });

    // Video editor's HTML backlink row inside aside.index-card
    var veRow = document.querySelector('aside.index-card .bl-row');
    if (veRow && !veRow.parentNode.querySelector('.tc-html-fold')) {
      var det = document.createElement('details');
      det.className = 'tc-html-fold';
      var s = document.createElement('summary');
      det.appendChild(s);
      veRow.parentNode.insertBefore(det, veRow);
      det.appendChild(veRow);
      refs.veFold = { foldSum: s, codeEl: veRow.querySelector('.bl-code') };
    }
  }

  function syncBookBuyRow(lang) {
    var L = LOCALES[lang] || LOCALES.en;
    var aside = document.querySelector('main article aside.index-card');
    if (!aside) return;
    var row = aside.querySelector('.closing-buy-row');
    if (!row) return;

    var pb = row.querySelector('a[href^="/go/paperback"]');
    if (pb) {
      pb.setAttribute('href', '/go/paperback?src=' + currentTool.slug + '&lang=' + lang);
      pb.textContent = L.buyPb;
    }
    var kd = row.querySelector('a[href^="/go/kindle"]');
    if (kd) {
      kd.setAttribute('href', '/go/kindle?src=' + currentTool.slug + '&lang=' + lang);
      kd.textContent = L.buyKd;
    }
    var smp = row.querySelector('a[href^="/sample"]');
    if (smp) {
      smp.textContent = L.buySample;
    }
  }

  function syncFooter(lang) {
    var L = LOCALES[lang] || LOCALES.en;
    var fBook = document.getElementById('footer-book-link');
    if (fBook) {
      fBook.textContent = L.fBook;
      fBook.setAttribute('href', L.bookHref);
    }
    var fTools = document.getElementById('footer-tools-link');
    if (fTools) {
      fTools.textContent = L.fTools;
      fTools.setAttribute('href', toolHref('/scrum-tools/', lang));
    }
    var fCerts = document.getElementById('footer-certs-link');
    if (fCerts) {
      fCerts.textContent = L.fCerts;
      fCerts.setAttribute('href', L.certsHref);
    }
    var fLinks = document.querySelector('.footer-links');
    if (fLinks) {
      var newsAnchor = document.getElementById('footer-news-link') || fLinks.querySelector('a[href*="/scrum-news/"]');
      if (newsAnchor) {
        newsAnchor.textContent = L.fNews;
        newsAnchor.setAttribute('href', L.newsHref);
      }
      var glossAnchor = document.getElementById('footer-glossary-link');
      if (glossAnchor) {
        glossAnchor.textContent = L.fGlossary;
        glossAnchor.setAttribute('href', L.glossaryHref);
      }
      var impAnchor = fLinks.querySelector('a[href="/imprint"]');
      if (impAnchor) impAnchor.textContent = L.fImprint;
      var licAnchor = fLinks.querySelector('a[href^="/imprint#"]');
      if (licAnchor) licAnchor.textContent = L.fLicenses;
      var privAnchor = fLinks.querySelector('a[href="/privacy"]');
      if (privAnchor) privAnchor.textContent = L.fPrivacy;
    }
  }

  function syncAll(langInput) {
    var lang = normalizeLang(langInput || getLang());
    var L = LOCALES[lang] || LOCALES.en;

    if (currentTool.title && currentTool.title[lang]) {
      document.title = currentTool.title[lang];
    }

    var shareOpts = {
      lang: lang,
      url: fullToolUrl(currentTool.path, lang),
      title: (currentTool.title[lang] || currentTool.title.en).replace(/\s*\|\s*Carlos Lucas$/, ''),
      text: currentTool.shareText[lang] || currentTool.shareText.en
    };

    if (refs.topBtn && refs.topPop) {
      refs.topBtn.textContent = L.shareToggle;
      refs.topBtn.setAttribute('aria-label', L.shareAria);
      renderSharePills(refs.topPop, shareOpts);
    }

    if (refs.shareEyebrow) {
      refs.shareEyebrow.textContent = L.shareEyebrow;
      refs.shareTitle.textContent = currentTool.isHub ? L.shareHubTitle : L.shareTitle;
      renderSharePills(refs.shareRow, shareOpts);
    }

    if (refs.learnEyebrow && !currentTool.isHub) {
      refs.learnEyebrow.textContent = L.learnEyebrow;
      refs.learnTip.textContent = currentTool.tip[lang] || currentTool.tip.en;
      refs.guideLink.textContent = L.readGuide;
      refs.guideLink.setAttribute('href', (currentTool.guide && currentTool.guide[lang]) || L.newsHref);
      refs.glossLink.textContent = L.plainEnglish;
      refs.glossLink.setAttribute('href', L.glossaryHref);
      if (refs.certsLink) {
        refs.certsLink.textContent = L.certsHub;
        refs.certsLink.setAttribute('href', L.certsHref);
      }
      var nextTool = currentTool.next && TOOLS[currentTool.next];
      if (nextTool && refs.nextLink) {
        var nextName = (nextTool.shortName && nextTool.shortName[lang]) || nextTool.slug;
        refs.nextLink.textContent = L.nextToolPrefix + nextName;
        refs.nextLink.setAttribute('href', toolHref(nextTool.path, lang));
      }
    }

    if (refs.postShareHosts && refs.postShareHosts.length) {
      var locUrl = fullToolUrl(currentTool.path, lang);
      refs.postShareHosts.forEach(function (h) {
        h.lbl.textContent = L.postShareLabel;
        renderSharePills(h.pills, shareOpts);
        if (h.foldSum) h.foldSum.textContent = L.htmlEmbedSummary;
        if (h.codeEl) {
          h.codeEl.textContent = h.codeEl.textContent.replace(
            /href="https:\/\/carloslucas\.de\/scrum-tools\/[^"]+"/,
            'href="' + locUrl + '"'
          );
        }
      });
    }

    if (refs.veFold) {
      refs.veFold.foldSum.textContent = L.htmlEmbedSummary;
      if (refs.veFold.codeEl) {
        refs.veFold.codeEl.textContent = refs.veFold.codeEl.textContent.replace(
          /href="https:\/\/carloslucas\.de\/scrum-tools\/[^"]+"/,
          'href="' + fullToolUrl(currentTool.path, lang) + '"'
        );
      }
    }

    syncBookBuyRow(lang);
    syncFooter(lang);

    langListeners.forEach(function (fn) {
      try { fn(lang, L); } catch (e) {}
    });
  }

  function init() {
    mountTopShare();
    mountCompanionBand();
    upgradeBacklinkBoxes();
    syncAll(getLang());

    document.querySelectorAll('.lang-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextLang = btn.getAttribute('data-lang');
        setTimeout(function () {
          syncAll(nextLang || getLang());
        }, 0);
      });
    });

    window.addEventListener('hashchange', function () {
      setTimeout(function () {
        syncAll(getLang());
      }, 0);
    });
  }

  window.clToolCompanion = {
    getLang: getLang,
    toolHref: toolHref,
    fullToolUrl: fullToolUrl,
    copyText: copyText,
    toast: toast,
    renderSharePills: renderSharePills,
    getLocale: function (lang) { return LOCALES[normalizeLang(lang || getLang())] || LOCALES.en; },
    getTool: function () { return currentTool; },
    onLangChange: function (fn) {
      if (typeof fn === 'function') langListeners.push(fn);
    },
    sync: syncAll
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
