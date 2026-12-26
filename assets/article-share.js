(function () {
  'use strict';

  var LABELS = {
    en: {
      share: 'Share',
      shareNative: 'Share...',
      aria: 'Share this page',
      email: 'Email',
      link: 'Copy link',
      copied: 'Copied \u2713',
      copyQuote: 'Copy quote',
      shareQuote: 'Share',
      copyText: 'Copy text & link',
      close: 'Close',
      toastLink: 'Link copied to clipboard',
      toastQuote: 'Quote copied with link',
      toastText: 'Copied to clipboard',
      modalTitle: 'Share with a colleague or team',
      modes: {
        article: {
          heading: 'Found this helpful? Share it with your team',
          sub: 'Send this practical guide to a colleague, Scrum Master, or team lead.',
          emailIntro: 'Thought this practical guide on Scrum beyond IT might be useful for us:'
        },
        book: {
          heading: 'Know a colleague or manager who needs this book?',
          sub: 'Recommend The Number on the Wall (Paperback, Kindle Unlimited, or free Chapter 1).',
          emailIntro: 'Have a look at The Number on the Wall by Carlos Lucas (a business novel and Field Guide on using Scrum outside IT, with Chapter 1 free to read):'
        },
        hub: {
          heading: 'Share this resource hub with your team',
          sub: 'Zero cookies, practical non-IT Scrum guides and tools.',
          emailIntro: 'Worth bookmarking for practical Scrum beyond IT:'
        },
        tool: {
          heading: 'Share this free local tool with your team',
          sub: 'Runs 100% in your browser with zero uploads and zero cookies.',
          emailIntro: 'Here is a free browser-based Scrum tool we can use directly:'
        }
      }
    },
    de: {
      share: 'Teilen',
      shareNative: 'Teilen...',
      aria: 'Diese Seite teilen',
      email: 'E-Mail',
      link: 'Link kopieren',
      copied: 'Kopiert \u2713',
      copyQuote: 'Zitat kopieren',
      shareQuote: 'Teilen',
      copyText: 'Text & Link kopieren',
      close: 'Schlie\u00dfen',
      toastLink: 'Link in die Zwischenablage kopiert',
      toastQuote: 'Zitat inkl. Link kopiert',
      toastText: 'In die Zwischenablage kopiert',
      modalTitle: 'Mit Kolleginnen, Kollegen oder dem Team teilen',
      modes: {
        article: {
          heading: 'Hilfreich? Teile diesen Leitfaden im Team',
          sub: 'Schick diesen Praxisartikel direkt an eine Kollegin, einen Kollegen oder deine Teamleitung.',
          emailIntro: 'Dieser Praxisleitfaden zu Scrum au\u00dferhalb der IT k\u00f6nnte f\u00fcr unser Team hilfreich sein:'
        },
        book: {
          heading: 'Kennst du jemanden, der dieses Buch lesen sollte?',
          sub: 'Empfiehl The Number on the Wall (Taschenbuch, Kindle Unlimited oder Kapitel 1 gratis).',
          emailIntro: 'Schau dir mal The Number on the Wall von Carlos Lucas an (Business-Roman und Praxisteil zu Scrum au\u00dferhalb der IT, Kapitel 1 gratis online):'
        },
        hub: {
          heading: 'Teile diese \u00dcbersicht mit deinem Team',
          sub: 'Ohne Cookies, direkt nutzbare Scrum-Praxishilfen au\u00dferhalb der IT.',
          emailIntro: 'Eine n\u00fctzliche Sammlung zu Scrum au\u00dferhalb der IT:'
        },
        tool: {
          heading: 'Teile dieses kostenlose Tool mit deinem Team',
          sub: 'L\u00e4uft komplett lokal im Browser ohne Upload und ohne Cookies.',
          emailIntro: 'Hier ist ein kostenloses Browser-Tool, das wir direkt im Team nutzen k\u00f6nnen:'
        }
      }
    },
    es: {
      share: 'Compartir',
      shareNative: 'Compartir...',
      aria: 'Compartir esta p\u00e1gina',
      email: 'Correo',
      link: 'Copiar enlace',
      copied: 'Copiado \u2713',
      copyQuote: 'Copiar cita',
      shareQuote: 'Compartir',
      copyText: 'Copiar texto y enlace',
      close: 'Cerrar',
      toastLink: 'Enlace copiado al portapapeles',
      toastQuote: 'Cita copiada con enlace',
      toastText: 'Copiado al portapapeles',
      modalTitle: 'Compartir con un compa\u00f1ero o equipo',
      modes: {
        article: {
          heading: '\u00bfTe ha resultado \u00fatil? Comp\u00e1rtelo con tu equipo',
          sub: 'Env\u00eda esta gu\u00eda pr\u00e1ctica a un compa\u00f1ero o responsable de equipo.',
          emailIntro: 'Creo que esta gu\u00eda pr\u00e1ctica sobre Scrum fuera de TI nos puede resultar \u00fatil:'
        },
        book: {
          heading: '\u00bfConoces a alguien a quien le vendr\u00eda bien este libro?',
          sub: 'Recomienda The Number on the Wall (tapa blanda, Kindle Unlimited o Cap\u00edtulo 1 gratis).',
          emailIntro: 'Echa un vistazo a The Number on the Wall de Carlos Lucas (novela empresarial y gu\u00eda pr\u00e1ctica sobre Scrum fuera de TI, con el cap\u00edtulo 1 gratis):'
        },
        hub: {
          heading: 'Comparte esta gu\u00eda con tu equipo',
          sub: 'Sin cookies: gu\u00edas pr\u00e1cticas y herramientas de Scrum fuera de TI.',
          emailIntro: 'Una selecci\u00f3n muy pr\u00e1ctica de recursos sobre Scrum fuera de TI:'
        },
        tool: {
          heading: 'Comparte esta herramienta gratuita con tu equipo',
          sub: 'Funciona 100% en tu navegador, sin subidas ni cookies.',
          emailIntro: 'Te paso una herramienta gratuita en navegador que podemos usar con el equipo:'
        }
      }
    },
    pt: {
      share: 'Partilhar',
      shareNative: 'Partilhar...',
      aria: 'Partilhar esta p\u00e1gina',
      email: 'E-mail',
      link: 'Copiar liga\u00e7\u00e3o',
      copied: 'Copiado \u2713',
      copyQuote: 'Copiar cita\u00e7\u00e3o',
      shareQuote: 'Partilhar',
      copyText: 'Copiar texto e liga\u00e7\u00e3o',
      close: 'Fechar',
      toastLink: 'Liga\u00e7\u00e3o copiada para a \u00e1rea de transfer\u00eancia',
      toastQuote: 'Cita\u00e7\u00e3o copiada com liga\u00e7\u00e3o',
      toastText: 'Copiado para a \u00e1rea de transfer\u00eancia',
      modalTitle: 'Partilhar com um colega ou equipa',
      modes: {
        article: {
          heading: 'Foi \u00fatil? Partilha com a tua equipa',
          sub: 'Envia este guia pr\u00e1tico a um colega, Scrum Master ou respons\u00e1vel de equipa.',
          emailIntro: 'Achei que este guia pr\u00e1tico sobre Scrum fora de TI podia ser \u00fatil para a nossa equipa:'
        },
        book: {
          heading: 'Conheces um colega ou gestor que precisa deste livro?',
          sub: 'Recomenda The Number on the Wall (capa mole, Kindle Unlimited ou Cap\u00edtulo 1 gr\u00e1tis).',
          emailIntro: 'D\u00e1 uma vista de olhos a The Number on the Wall de Carlos Lucas (romance empresarial e guia pr\u00e1tico de Scrum fora de TI, com o cap\u00edtulo 1 gr\u00e1tis):'
        },
        hub: {
          heading: 'Partilha este hub com a tua equipa',
          sub: 'Sem cookies: guias pr\u00e1ticos e ferramentas de Scrum fora de TI.',
          emailIntro: 'Um bom conjunto de recursos pr\u00e1ticos sobre Scrum fora de TI:'
        },
        tool: {
          heading: 'Partilha esta ferramenta gratuita com a tua equipa',
          sub: 'Funciona 100% no navegador, sem envios nem cookies.',
          emailIntro: 'Aqui tens uma ferramenta gratuita no navegador para usar diretamente com a equipa:'
        }
      }
    },
    lt: {
      share: 'Dalintis',
      shareNative: 'Dalintis...',
      aria: 'Dalintis \u0161iuo puslapiu',
      email: 'El. pa\u0161tas',
      link: 'Kopijuoti nuorod\u0105',
      copied: 'Nukopijuota \u2713',
      copyQuote: 'Kopijuoti citat\u0105',
      shareQuote: 'Dalintis',
      copyText: 'Kopijuoti tekst\u0105 ir nuorod\u0105',
      close: 'U\u017edaryti',
      toastLink: 'Nuoroda nukopijuota',
      toastQuote: 'Citata nukopijuota su nuoroda',
      toastText: 'Nukopijuota',
      modalTitle: 'Pasidalink su kolega arba komanda',
      modes: {
        article: {
          heading: 'Naudinga? Pasidalink su komanda',
          sub: 'Persi\u0173sk \u0161\u012f praktin\u012f gid\u0105 kolegai arba komandos vadovui.',
          emailIntro: 'Manau, \u0161is praktinis Scrum gidas ne IT komandoms gali praversti m\u016bs\u0173 komandai:'
        },
        book: {
          heading: 'Pa\u017e\u012fsti koleg\u0105 ar vadov\u0105, kuriam praverst\u0173 \u0161i knyga?',
          sub: 'Rekomenduok The Number on the Wall (popierin\u0117, Kindle Unlimited arba 1 skyrius nemokamai).',
          emailIntro: 'Per\u017ei\u016br\u0117k Carlos Lucas knyg\u0105 The Number on the Wall (verslo romanas ir praktinis gidas apie Scrum u\u017e IT rib\u0173, 1 skyrius nemokamai):'
        },
        hub: {
          heading: 'Pasidalink \u0161iuo gidu su komanda',
          sub: 'Be slapuk\u0173: praktiniai Scrum gidai ir nemokami \u012frankiai ne IT komandoms.',
          emailIntro: 'Naudingi praktiniai Scrum i\u0161tekliai ne IT komandoms:'
        },
        tool: {
          heading: 'Pasidalink \u0161iuo nemokamu \u012frankiu su komanda',
          sub: 'Veikia 100% nar\u0161ykl\u0117je be fail\u0173 \u012fk\u0117limo ir be slapuk\u0173.',
          emailIntro: 'Dalinuosi nemokamu nar\u0161ykl\u0117s \u012frankiu, kur\u012f galime i\u0161kart naudoti komandoje:'
        }
      }
    }
  };

  function detectLang(overrideLang) {
    if (overrideLang) {
      var ov = String(overrideLang).slice(0, 2).toLowerCase();
      if (LABELS[ov]) return ov;
    }
    var hashMatch = (window.location.hash || '').match(/(?:^|[#&])lang=(en|de|es|pt|lt)\b/i);
    if (hashMatch) return hashMatch[1].toLowerCase();
    var docLang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    return LABELS[docLang] ? docLang : 'en';
  }

  function getLabels(langCode) {
    return LABELS[detectLang(langCode)] || LABELS.en;
  }

  function getPageUrl() {
    var canonicalEl = document.querySelector('link[rel="canonical"]');
    var base = (canonicalEl && canonicalEl.getAttribute('href')) || window.location.href.split('#')[0];
    var hash = window.location.hash || '';
    if (/(?:^|[#&])lang=(de|es|pt|lt)\b/i.test(hash) && window.location.pathname.indexOf('/scrum-tools') === 0) {
      return base + hash;
    }
    return base;
  }

  function getPageTitle() {
    var h1El = document.querySelector('main h1') || document.querySelector('h1');
    return (h1El && h1El.textContent ? h1El.textContent : document.title).replace(/\s+/g, ' ').trim();
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function createShareIcon() {
    var icon = el('span', 'cl-share-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.appendChild(el('span', 'cl-share-dot is-l'));
    icon.appendChild(el('span', 'cl-share-dot is-tr'));
    icon.appendChild(el('span', 'cl-share-dot is-br'));
    return icon;
  }

  /* ---------------- Accessible Toast & Safe Clipboard ---------------- */

  var toastEl = null;
  var toastTimer = null;

  function showToast(message) {
    if (!message || !document.body) return;
    if (!toastEl) {
      toastEl = el('div', 'cl-share-toast');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      if (toastEl) toastEl.classList.remove('is-visible');
    }, 2200);
  }

  function copyText(text, triggerEl, customToast, langCode) {
    var L = getLabels(langCode);
    var value = String(text || '');
    function markDone() {
      if (triggerEl) {
        var orig = triggerEl.getAttribute('data-cl-orig-label') || triggerEl.textContent;
        triggerEl.setAttribute('data-cl-orig-label', orig);
        triggerEl.textContent = L.copied;
        triggerEl.classList.add('is-copied');
        window.setTimeout(function () {
          triggerEl.textContent = orig;
          triggerEl.classList.remove('is-copied');
        }, 1800);
      }
      showToast(customToast || L.toastLink);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(markDone).catch(function () {
        fallbackCopy(value, markDone);
      });
    } else {
      fallbackCopy(value, markDone);
    }
  }

  function fallbackCopy(value, done) {
    var ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.className = 'skip-link';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    done();
  }

  /* ---------------- Link Builder & Native/Modal Share ---------------- */

  function buildLinks(opts) {
    opts = opts || {};
    var lang = detectLang(opts.lang);
    var L = getLabels(lang);
    var mode = (opts.mode && L.modes[opts.mode]) ? opts.mode : 'article';
    var modeL = L.modes[mode] || L.modes.article;
    var url = opts.url || getPageUrl();
    var title = (opts.title || getPageTitle()).replace(/\s+/g, ' ').trim();
    var text = (opts.text || title).replace(/\s+/g, ' ').trim();
    var emailBody = (opts.text ? (opts.text + '\n\n') : (modeL.emailIntro + '\n\n' + title + '\n')) + url;

    return {
      url: url,
      title: title,
      text: text,
      copyText: text === title ? (title + ' - ' + url) : (text + ' ' + url),
      linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url),
      x: 'https://x.com/intent/tweet?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text),
      whatsapp: 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url),
      email: 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(emailBody)
    };
  }

  var modalBackdrop = null;
  var lastModalFocus = null;

  function closeShareModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.add('is-hidden');
    if (lastModalFocus && lastModalFocus.focus) {
      try { lastModalFocus.focus(); } catch (_) {}
    }
  }

  function openShareModal(opts) {
    var lang = detectLang(opts && opts.lang);
    var L = getLabels(lang);
    var links = buildLinks(opts);

    if (!modalBackdrop) {
      modalBackdrop = el('div', 'cl-share-modal-backdrop is-hidden');
      modalBackdrop.setAttribute('role', 'dialog');
      modalBackdrop.setAttribute('aria-modal', 'true');
      modalBackdrop.addEventListener('click', function (ev) {
        if (ev.target === modalBackdrop) closeShareModal();
      });
      document.body.appendChild(modalBackdrop);
    }

    lastModalFocus = document.activeElement;
    modalBackdrop.innerHTML = '';

    var dialog = el('div', 'cl-share-modal');
    var head = el('div', 'cl-share-modal-head');
    head.appendChild(el('h3', 'cl-share-modal-title', L.modalTitle));
    var closeBtn = el('button', 'cl-share-modal-close', L.close);
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', closeShareModal);
    head.appendChild(closeBtn);
    dialog.appendChild(head);

    var preview = el('p', 'cl-share-modal-preview', links.text);
    dialog.appendChild(preview);

    var row = el('div', 'cl-share-modal-actions');
    appendChannelPills(row, links, L, lang, {
      copyPayload: links.copyText,
      copyLabel: L.copyText,
      toastMsg: L.toastText,
      includeNative: false
    });
    dialog.appendChild(row);

    modalBackdrop.appendChild(dialog);
    modalBackdrop.classList.remove('is-hidden');
    closeBtn.focus();
  }

  function openShare(opts) {
    opts = opts || {};
    var links = buildLinks(opts);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      return navigator.share({
        title: links.title,
        text: links.text,
        url: links.url
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        openShareModal(opts);
      });
    }
    openShareModal(opts);
    return Promise.resolve();
  }

  /* ---------------- Channel Pill Renderer ---------------- */

  function addLinkPill(parent, label, href, external) {
    var a = el('a', 'cl-share-pill', label);
    a.href = href;
    if (external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    parent.appendChild(a);
  }

  function appendChannelPills(parent, links, L, lang, cfg) {
    cfg = cfg || {};
    if (cfg.includeNative !== false && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      var nativeBtn = el('button', 'cl-share-pill is-native', L.shareNative);
      nativeBtn.type = 'button';
      nativeBtn.addEventListener('click', function () {
        openShare({ title: links.title, text: links.text, url: links.url, lang: lang });
      });
      parent.appendChild(nativeBtn);
    }

    addLinkPill(parent, 'WhatsApp', links.whatsapp, true);
    addLinkPill(parent, 'LinkedIn', links.linkedin, true);
    addLinkPill(parent, 'X', links.x, true);
    addLinkPill(parent, L.email, links.email, false);

    var copyBtn = el('button', 'cl-share-pill cl-share-copy-link', cfg.copyLabel || L.link);
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', function () {
      copyText(cfg.copyPayload || links.url, copyBtn, cfg.toastMsg || L.toastLink, lang);
    });
    parent.appendChild(copyBtn);
  }

  /* ---------------- Compact Toggle Widget & Visible Card ---------------- */

  var dropdownWidgets = [];
  var widgetCounter = 0;

  function closeOtherDropdowns(except) {
    dropdownWidgets.forEach(function (w) {
      if (w !== except && !w.menu.hidden) {
        w.menu.hidden = true;
        w.trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function createCompactWidget(opts) {
    widgetCounter += 1;
    var lang = detectLang(opts && opts.lang);
    var L = getLabels(lang);
    var links = buildLinks(opts);

    var root = el('div', 'cl-share-inline');
    var menuId = 'cl-share-menu-' + widgetCounter;
    var menu = el('div', 'cl-share-menu');
    menu.id = menuId;
    menu.hidden = true;

    appendChannelPills(menu, links, L, lang, { includeNative: true });

    var trigger = el('button', 'cl-share-trigger is-compact is-labeled');
    trigger.type = 'button';
    trigger.setAttribute('aria-label', L.aria);
    trigger.setAttribute('title', L.aria);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menuId);
    trigger.appendChild(createShareIcon());
    trigger.appendChild(el('span', 'cl-share-label', L.share));

    root.appendChild(menu);
    root.appendChild(trigger);

    var entry = { root: root, menu: menu, trigger: trigger };
    dropdownWidgets.push(entry);

    trigger.addEventListener('click', function () {
      var willOpen = menu.hidden;
      closeOtherDropdowns(entry);
      menu.hidden = !willOpen;
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    return root;
  }

  function createVisibleShareCard(opts) {
    opts = opts || {};
    var lang = detectLang(opts.lang);
    var L = getLabels(lang);
    var mode = (opts.mode && L.modes[opts.mode]) ? opts.mode : 'article';
    var modeL = L.modes[mode] || L.modes.article;
    var links = buildLinks(opts);

    var card = el('div', 'cl-share-card' + (mode === 'book' ? ' is-book' : ''));
    var copyCol = el('div', 'cl-share-card-copy');
    copyCol.appendChild(el('div', 'cl-share-card-heading', opts.heading || modeL.heading));
    var subText = opts.sub !== undefined ? opts.sub : modeL.sub;
    if (subText) {
      copyCol.appendChild(el('p', 'cl-share-card-sub', subText));
    }
    card.appendChild(copyCol);

    var actions = el('div', 'cl-share-card-actions');
    appendChannelPills(actions, links, L, lang, { includeNative: true });
    card.appendChild(actions);

    return card;
  }

  /* ---------------- Explicit [data-cl-share] Hydration ---------------- */

  function hydrateSlots(scope) {
    var root = scope || document;
    var slots = root.querySelectorAll('[data-cl-share]');
    Array.prototype.slice.call(slots).forEach(function (slot) {
      if (slot.getAttribute('data-cl-share-hydrated') === '1') return;
      slot.setAttribute('data-cl-share-hydrated', '1');

      var opts = {
        mode: slot.getAttribute('data-share-mode') || 'article',
        title: slot.getAttribute('data-share-title') || undefined,
        text: slot.getAttribute('data-share-text') || undefined,
        url: slot.getAttribute('data-share-url') || undefined,
        heading: slot.getAttribute('data-share-heading') || undefined,
        sub: slot.hasAttribute('data-share-sub') ? slot.getAttribute('data-share-sub') : undefined,
        lang: slot.getAttribute('data-share-lang') || undefined
      };

      slot.innerHTML = '';
      if (slot.getAttribute('data-share-compact') === '1') {
        slot.appendChild(createCompactWidget(opts));
      } else {
        slot.appendChild(createVisibleShareCard(opts));
      }
    });
  }

  /* ---------------- Pull-Quote 1-Click Share Enhancement ---------------- */

  function enhancePullQuotes(scope) {
    var root = scope || document;
    var nodes = root.querySelectorAll('.quote-card, .book-quotes-item, .ms-pull-quote, .mcp-prompt-quote');
    if (!nodes.length) return;

    var lang = detectLang();
    var L = getLabels(lang);
    var url = getPageUrl();
    var pageTitle = getPageTitle();

    Array.prototype.slice.call(nodes).forEach(function (node) {
      if (node.getAttribute('data-cl-quote-ready') === '1') return;
      node.setAttribute('data-cl-quote-ready', '1');

      var quoteText = '';
      var sourceText = '';

      if (node.classList.contains('quote-card')) {
        var bq = node.querySelector('blockquote');
        var src = node.querySelector('.quote-source');
        quoteText = bq ? bq.textContent : node.textContent;
        sourceText = src ? src.textContent : '';
      } else if (node.classList.contains('book-quotes-item')) {
        var em = node.querySelector('em');
        var bsrc = node.querySelector('.book-quotes-src');
        quoteText = em ? em.textContent : node.textContent;
        sourceText = bsrc ? bsrc.textContent : '';
      } else {
        var cite = node.querySelector('cite, footer, .quote-source');
        sourceText = cite ? cite.textContent : '';
        var clone = node.cloneNode(true);
        var rm = clone.querySelectorAll('cite, footer, .quote-source, .cl-quote-actions');
        Array.prototype.slice.call(rm).forEach(function (c) {
          if (c.parentNode) c.parentNode.removeChild(c);
        });
        quoteText = clone.textContent;
      }

      quoteText = String(quoteText || '').replace(/\s+/g, ' ').trim();
      sourceText = String(sourceText || '').replace(/\s+/g, ' ').replace(/^\(|\)$/g, '').trim();
      if (!quoteText || quoteText.length < 12) return;

      var isBookQuote = node.classList.contains('quote-card') || node.classList.contains('book-quotes-item');
      var attribution = isBookQuote
        ? ('The Number on the Wall' + (sourceText ? ' (' + sourceText + ')' : '') + ', Carlos Lucas')
        : (sourceText ? (sourceText + ' - ' + pageTitle) : pageTitle);

      var formatted = quoteText + ' - ' + attribution;

      var bar = el('span', 'cl-quote-actions');

      var copyBtn = el('button', 'cl-quote-btn', L.copyQuote);
      copyBtn.type = 'button';
      copyBtn.addEventListener('click', function () {
        copyText(formatted + ' ' + url, copyBtn, L.toastQuote, lang);
      });
      bar.appendChild(copyBtn);

      var shareBtn = el('button', 'cl-quote-btn is-share', L.shareQuote);
      shareBtn.type = 'button';
      shareBtn.addEventListener('click', function () {
        openShare({
          title: isBookQuote ? 'The Number on the Wall | Carlos Lucas' : pageTitle,
          text: formatted,
          url: url,
          lang: lang,
          mode: isBookQuote ? 'book' : 'article'
        });
      });
      bar.appendChild(shareBtn);

      node.appendChild(bar);
    });
  }

  /* ---------------- Auto Article Injection (body.page-article) ---------------- */

  function isInsideCollapsedOrSection(elNode, root, skipCdSection) {
    var cur = elNode.parentNode;
    while (cur && cur !== root) {
      if (cur.tagName === 'DETAILS' && !cur.hasAttribute('open')) {
        return true;
      }
      if (skipCdSection && cur.classList && cur.classList.contains('cd-section')) {
        return true;
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function findBottomLandmark(root) {
    var rules = [
      { sel: '.book-closing', skipCdSection: false },
      { sel: 'aside.index-card', skipCdSection: false },
      { sel: '.cd-fineprint', skipCdSection: false },
      { sel: '.author-bridge', skipCdSection: false },
      { sel: '.article-footer-nav', skipCdSection: false },
      { sel: '.hub-chip-row', skipCdSection: true }
    ];

    for (var r = 0; r < rules.length; r++) {
      var nodes = root.querySelectorAll(rules[r].sel);
      for (var n = 0; n < nodes.length; n++) {
        if (!isInsideCollapsedOrSection(nodes[n], root, rules[r].skipCdSection)) {
          return nodes[n];
        }
      }
    }

    var directChildren = Array.prototype.slice.call(root.children);
    for (var i = directChildren.length - 1; i >= 0; i--) {
      if (directChildren[i].tagName === 'ASIDE' && !directChildren[i].classList.contains('story-aside')) {
        return directChildren[i];
      }
    }
    return null;
  }

  function enhanceArticlePage() {
    var body = document.body;
    if (!body || !body.classList.contains('page-article')) return;

    var article = document.querySelector('main article');
    if (!article || article.getAttribute('data-cl-share-ready') === '1') return;
    article.setAttribute('data-cl-share-ready', '1');

    var isCertDir = body.classList.contains('cd-page');
    var mode = isCertDir ? 'hub' : 'article';
    var opts = { mode: mode };

    // Top placement beside .article-meta / inside .article-meta-bar
    var metaBar = article.querySelector('.article-meta-bar');
    var metaEl = article.querySelector('.article-meta');
    if (metaBar) {
      var extras = [];
      Array.prototype.slice.call(metaBar.children).forEach(function (child) {
        if (!child.classList || !child.classList.contains('article-meta')) {
          extras.push(child);
        }
      });
      var actions = el('div', 'cl-meta-actions');
      extras.forEach(function (node) { actions.appendChild(node); });
      actions.appendChild(createCompactWidget(opts));
      metaBar.appendChild(actions);
    } else if (metaEl && metaEl.parentNode) {
      var row = el('div', 'cl-meta-share-row');
      metaEl.parentNode.insertBefore(row, metaEl);
      row.appendChild(metaEl);
      row.appendChild(createCompactWidget(opts));
    }

    // Bottom placement: always-visible high-action share card before closing landmark
    if (!article.querySelector('[data-cl-share]:not([data-share-compact="1"])')) {
      var bottomWrap = el('div', 'cl-share-bar');
      bottomWrap.appendChild(createVisibleShareCard(opts));
      var bottomAnchor = findBottomLandmark(article);
      if (bottomAnchor && bottomAnchor.parentNode) {
        bottomAnchor.parentNode.insertBefore(bottomWrap, bottomAnchor);
      } else {
        article.appendChild(bottomWrap);
      }
    }
  }

  /* ---------------- Global Dismiss Handlers ---------------- */

  document.addEventListener('click', function (ev) {
    var inside = dropdownWidgets.some(function (w) {
      return w.root.contains(ev.target);
    });
    if (!inside) closeOtherDropdowns(null);
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if (modalBackdrop && !modalBackdrop.classList.contains('is-hidden')) {
      closeShareModal();
      return;
    }
    dropdownWidgets.forEach(function (w) {
      if (!w.menu.hidden) {
        w.menu.hidden = true;
        w.trigger.setAttribute('aria-expanded', 'false');
        w.trigger.focus();
      }
    });
  });

  /* ---------------- Public API + Init ---------------- */

  window.clShare = {
    open: openShare,
    copy: function (text, triggerEl, customToast, lang) {
      copyText(text, triggerEl, customToast, lang);
    },
    buildLinks: buildLinks,
    hydrate: function (scope) {
      hydrateSlots(scope);
      enhancePullQuotes(scope);
    }
  };

  function init() {
    hydrateSlots(document);
    enhanceArticlePage();
    enhancePullQuotes(document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
