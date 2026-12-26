(function () {
  'use strict';

  var body = document.body;
  if (!body || !body.classList.contains('page-article')) return;

  var path = window.location.pathname || '/';
  if (/\/(scrum-certifications|scrum-zertifikate|certificaciones-scrum|certificacoes-scrum|scrum-sertifikatai)\//.test(path)) {
    return;
  }

  var article = document.querySelector('main article');
  if (!article || article.getAttribute('data-aux-ready') === '1') return;
  article.setAttribute('data-aux-ready', '1');

  var langCode = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  if (!/^(en|de|es|pt|lt)$/.test(langCode)) langCode = 'en';

  var I18N = {
    en: {
      tocTitle: 'In this guide',
      tocAria: 'Jump to section',
      glossaryLead: 'New to Scrum terms like Sprint, Backlog, or WIP?',
      glossaryBody: 'All 20 core terms explained without software jargon (3 office examples & 3 traps each).',
      glossaryCta: 'Plain-English Glossary',
      glossaryHref: '/scrum-plain-english/',
      midEyebrow: 'Read the Story Behind These Habits',
      midText: 'In The Number on the Wall, a Hamburg spare-parts team escapes polite green status slides and puts one honest board on the wall.',
      midSample: 'Read Chapter 1 Free',
      midPb: 'Paperback on Amazon',
      midKd: 'Kindle & KU',
      nextTitle: 'Read Next',
      nextStay: 'Stay updated:',
      nextRss: 'RSS Feed',
      nextSheet: 'Free Cheat Sheet',
      rssHref: '/feed.xml',
      sheetHref: '/#scrum-cheatsheet',
      copyTerm: 'Copy term link',
      shareTerm: 'Share term',
      copied: 'Copied \u2713',
      cards: {
        matrix: {
          tag: '10-Min Selector \u00B7 Part 7/7',
          title: 'The Non-IT Method Decision Matrix (incl. AI Factor)',
          desc: 'Answer 5 honest questions to match your department to Scrum, Kanban, Scrumban, Shape Up, or PRINCE2 Agile.',
          href: '/scrum-news/non-it-method-decision-matrix-ai/'
        },
        kanban: {
          tag: 'Methods Series \u00B7 Part 2/7',
          title: 'Kanban vs. Scrum: Does Your Non-IT Team Actually Need Sprints?',
          desc: 'See when 2-week Sprints protect focus and when continuous flow with WIP limits works better.',
          href: '/scrum-news/kanban-vs-scrum-non-it-teams/'
        },
        remote: {
          tag: 'Remote & Hybrid \u00B7 Part 1/3',
          title: 'Green Dot, Red Bottleneck: Why Surveillance Fails in Remote Teams',
          desc: 'Replace chat check-ins and status theatre with one shared 4-column board showing real blockers.',
          href: '/scrum-news/remote-teams-green-dot-red-bottleneck/'
        },
        mcp: {
          tag: 'AI & Free Tools',
          title: 'USB-C for AI Assistants: Connect Free Scrum Tools via MCP',
          desc: 'Plug Claude, ChatGPT, or Cursor into verified Scrum guides and validators while keeping media 100% local.',
          href: '/scrum-news/connect-ai-to-free-scrum-tools-mcp/'
        },
        meetings: {
          tag: 'Interactive Calculator',
          title: 'Hidden Time Drains in Meetings: Why Ad-Hoc Chaos Costs More Than Scrum',
          desc: 'Calculate how late starts, scattered calls, and rescheduling quietly drain whole working days.',
          href: '/scrum-news/hidden-meeting-time-drains/'
        },
        market: {
          tag: 'Methods Series \u00B7 Part 1/7',
          title: 'What the 2026 Job Market Actually Pays For: Scrum, PMP, PRINCE2 & AI',
          desc: 'Real global demand benchmarks across DACH, UK, US, and APAC before investing in your next certificate.',
          href: '/scrum-news/project-management-job-market-certifications-ai-2026/'
        },
        exams: {
          tag: '50-Scenario Prep',
          title: 'Why Experienced Managers Fail Scrum Exam Traps',
          desc: 'Four classic office habits that clash with PSM I and CSPO questions, plus our free 50-question simulator.',
          href: '/scrum-news/scrum-exam-traps-for-non-it-teams/'
        }
      }
    },
    de: {
      tocTitle: 'In diesem Leitfaden',
      tocAria: 'Zum Abschnitt springen',
      glossaryLead: 'Neu bei Scrum-Begriffen wie Sprint, Backlog oder WIP?',
      glossaryBody: 'Alle 20 Kernbegriffe ohne Software-Jargon (je 3 Büro-Beispiele & 3 typische Fallen).',
      glossaryCta: 'Scrum im Klartext',
      glossaryHref: '/de/scrum-klartext/',
      midEyebrow: 'Die Geschichte hinter diesen Routinen',
      midText: 'In The Number on the Wall erlebt ein Hamburger Ersatzteil-Team, was passiert, wenn grüne Statusfolien fallen und die echte Zahl an die Wand kommt.',
      midSample: 'Kapitel 1 gratis (EN)',
      midPb: 'Taschenbuch auf Amazon',
      midKd: 'Kindle & KU',
      nextTitle: 'Weiterlesen',
      nextStay: 'Auf dem Laufenden bleiben:',
      nextRss: 'RSS-Feed',
      nextSheet: 'Gratis Cheat Sheet',
      rssHref: '/de/feed.xml',
      sheetHref: '/de/#scrum-cheatsheet',
      copyTerm: 'Begriffs-Link kopieren',
      shareTerm: 'Begriff teilen',
      copied: 'Kopiert \u2713',
      cards: {
        matrix: {
          tag: '10-Min-Finder \u00B7 Teil 7/7',
          title: 'Die Methoden-Entscheidungsmatrix für Fachabteilungen (inkl. KI)',
          desc: '5 ehrliche Fragen zeigen, ob Scrum, Kanban, Scrumban, Shape Up oder PRINCE2 Agile zu eurem Alltag passt.',
          href: '/de/scrum-news/methoden-entscheidungsmatrix-fachabteilungen-ki/'
        },
        kanban: {
          tag: 'Methoden-Serie \u00B7 Teil 2/7',
          title: 'Kanban vs. Scrum: Braucht dein Team überhaupt Sprints?',
          desc: 'Wann 2-Wochen-Sprints Fokus schaffen und wann ein Kanban-Fluss mit WIP-Limits ehrlicher ist.',
          href: '/de/scrum-news/kanban-vs-scrum-fachabteilungen/'
        },
        remote: {
          tag: 'Remote & Hybrid \u00B7 Teil 1/3',
          title: 'Grüner Punkt, roter Stau: Warum Präsenzkontrolle im Homeoffice scheitert',
          desc: 'Wie ein einfaches 4-Spalten-Board echte Wartezeiten sichtbar macht statt Chat-Theater zu belohnen.',
          href: '/de/scrum-news/remote-teams-gruener-punkt-roter-stau/'
        },
        mcp: {
          tag: 'KI & Gratis-Tools',
          title: 'USB-C für KI-Assistenten: Kostenlose Scrum-Tools per MCP verbinden',
          desc: 'Claude, ChatGPT oder Cursor einmalig verbinden, während Video-, Audio- und Bild-Tools 100 % lokal bleiben.',
          href: '/de/scrum-news/ki-mit-kostenlosen-scrum-tools-verbinden-mcp/'
        },
        meetings: {
          tag: 'Interaktiver Rechner',
          title: 'Verdeckte Zeitfresser in Meetings: Warum Termin-Chaos mehr kostet als Scrum',
          desc: 'Berechne in 30 Sekunden, wie viele Teamstunden durch Zuspätkommen und Kontextwechsel verloren gehen.',
          href: '/de/scrum-news/verdeckte-zeitfresser-meetings/'
        },
        market: {
          tag: 'Methoden-Serie \u00B7 Teil 1/7',
          title: 'Was der Jobmarkt 2026 wirklich bezahlt: Scrum, PMP, PRINCE2 & KI',
          desc: 'Ehrliche Zahlen für DACH, UK und USA, bevor du Geld in das nächste Zertifikat investierst.',
          href: '/de/scrum-news/projektmanagement-jobmarkt-zertifikate-ki-2026/'
        },
        exams: {
          tag: '50 Prüfungsfallen',
          title: 'Warum erfahrene Führungskräfte in Scrum-Prüfungen stolpern',
          desc: 'Vier typische Büro-Reflexe, die in PSM-I- und CSPO-Fragen Punkte kosten, plus Gratis-Quiz.',
          href: '/de/scrum-news/scrum-pruefungsfallen-fuer-nicht-it-teams/'
        }
      }
    },
    es: {
      tocTitle: 'En esta guía',
      tocAria: 'Ir a la sección',
      glossaryLead: '¿Nuevo en términos como Sprint, Backlog o WIP?',
      glossaryBody: 'Los 20 conceptos clave sin jerga de software (3 ejemplos reales y 3 trampas en cada uno).',
      glossaryCta: 'Scrum en claro',
      glossaryHref: '/es/scrum-claro/',
      midEyebrow: 'La historia detrás de estos hábitos',
      midText: 'En The Number on the Wall, un equipo de recambios en Hamburgo abandona los informes siempre en verde y cuelga el dato real en la pared.',
      midSample: 'Leer Capítulo 1 gratis (EN)',
      midPb: 'Tapa blanda en Amazon',
      midKd: 'Kindle y KU',
      nextTitle: 'Seguir leyendo',
      nextStay: 'Mantente al día:',
      nextRss: 'Feed RSS',
      nextSheet: 'Hoja resumen gratis',
      rssHref: '/es/feed.xml',
      sheetHref: '/es/#scrum-cheatsheet',
      copyTerm: 'Copiar enlace del término',
      shareTerm: 'Compartir término',
      copied: 'Copiado \u2713',
      cards: {
        matrix: {
          tag: 'Selector 10 min \u00B7 Parte 7/7',
          title: 'Matriz de decisión de métodos fuera de TI (con factor IA)',
          desc: 'Responde 5 preguntas directas para elegir entre Scrum, Kanban, Scrumban, Shape Up o PRINCE2 Agile.',
          href: '/es/scrum-news/matriz-decision-metodos-equipos-negocio-ia/'
        },
        kanban: {
          tag: 'Serie Métodos \u00B7 Parte 2/7',
          title: 'Kanban vs. Scrum: ¿necesita tu equipo Sprints de verdad?',
          desc: 'Cuándo los Sprints de 2 semanas protegen el foco y cuándo conviene un flujo continuo con límites WIP.',
          href: '/es/scrum-news/kanban-vs-scrum-equipos-negocio/'
        },
        remote: {
          tag: 'Remoto e Híbrido \u00B7 Parte 1/3',
          title: 'Punto verde, atasco rojo: por qué el control horario fracasa en remoto',
          desc: 'Cambia el control en el chat por un tablero compartido de 4 columnas que destapa bloqueos reales.',
          href: '/es/scrum-news/equipos-remotos-punto-verde-atasco-rojo/'
        },
        mcp: {
          tag: 'IA y Herramientas',
          title: 'USB-C para asistentes de IA: conecta nuestras herramientas Scrum vía MCP',
          desc: 'Conecta Claude, ChatGPT o Cursor a validadores y guías sin subir archivos multimedia a ningún servidor.',
          href: '/es/scrum-news/conectar-ia-herramientas-scrum-gratuitas-mcp/'
        },
        meetings: {
          tag: 'Calculadora interactiva',
          title: 'Ladrones ocultos de tiempo en reuniones: por qué el caos cuesta más que Scrum',
          desc: 'Calcula cuántas horas pierde tu equipo cada ciclo por retrasos, cambios de contexto y reprogramaciones.',
          href: '/es/scrum-news/ladrones-ocultos-tiempo-reuniones/'
        },
        market: {
          tag: 'Serie Métodos \u00B7 Parte 1/7',
          title: 'Qué paga realmente el mercado laboral 2026: Scrum, PMP, PRINCE2 e IA',
          desc: 'Referencias reales por región antes de gastar presupuesto en cursos o certificaciones.',
          href: '/es/scrum-news/mercado-laboral-gestion-proyectos-certificaciones-ia-2026/'
        },
        exams: {
          tag: 'Simulador 50 trampas',
          title: 'Por qué perfiles con experiencia caen en las trampas del examen Scrum',
          desc: 'Cuatro hábitos clásicos de oficina que chocan con PSM I y CSPO, junto al test gratuito.',
          href: '/es/scrum-news/trampas-examen-scrum-equipos-no-ti/'
        }
      }
    },
    pt: {
      tocTitle: 'Neste guia',
      tocAria: 'Saltar para a secção',
      glossaryLead: 'Novo em termos como Sprint, Backlog ou WIP?',
      glossaryBody: 'Os 20 termos essenciais sem jargão informático (3 exemplos reais e 3 armadilhas em cada um).',
      glossaryCta: 'Scrum em claro',
      glossaryHref: '/pt/scrum-claro/',
      midEyebrow: 'A história por trás destes hábitos',
      midText: 'Em The Number on the Wall, uma equipa de peças em Hamburgo larga os relatórios sempre a verde e coloca o número real na parede.',
      midSample: 'Ler Capítulo 1 grátis (EN)',
      midPb: 'Capa mole na Amazon',
      midKd: 'Kindle e KU',
      nextTitle: 'Ler a seguir',
      nextStay: 'Mantém-te a par:',
      nextRss: 'Feed RSS',
      nextSheet: 'Folha resumo grátis',
      rssHref: '/pt/feed.xml',
      sheetHref: '/pt/#scrum-cheatsheet',
      copyTerm: 'Copiar ligação do termo',
      shareTerm: 'Partilhar termo',
      copied: 'Copiado \u2713',
      cards: {
        matrix: {
          tag: 'Seletor 10 min \u00B7 Parte 7/7',
          title: 'Matriz de decisão de métodos fora das TI (com fator IA)',
          desc: 'Responde a 5 perguntas práticas para escolher entre Scrum, Kanban, Scrumban, Shape Up ou PRINCE2 Agile.',
          href: '/pt/scrum-news/matriz-decisao-metodos-equipas-negocio-ia/'
        },
        kanban: {
          tag: 'Série Métodos \u00B7 Parte 2/7',
          title: 'Kanban vs. Scrum: a tua equipa precisa mesmo de Sprints?',
          desc: 'Quando os Sprints de 2 semanas protegem o foco e quando o fluxo contínuo com limites WIP resulta melhor.',
          href: '/pt/scrum-news/kanban-vs-scrum-equipas-negocio/'
        },
        remote: {
          tag: 'Remoto e Híbrido \u00B7 Parte 1/3',
          title: 'Ponto verde, bloqueio vermelho: porque o controlo de presença falha',
          desc: 'Troca o controlo no chat por um quadro partilhado de 4 colunas que expõe esperas reais.',
          href: '/pt/scrum-news/equipas-remotas-ponto-verde-bloqueio-vermelho/'
        },
        mcp: {
          tag: 'IA e Ferramentas',
          title: 'USB-C para assistentes de IA: liga as ferramentas Scrum via MCP',
          desc: 'Liga o Claude, o ChatGPT ou o Cursor a validadores determinísticos mantendo vídeos e áudio 100 % locais.',
          href: '/pt/scrum-news/ligar-ia-ferramentas-scrum-gratuitas-mcp/'
        },
        meetings: {
          tag: 'Calculadora interativa',
          title: 'Ladrões ocultos de tempo em reuniões: porque o caos custa mais do que o Scrum',
          desc: 'Calcula quantas horas a tua equipa perde em atrasos, trocas de contexto e reagendamentos.',
          href: '/pt/scrum-news/ladroes-ocultos-tempo-reunioes/'
        },
        market: {
          tag: 'Série Métodos \u00B7 Parte 1/7',
          title: 'O que o mercado de trabalho 2026 paga mesmo: Scrum, PMP, PRINCE2 e IA',
          desc: 'Dados concretos por região antes de investires tempo e orçamento numa certificação.',
          href: '/pt/scrum-news/mercado-trabalho-gestao-projetos-certificacoes-ia-2026/'
        },
        exams: {
          tag: 'Simulador 50 armadilhas',
          title: 'Porque gestores experientes caem nas armadilhas do exame Scrum',
          desc: 'Quatro reflexos habituais de escritório que colidem com o PSM I e o CSPO, com teste gratuito.',
          href: '/pt/scrum-news/armadilhas-exame-scrum-equipas-fora-ti/'
        }
      }
    },
    lt: {
      tocTitle: 'Šiame gide',
      tocAria: 'Pereiti į skyrių',
      glossaryLead: 'Naujokas Scrum terminuose (Sprint, Backlog, WIP)?',
      glossaryBody: 'Visi 20 pagrindinių terminų paprasta kalba (po 3 biuro pavyzdžius ir 3 dažniausias klaidas).',
      glossaryCta: 'Scrum paprastai',
      glossaryHref: '/lt/scrum-paprastai/',
      midEyebrow: 'Istorija, slypinti už šių įpročių',
      midText: 'Knygoje „The Number on the Wall“ Hamburgo atsarginių dalių komanda atsisako žalių skaidrių ir pakabina ant sienos vieną tikrą skaičių.',
      midSample: 'Skaityti 1 skyrių nemokamai (EN)',
      midPb: 'Popierinė knyga Amazon',
      midKd: 'Kindle ir KU',
      nextTitle: 'Skaityti toliau',
      nextStay: 'Sekite naujienas:',
      nextRss: 'RSS srautas',
      nextSheet: 'Nemokama atmintinė',
      rssHref: '/lt/feed.xml',
      sheetHref: '/lt/#scrum-cheatsheet',
      copyTerm: 'Kopijuoti termino nuorodą',
      shareTerm: 'Dalintis terminu',
      copied: 'Nukopijuota \u2713',
      cards: {
        matrix: {
          tag: '10 min. pasirinkimas \u00B7 7/7 dalis',
          title: 'Verslo komandų metodų sprendimų matrica (su DI veiksniu)',
          desc: '5 konkretūs klausimai padės pasirinkti tarp Scrum, Kanban, Scrumban, Shape Up ar PRINCE2 Agile.',
          href: '/lt/scrum-news/metodu-sprendimu-matrica-verslo-komandoms-di/'
        },
        kanban: {
          tag: 'Metodų serija \u00B7 2/7 dalis',
          title: 'Kanban ar Scrum: ar jūsų komandai tikrai reikia sprintų?',
          desc: 'Kada dviejų savaičių sprintai saugo dėmesį, o kada geriau veikia Kanban srautas su WIP ribomis.',
          href: '/lt/scrum-news/kanban-vs-scrum-verslo-komandoms/'
        },
        remote: {
          tag: 'Nuotolinis darbas \u00B7 1/3 dalis',
          title: 'Žalias taškas, raudona spūstis: kodėl buvimo kontrolė neveikia',
          desc: 'Pakeiskite pokalbių stebėjimą viena 4 stulpelių lenta, parodančia tikras kliūtis.',
          href: '/lt/scrum-news/nuotolines-komandos-zalias-taskas-raudona-spustis/'
        },
        mcp: {
          tag: 'DI ir nemokami įrankiai',
          title: 'USB-C dirbtiniam intelektui: prijunkite Scrum įrankius per MCP',
          desc: 'Sujunkite Claude, ChatGPT ar Cursor su tiksliais įrankiais, o vaizdą bei garsą palikite 100 % lokaliai.',
          href: '/lt/scrum-news/prijungti-di-prie-nemokamu-scrum-irankiu-mcp/'
        },
        meetings: {
          tag: 'Interaktyvi skaičiuoklė',
          title: 'Paslėpti laiko vagys susirinkimuose: kodėl chaosas kainuoja brangiau nei Scrum',
          desc: 'Apskaičiuokite, kiek darbo valandų komanda praranda dėl vėlavimų ir konteksto keitimo.',
          href: '/lt/scrum-news/paslepti-laiko-vagys-susirinkimuose/'
        },
        market: {
          tag: 'Metodų serija \u00B7 1/7 dalis',
          title: 'Už ką 2026 m. darbo rinka moka realiai: Scrum, PMP, PRINCE2 ir DI',
          desc: 'Patikrinti rinkos duomenys prieš investuojant biudžetą į sertifikatus ar kursus.',
          href: '/lt/scrum-news/projektu-valdymo-darbo-rinka-sertifikatai-di-2026/'
        },
        exams: {
          tag: '50 egzamino spąstų',
          title: 'Kodėl patyrę vadovai pakliūva į Scrum egzamino spąstus',
          desc: 'Keturi įprasti biuro refleksai, kainuojantys taškus PSM I ir CSPO testuose.',
          href: '/lt/scrum-news/scrum-egzamino-spastai-ne-it-komandoms/'
        }
      }
    }
  };

  var T = I18N[langCode] || I18N.en;
  var isGlossaryHub = !!article.querySelector('.klartext-index-box');
  var isPracticeGuide = /\/(scrum-practice|scrum-praxis|scrum-practica|scrum-pratica|scrum-praktika)\//.test(path);
  var isNewsArticle = /\/scrum-news\/[^/]+/.test(path);

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function safeCopy(text, btn, origLabel) {
    function markCopied() {
      if (!btn) return;
      btn.textContent = T.copied;
      btn.classList.add('is-copied');
      window.setTimeout(function () {
        btn.textContent = origLabel;
        btn.classList.remove('is-copied');
      }, 1800);
    }
    if (window.clShare && typeof window.clShare.copy === 'function') {
      try {
        window.clShare.copy(text, btn);
        markCopied();
        return;
      } catch (_) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(function () {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    if (cb) cb();
  }

  function countArticleWords() {
    var clone = article.cloneNode(true);
    clone.querySelectorAll('script, style, svg, nav, .book-closing, .index-card, .author-bridge').forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    var txt = (clone.textContent || '').trim();
    return txt ? txt.split(/\s+/).length : 0;
  }

  var wordCount = countArticleWords();

  // 1. Slim Reading Progress Bar (>700 words)
  if (wordCount > 700) {
    var prog = el('div', 'aux-progress');
    prog.setAttribute('aria-hidden', 'true');
    var fill = el('div', 'aux-progress-fill');
    prog.appendChild(fill);
    document.body.appendChild(prog);

    var ticking = false;
    function updateProgress() {
      ticking = false;
      var rect = article.getBoundingClientRect();
      var total = Math.max(1, article.offsetHeight - window.innerHeight * 0.72);
      var scrolled = Math.min(total, Math.max(0, -rect.top));
      var ratio = Math.min(1, Math.max(0, scrolled / total));
      fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProgress();
  }

  // Find visible prose H2 headings (exclude details, closing cards, FAQ)
  function getEligibleH2s() {
    var list = [];
    var allH2 = article.querySelectorAll('h2');
    for (var i = 0; i < allH2.length; i++) {
      var h = allH2[i];
      if (h.closest('details, .book-closing, .index-card, .author-bridge, .article-faq, .checklist-section, .note-box')) {
        continue;
      }
      var label = (h.textContent || '').replace(/\s+/g, ' ').trim();
      if (!label) continue;
      list.push({ node: h, label: label });
    }
    return list;
  }

  var eligibleH2s = (!isGlossaryHub && !isPracticeGuide) ? getEligibleH2s() : [];
  var headerEl = article.querySelector('.article-header') || article.querySelector('.article-meta');
  var insertAfterHeader = headerEl;

  // 2. Auto-Generated Jump TOC (>= 4 visible H2 headings)
  if (eligibleH2s.length >= 4 && insertAfterHeader && insertAfterHeader.parentNode) {
    var tocNav = el('nav', 'aux-toc');
    tocNav.setAttribute('aria-label', T.tocAria);
    tocNav.appendChild(el('div', 'aux-toc-head', T.tocTitle));
    var ul = el('ol', 'aux-toc-list');

    eligibleH2s.forEach(function (item, idx) {
      if (!item.node.id) {
        item.node.id = 'aux-sec-' + (idx + 1);
      }
      var li = el('li');
      var a = el('a', 'aux-toc-link');
      a.href = '#' + item.node.id;
      var shortLabel = item.label.length > 56 ? (item.label.slice(0, 54).replace(/\s+\S*$/, '') + '\u2026') : item.label;
      a.textContent = shortLabel;
      li.appendChild(a);
      ul.appendChild(li);
    });

    tocNav.appendChild(ul);
    insertAfterHeader.parentNode.insertBefore(tocNav, insertAfterHeader.nextSibling);
    insertAfterHeader = tocNav;
  }

  // 3. Newcomer Plain-English Glossary Lifebuoy (on news articles lacking any glossary link)
  if (isNewsArticle && insertAfterHeader && insertAfterHeader.parentNode) {
    var hasGlossary = !!article.querySelector(
      'a[href*="scrum-plain-english"], a[href*="scrum-klartext"], a[href*="scrum-claro"], a[href*="scrum-paprastai"]'
    );
    if (!hasGlossary) {
      var tip = el('aside', 'aux-glossary-tip');
      tip.setAttribute('aria-label', T.glossaryCta);
      var copy = el('div', 'aux-glossary-copy');
      var strong = el('strong', '', T.glossaryLead + ' ');
      copy.appendChild(strong);
      copy.appendChild(document.createTextNode(T.glossaryBody));
      tip.appendChild(copy);

      var cta = el('a', 'aux-glossary-cta', T.glossaryCta + ' \u2192');
      cta.href = T.glossaryHref;
      tip.appendChild(cta);

      insertAfterHeader.parentNode.insertBefore(tip, insertAfterHeader.nextSibling);
    }
  }

  // 4. Calm Mid-Article Story Micro-Bridge (long news articles > 1,200 words)
  if (isNewsArticle && wordCount > 1200 && eligibleH2s.length >= 3) {
    var midIdx = Math.floor(eligibleH2s.length / 2);
    var targetH2 = eligibleH2s[midIdx].node;
    var anchorNode = targetH2.closest('section.ms-section') || targetH2;
    if (anchorNode && anchorNode.parentNode && !article.querySelector('.aux-mid-book')) {
      var bridge = el('aside', 'aux-mid-book');
      bridge.setAttribute('aria-label', T.midEyebrow);
      bridge.appendChild(el('span', 'aux-mid-book-eyebrow', T.midEyebrow));
      bridge.appendChild(el('p', 'aux-mid-book-text', T.midText));

      var act = el('div', 'aux-mid-book-actions');
      var sampleBtn = el('a', 'aux-mid-btn is-primary', T.midSample + ' \u2192');
      sampleBtn.href = '/sample/';
      act.appendChild(sampleBtn);

      var pbBtn = el('a', 'aux-mid-btn', T.midPb);
      pbBtn.href = '/go/paperback?src=article-mid&lang=' + langCode;
      pbBtn.target = '_blank';
      pbBtn.rel = 'nofollow noopener noreferrer';
      act.appendChild(pbBtn);

      var kdBtn = el('a', 'aux-mid-btn', T.midKd);
      kdBtn.href = '/go/kindle?src=article-mid&lang=' + langCode;
      kdBtn.target = '_blank';
      kdBtn.rel = 'nofollow noopener noreferrer';
      act.appendChild(kdBtn);

      bridge.appendChild(act);
      anchorNode.parentNode.insertBefore(bridge, anchorNode);
    }
  }

  // 5. Curated "Read Next" Strip on Dead-End News Articles
  if (isNewsArticle) {
    var normPath = path.replace(/\/+$/, '') + '/';
    var links = article.querySelectorAll('a[href*="/scrum-news/"]');
    var hasOtherArticle = false;
    for (var j = 0; j < links.length; j++) {
      var href = (links[j].getAttribute('href') || '').split('#')[0].split('?')[0];
      if (!href) continue;
      var normH = href.replace(/\/+$/, '') + '/';
      if (/\/scrum-news\/[^/]+\/$/.test(normH) && normH !== normPath) {
        hasOtherArticle = true;
        break;
      }
    }

    if (!hasOtherArticle) {
      var picks;
      if (/(daily|retro|kanban|wip|exam|pruef|tramp|armadilh|egzamin)/.test(normPath)) {
        picks = [T.cards.kanban, T.cards.remote];
      } else if (/(certif|zertifik|sertifik)/.test(normPath)) {
        picks = [T.cards.market, T.cards.exams];
      } else if (/(30-|year-in-review|jahresrueckblick|resumen-anual|balanco-anual|metu-apzvalga)/.test(normPath)) {
        picks = [T.cards.matrix, T.cards.remote];
      } else {
        picks = [T.cards.mcp, T.cards.matrix];
      }

      picks = picks.filter(function (c) { return c && c.href !== normPath; });
      if (picks.length < 2 && T.cards.meetings.href !== normPath) {
        picks.push(T.cards.meetings);
      }

      if (picks.length) {
        var nextSec = el('section', 'aux-read-next');
        nextSec.setAttribute('aria-label', T.nextTitle);

        var head = el('div', 'aux-read-next-head');
        head.appendChild(el('h2', 'aux-read-next-title', T.nextTitle));
        var sub = el('span', 'aux-read-next-sub');
        sub.appendChild(document.createTextNode(T.nextStay + ' '));
        var sheetA = el('a', '', T.nextSheet);
        sheetA.href = T.sheetHref;
        sub.appendChild(sheetA);
        sub.appendChild(document.createTextNode(' \u00B7 '));
        var rssA = el('a', '', T.nextRss);
        rssA.href = T.rssHref;
        sub.appendChild(rssA);
        head.appendChild(sub);
        nextSec.appendChild(head);

        var grid = el('div', 'aux-read-next-grid');
        picks.slice(0, 2).forEach(function (card) {
          var a = el('a', 'aux-next-card');
          a.href = card.href;
          a.appendChild(el('span', 'aux-next-tag', card.tag));
          a.appendChild(el('span', 'aux-next-name', card.title));
          a.appendChild(el('span', 'aux-next-desc', card.desc));
          grid.appendChild(a);
        });
        nextSec.appendChild(grid);

        var footerNav = article.querySelector('.article-footer-nav');
        if (footerNav && footerNav.parentNode) {
          footerNav.parentNode.insertBefore(nextSec, footerNav);
        } else {
          article.appendChild(nextSec);
        }
      }
    }
  }

  // 6. Per-Term "Copy term link" & "Share term" Inside Plain-English Glossary Accordions
  if (isGlossaryHub) {
    var canonicalEl = document.querySelector('link[rel="canonical"]');
    var baseUrl = ((canonicalEl && canonicalEl.getAttribute('href')) || window.location.href).split('#')[0];

    article.querySelectorAll('details.term-accordion[id]').forEach(function (det) {
      var termBody = det.querySelector('.term-body');
      if (!termBody || termBody.querySelector('.aux-term-share-row')) return;
      var termId = det.id;
      var termNameEl = det.querySelector('.term-name');
      var termPrevEl = det.querySelector('.term-klartext-preview');
      var termName = termNameEl ? termNameEl.textContent.trim() : termId;
      var termPrev = termPrevEl ? termPrevEl.textContent.replace(/\s+/g, ' ').trim() : '';
      var termUrl = baseUrl + '#' + termId;

      var row = el('div', 'aux-term-share-row');

      var copyBtn = el('button', 'aux-term-btn', T.copyTerm);
      copyBtn.type = 'button';
      copyBtn.addEventListener('click', function () {
        safeCopy(termUrl, copyBtn, T.copyTerm);
      });
      row.appendChild(copyBtn);

      var shareBtn = el('button', 'aux-term-btn', T.shareTerm);
      shareBtn.type = 'button';
      shareBtn.addEventListener('click', function () {
        var shareText = termName + ' \u2013 ' + termPrev;
        if (window.clShare && typeof window.clShare.open === 'function') {
          window.clShare.open({ title: termName, text: shareText, url: termUrl, lang: langCode });
        } else if (navigator.share) {
          navigator.share({ title: termName, text: shareText, url: termUrl }).catch(function () {});
        } else {
          safeCopy(shareText + ' ' + termUrl, shareBtn, T.shareTerm);
        }
      });
      row.appendChild(shareBtn);

      termBody.appendChild(row);
    });
  }
})();
