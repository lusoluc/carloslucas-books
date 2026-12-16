(function () {
  'use strict';

  var body = document.body;
  if (!body || !body.classList.contains('page-article')) return;

  var article = document.querySelector('main article');
  if (!article || article.getAttribute('data-cl-share-ready') === '1') return;
  article.setAttribute('data-cl-share-ready', '1');

  var langCode = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var LABELS = {
    de: { aria: 'Artikel teilen', email: 'E-Mail', link: 'Link', copied: 'Kopiert \u2713' },
    en: { aria: 'Share article', email: 'Email', link: 'Link', copied: 'Copied \u2713' },
    es: { aria: 'Compartir art\u00edculo', email: 'Correo', link: 'Enlace', copied: 'Copiado \u2713' },
    pt: { aria: 'Partilhar artigo', email: 'E-mail', link: 'Liga\u00e7\u00e3o', copied: 'Copiado \u2713' },
    lt: { aria: 'Dalintis straipsniu', email: 'El. pa\u0161tas', link: 'Nuoroda', copied: 'Nukopijuota \u2713' }
  };
  var L = LABELS[langCode] || LABELS.en;

  var canonicalEl = document.querySelector('link[rel="canonical"]');
  var pageUrl = (canonicalEl && canonicalEl.getAttribute('href')) || window.location.href.split('#')[0];
  var h1El = article.querySelector('h1');
  var pageTitle = (h1El && h1El.textContent ? h1El.textContent : document.title).replace(/\s+/g, ' ').trim();

  var encUrl = encodeURIComponent(pageUrl);
  var encTitle = encodeURIComponent(pageTitle);
  var encWa = encodeURIComponent(pageTitle + ' ' + pageUrl);

  var widgets = [];

  function el(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function addLink(parent, label, href, external) {
    var a = el('a', 'cl-share-pill');
    a.href = href;
    a.textContent = label;
    if (external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    parent.appendChild(a);
  }

  function closeOthers(except) {
    widgets.forEach(function (w) {
      if (w !== except && !w.menu.hidden) {
        w.menu.hidden = true;
        w.trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function copyUrl(btn) {
    function markDone() {
      btn.textContent = L.copied;
      btn.classList.add('is-copied');
      window.setTimeout(function () {
        btn.textContent = L.link;
        btn.classList.remove('is-copied');
      }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pageUrl).then(markDone).catch(markDone);
    } else {
      var ta = document.createElement('textarea');
      ta.value = pageUrl;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      markDone();
    }
  }

  function createWidget(slot, compact) {
    var root = el('div', compact ? 'cl-share-inline' : 'cl-share-bar');
    var menuId = 'cl-share-menu-' + slot;
    var menu = el('div', 'cl-share-menu');
    menu.id = menuId;
    menu.hidden = true;

    addLink(menu, 'LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encUrl, true);
    addLink(menu, 'X', 'https://x.com/intent/tweet?url=' + encUrl + '&text=' + encTitle, true);
    addLink(menu, 'WhatsApp', 'https://wa.me/?text=' + encWa, true);
    addLink(menu, L.email, 'mailto:?subject=' + encTitle + '&body=' + encUrl, false);

    var copyBtn = el('button', 'cl-share-pill cl-share-copy-link');
    copyBtn.type = 'button';
    copyBtn.textContent = L.link;
    copyBtn.addEventListener('click', function () {
      copyUrl(copyBtn);
    });
    menu.appendChild(copyBtn);

    var trigger = el('button', compact ? 'cl-share-trigger is-compact' : 'cl-share-trigger');
    trigger.type = 'button';
    trigger.setAttribute('aria-label', L.aria);
    trigger.setAttribute('title', L.aria);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menuId);

    var icon = el('span', 'cl-share-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.appendChild(el('span', 'cl-share-dot is-l'));
    icon.appendChild(el('span', 'cl-share-dot is-tr'));
    icon.appendChild(el('span', 'cl-share-dot is-br'));
    trigger.appendChild(icon);

    root.appendChild(menu);
    root.appendChild(trigger);

    var entry = { root: root, menu: menu, trigger: trigger };
    widgets.push(entry);

    trigger.addEventListener('click', function () {
      var willOpen = menu.hidden;
      closeOthers(entry);
      menu.hidden = !willOpen;
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    return root;
  }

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
    actions.appendChild(createWidget('top', true));
    metaBar.appendChild(actions);
  } else if (metaEl && metaEl.parentNode) {
    var row = el('div', 'cl-meta-share-row');
    metaEl.parentNode.insertBefore(row, metaEl);
    row.appendChild(metaEl);
    row.appendChild(createWidget('top', true));
  }

  function findVisibleLandmark(root, selectors) {
    for (var s = 0; s < selectors.length; s++) {
      var nodes = root.querySelectorAll(selectors[s]);
      for (var n = 0; n < nodes.length; n++) {
        var elNode = nodes[n];
        var insideDetails = false;
        var cur = elNode.parentNode;
        while (cur && cur !== root) {
          if (cur.tagName === 'DETAILS') {
            insideDetails = true;
            break;
          }
          cur = cur.parentNode;
        }
        if (!insideDetails) {
          return elNode;
        }
      }
    }
    return null;
  }

  // Bottom placement before closing landmark inside article (never inside collapsed <details>)
  var bottomAnchor = findVisibleLandmark(article, [
    '.hub-chip-row',
    '.book-closing',
    '.author-bridge',
    '.article-footer-nav'
  ]);

  if (!bottomAnchor) {
    var directChildren = Array.prototype.slice.call(article.children);
    for (var i = directChildren.length - 1; i >= 0; i--) {
      if (directChildren[i].tagName === 'ASIDE') {
        bottomAnchor = directChildren[i];
        break;
      }
    }
  }

  var bottomWidget = createWidget('bottom', false);
  if (bottomAnchor && bottomAnchor.parentNode) {
    bottomAnchor.parentNode.insertBefore(bottomWidget, bottomAnchor);
  } else {
    article.appendChild(bottomWidget);
  }

  document.addEventListener('click', function (ev) {
    var inside = widgets.some(function (w) {
      return w.root.contains(ev.target);
    });
    if (!inside) closeOthers(null);
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    widgets.forEach(function (w) {
      if (!w.menu.hidden) {
        w.menu.hidden = true;
        w.trigger.setAttribute('aria-expanded', 'false');
        w.trigger.focus();
      }
    });
  });
})();
