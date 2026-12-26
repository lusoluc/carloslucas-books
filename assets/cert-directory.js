/* ==========================================================================
   Global Scrum Certification Directory & Side-by-Side Comparison JS
   Zero cookies, zero query-param mutation (hash state only: #compare= / #provider=).
   Works cleanly on both the 5 Hub pages and 85 Country Guide pages.
   ========================================================================== */
(function () {
  'use strict';

  var cfgEl = document.getElementById('cd-ui-config');
  if (!cfgEl) return;

  var CFG = null;
  try {
    CFG = JSON.parse(cfgEl.textContent || '{}');
  } catch (_) {
    return;
  }

  var L = CFG.labels || {};
  var lang = CFG.lang || 'en';
  var hubApp = document.getElementById('cd-hub-app');
  var countryApp = document.getElementById('cd-country-app');
  if (!hubApp && !countryApp) return;

  var MAX_COMPARE = 3;
  var BATCH_SIZE = 24;
  var providers = null;
  var providerMap = Object.create(null);
  var loadingPromise = null;
  var visibleLimit = BATCH_SIZE;
  var quickFilter = 'all';
  var compareIds = [];
  var lastFocusedEl = null;

  function normText(s) {
    var txt = String(s || '').toLowerCase();
    if (txt.normalize) {
      txt = txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return txt.replace(/\u00df/g, 'ss').replace(/[^a-z0-9+.#]+/g, ' ').trim();
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function hostFromUrl(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch (_) {
      return String(url || '').replace(/^https?:\/\/(www\.)?/i, '').split('/')[0];
    }
  }

  function telHref(phone) {
    return 'tel:' + String(phone || '').replace(/[^+\d]/g, '');
  }

  function loadData() {
    if (providers) return Promise.resolve(providers);
    if (loadingPromise) return loadingPromise;
    loadingPromise = fetch(CFG.jsonUrl, { credentials: 'omit' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (list) {
        providers = Array.isArray(list) ? list : [];
        providerMap = Object.create(null);
        providers.forEach(function (p) {
          var cNames = (p.countries || []).map(function (c) {
            return (L.countryNames && L.countryNames[c]) || c;
          }).join(' ');
          p._search = normText([
            p.name,
            p.id,
            p.address,
            p.phone || '',
            p.primaryCountry,
            cNames,
            (p.certs || []).join(' '),
            (p.schemes || []).join(' '),
            p.summary || '',
            p.price || ''
          ].join(' '));
          providerMap[p.id] = p;
        });
        return providers;
      });
    return loadingPromise;
  }

  /* ---------------- Hash State (#compare=a,b,c / #provider=slug) ---------------- */

  function parseHash() {
    var raw = (window.location.hash || '').replace(/^#/, '');
    if (!raw) return { compare: [], provider: '' };
    var out = { compare: [], provider: '' };
    raw.split('&').forEach(function (part) {
      var idx = part.indexOf('=');
      if (idx === -1) return;
      var k = part.slice(0, idx).toLowerCase();
      var v = decodeURIComponent(part.slice(idx + 1));
      if (k === 'compare') {
        out.compare = v.split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, MAX_COMPARE);
      } else if (k === 'provider') {
        out.provider = v.trim();
      }
    });
    return out;
  }

  function setHashString(newHash) {
    var base = window.location.pathname + window.location.search;
    try {
      window.history.replaceState({}, '', newHash ? (base + '#' + newHash) : base);
    } catch (_) {
      window.location.hash = newHash || '';
    }
  }

  /* ---------------- Share Helper & Compact Labeled Share Widget ---------------- */

  function copyWithFallback(payload, btn, doneLabel) {
    if (window.clShare && typeof window.clShare.copy === 'function') {
      window.clShare.copy(payload, btn, doneLabel, lang);
      return;
    }
    var orig = btn ? btn.textContent : '';
    function done() {
      if (!btn) return;
      btn.textContent = doneLabel || L.shareCopied || 'Copied \u2713';
      btn.classList.add('is-copied');
      window.setTimeout(function () {
        btn.textContent = orig;
        btn.classList.remove('is-copied');
      }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(done).catch(done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = payload;
      ta.className = 'skip-link';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      done();
    }
  }

  function buildComparisonSummary(cols, shareUrl) {
    var lines = [(L.compareModalTitle || 'Side-by-Side Comparison') + ': ' + cols.map(function (c) { return c.name; }).join(' vs. ')];
    cols.forEach(function (c) {
      var price = c.price || ((L.tiers && L.tiers[c.tier]) || c.tier || '-');
      var validity = c.renewalText || ((L.renewals && L.renewals[c.renewal]) || c.renewal || '-');
      var funding = (c.schemes && c.schemes.length) ? c.schemes.slice(0, 2).join(', ') : (L.fundingNone || '-');
      lines.push('- ' + c.name + ' | ' + price + ' | ' + validity + ' | ' + funding);
    });
    lines.push(shareUrl);
    return lines.join('\n');
  }

  function buildShareWidget(shareTitleText, targetUrlOverride, summaryTextOverride) {
    var wrap = el('div', 'cl-share-inline');
    var menuId = 'cd-share-menu-' + Math.random().toString(36).slice(2, 8);
    var menu = el('div', 'cl-share-menu');
    menu.id = menuId;
    menu.hidden = true;

    var shareUrl = targetUrlOverride || window.location.href;
    var shareTitle = shareTitleText || document.title;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      var nativeBtn = el('button', 'cl-share-pill is-native', (L.shareLabel || 'Share') + '...');
      nativeBtn.type = 'button';
      nativeBtn.addEventListener('click', function () {
        navigator.share({
          title: shareTitle,
          text: summaryTextOverride || shareTitle,
          url: shareUrl
        }).catch(function () {});
      });
      menu.appendChild(nativeBtn);
    }

    function makeShareLink(label, href, isExternal) {
      var a = el('a', 'cl-share-pill', label);
      a.href = href;
      if (isExternal) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      menu.appendChild(a);
    }

    makeShareLink('WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(shareTitle + ' ' + shareUrl), true);
    makeShareLink('LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(shareUrl), true);
    makeShareLink('X', 'https://x.com/intent/tweet?url=' + encodeURIComponent(shareUrl) + '&text=' + encodeURIComponent(shareTitle), true);
    makeShareLink(
      L.shareEmail || 'Email',
      'mailto:?subject=' + encodeURIComponent(shareTitle) + '&body=' + encodeURIComponent((summaryTextOverride || (shareTitle + '\n\n' + shareUrl))),
      false
    );

    if (summaryTextOverride) {
      var sumBtn = el('button', 'cl-share-pill', L.copySummary || 'Copy summary');
      sumBtn.type = 'button';
      sumBtn.addEventListener('click', function () {
        copyWithFallback(summaryTextOverride, sumBtn, L.summaryCopied || L.shareCopied || 'Copied \u2713');
      });
      menu.appendChild(sumBtn);
    }

    var copyBtn = el('button', 'cl-share-pill cl-share-copy-link', L.shareLink || 'Copy link');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', function () {
      copyWithFallback(shareUrl, copyBtn, L.shareCopied || 'Copied \u2713');
    });
    menu.appendChild(copyBtn);

    var trigger = el('button', 'cl-share-trigger is-compact is-labeled');
    trigger.type = 'button';
    trigger.setAttribute('aria-label', L.shareAria || 'Share');
    trigger.setAttribute('title', L.shareAria || 'Share');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menuId);

    var icon = el('span', 'cl-share-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.appendChild(el('span', 'cl-share-dot is-l'));
    icon.appendChild(el('span', 'cl-share-dot is-tr'));
    icon.appendChild(el('span', 'cl-share-dot is-br'));
    trigger.appendChild(icon);
    trigger.appendChild(el('span', 'cl-share-label', L.shareLabel || 'Share'));

    trigger.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var open = menu.hidden;
      menu.hidden = !open;
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    wrap.appendChild(menu);
    wrap.appendChild(trigger);
    return wrap;
  }

  /* ---------------- Sticky Compare Dock & Modal ---------------- */

  var dockEl = document.getElementById('cd-compare-dock');
  var dockItemsEl = document.getElementById('cd-dock-items');
  var dockOpenBtn = document.getElementById('cd-dock-open');
  var dockShareBtn = document.getElementById('cd-dock-share');
  var dockClearBtn = document.getElementById('cd-dock-clear');

  var modalBackdrop = document.getElementById('cd-modal-backdrop');
  var modalTitle = document.getElementById('cd-modal-title');
  var modalTools = document.getElementById('cd-modal-tools');
  var modalBody = document.getElementById('cd-modal-body');
  var modalClose = document.getElementById('cd-modal-close');

  function getCompareShareUrl(ids) {
    var hashStr = 'compare=' + ids.map(encodeURIComponent).join(',');
    return CFG.hubAbsoluteUrl
      ? (CFG.hubAbsoluteUrl + '#' + hashStr)
      : (window.location.origin + (CFG.hubPath || window.location.pathname) + '#' + hashStr);
  }

  function syncCompareUI() {
    document.querySelectorAll('.cd-compare-toggle').forEach(function (btn) {
      var id = btn.getAttribute('data-id');
      var active = compareIds.indexOf(id) !== -1;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? (L.compareAdded || 'In comparison') : (L.compareAdd || 'Compare');
      var card = btn.closest('.cd-card');
      if (card) card.classList.toggle('is-selected', active);
    });

    if (dockEl && dockItemsEl) {
      dockEl.classList.toggle('is-hidden', compareIds.length === 0);
      dockItemsEl.innerHTML = '';
      var lbl = el('span', 'cd-dock-label', (L.compareSelected || 'Selected') + ' (' + compareIds.length + '/' + MAX_COMPARE + '):');
      dockItemsEl.appendChild(lbl);
      compareIds.forEach(function (id) {
        var p = providerMap[id];
        var labelText = p ? p.name : id;
        var chip = el('span', 'cd-dock-chip', labelText);
        var rm = el('button', 'cd-dock-remove', '\u00d7');
        rm.type = 'button';
        rm.setAttribute('aria-label', (L.remove || 'Remove') + ' ' + labelText);
        rm.addEventListener('click', function () {
          toggleCompare(id);
        });
        chip.appendChild(rm);
        dockItemsEl.appendChild(chip);
      });
      if (dockOpenBtn) {
        dockOpenBtn.textContent = (L.compareNow || 'Compare now') + ' (' + compareIds.length + ')';
        dockOpenBtn.disabled = compareIds.length === 0;
      }
      if (dockShareBtn) {
        dockShareBtn.disabled = compareIds.length === 0;
      }
    }
  }

  function toggleCompare(id) {
    var idx = compareIds.indexOf(id);
    if (idx !== -1) {
      compareIds.splice(idx, 1);
    } else {
      if (compareIds.length >= MAX_COMPARE) {
        compareIds.shift();
      }
      compareIds.push(id);
    }
    syncCompareUI();
    if (!modalBackdrop || modalBackdrop.classList.contains('is-hidden')) {
      setHashString(compareIds.length ? ('compare=' + compareIds.map(encodeURIComponent).join(',')) : '');
    }
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.add('is-hidden');
    if (modalTools) modalTools.innerHTML = '';
    if (modalBody) modalBody.innerHTML = '';
    setHashString(compareIds.length ? ('compare=' + compareIds.map(encodeURIComponent).join(',')) : '');
    if (lastFocusedEl && lastFocusedEl.focus) {
      try { lastFocusedEl.focus(); } catch (_) {}
    }
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', function (ev) {
      if (ev.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var openShareMenu = document.querySelector('.cd-modal-tools .cl-share-menu:not([hidden])');
    if (openShareMenu) {
      openShareMenu.hidden = true;
      var trg = openShareMenu.parentNode && openShareMenu.parentNode.querySelector('.cl-share-trigger');
      if (trg) {
        trg.setAttribute('aria-expanded', 'false');
        trg.focus();
      }
      return;
    }
    if (modalBackdrop && !modalBackdrop.classList.contains('is-hidden')) {
      closeModal();
    }
  });

  function formatReviewText(p) {
    var r = p.reviews || {};
    var parts = [];
    if (r.tp) {
      if (r.tp.status === 'warning') {
        parts.push((L.tpLabel || 'Trustpilot') + ': ' + (L.tpWarnShort || 'Score restricted (integrity notice)'));
      } else if (r.tp.score) {
        parts.push((L.tpLabel || 'Trustpilot') + ' ' + r.tp.score + ' / 5 (' + (r.tp.count || '') + ')');
      }
    }
    if (r.gg && r.gg.score) {
      parts.push('Google ' + r.gg.score + ' / 5' + (r.gg.count ? ' (' + r.gg.count + ')' : ''));
    }
    if (r.yp && r.yp.score) {
      parts.push('Yelp ' + r.yp.score + ' / 5');
    }
    if (!parts.length) {
      parts.push(L.noDirectRating || 'See provider / partner course pages');
    }
    return parts.join(' \u00b7 ') + ' (' + (L.asOf || 'Status') + ': ' + (r.date || '2026-12') + ')';
  }

  function renderProfileModal(id) {
    loadData().then(function () {
      var p = providerMap[id];
      if (!p || !modalBackdrop || !modalBody) return;
      lastFocusedEl = document.activeElement;
      modalTitle.textContent = p.name;
      setHashString('provider=' + encodeURIComponent(p.id));

      var profileShareUrl = window.location.href;
      modalTools.innerHTML = '';
      modalTools.appendChild(buildShareWidget(p.name, profileShareUrl));
      var cmpBtn = el('button', 'cd-btn-secondary', compareIds.indexOf(p.id) !== -1 ? (L.compareAdded || 'In comparison') : (L.compareAdd || 'Compare'));
      cmpBtn.type = 'button';
      cmpBtn.addEventListener('click', function () {
        toggleCompare(p.id);
        cmpBtn.textContent = compareIds.indexOf(p.id) !== -1 ? (L.compareAdded || 'In comparison') : (L.compareAdd || 'Compare');
      });
      modalTools.appendChild(cmpBtn);

      modalBody.innerHTML = '';
      if (p.summary) {
        modalBody.appendChild(el('p', 'cd-card-summary', p.summary));
      }

      var dl = el('dl', 'cd-nap-dl');
      function addRow(dtLabel, valueNodeOrStr) {
        var row = el('div', 'cd-nap-row');
        row.appendChild(el('dt', '', dtLabel));
        var dd = el('dd', '');
        if (typeof valueNodeOrStr === 'string') {
          dd.textContent = valueNodeOrStr;
        } else if (valueNodeOrStr) {
          dd.appendChild(valueNodeOrStr);
        }
        row.appendChild(dd);
        dl.appendChild(row);
      }

      var typeMap = L.types || {};
      var countryName = (L.countryNames && L.countryNames[p.primaryCountry]) || p.primaryCountry;
      addRow(L.colType || 'Type', (typeMap[p.type] || p.type) + (p.foundedLabel ? (' \u00b7 ' + (L.foundedPrefix || 'Since ') + p.foundedLabel) : ''));
      addRow(L.colCountry || 'Country', countryName + ' (' + (p.languages || []).join(', ').toUpperCase() + ')');
      addRow(L.colAddress || 'Address', p.address);

      if (p.phone) {
        var phoneWrap = document.createDocumentFragment();
        var aTel = el('a', '', p.phone);
        aTel.href = telHref(p.phone);
        phoneWrap.appendChild(aTel);
        if (p.phoneNote) phoneWrap.appendChild(document.createTextNode(' (' + p.phoneNote + ')'));
        addRow(L.colPhone || 'Phone', phoneWrap);
      } else {
        addRow(L.colPhone || 'Phone', p.phoneNote || (L.onlineSupport || 'Online contact form'));
      }

      var webLink = el('a', '', p.website);
      webLink.href = p.website;
      webLink.target = '_blank';
      webLink.rel = 'noopener noreferrer';
      addRow(L.colWebsite || 'Website', webLink);
      addRow(L.colCerts || 'Tracks', (p.certs || []).join(', '));
      addRow(L.colPrice || 'Cost', p.price || ((L.tiers && L.tiers[p.tier]) || p.tier));
      addRow(L.colFunding || 'Funding', (p.schemes && p.schemes.length) ? p.schemes.join('; ') : (L.fundingNone || 'No direct public grant listed'));
      addRow(L.colRenewal || 'Validity', p.renewalText || ((L.renewals && L.renewals[p.renewal]) || p.renewal));
      addRow(L.colReviews || 'Reviews', formatReviewText(p));
      modalBody.appendChild(dl);

      if (p.reviews && p.reviews.tp && p.reviews.tp.note) {
        var noteBox = el('div', 'cd-funding-callout', p.reviews.tp.note);
        modalBody.appendChild(noteBox);
      }

      if (p.highlights && p.highlights.length) {
        modalBody.appendChild(el('h3', '', L.highlightsHeading || 'Key Strengths'));
        var ul = el('ul', 'cd-drawer-list');
        p.highlights.forEach(function (h) { ul.appendChild(el('li', '', h)); });
        modalBody.appendChild(ul);
      }

      var r = p.reviews || {};
      if ((r.praised && r.praised.length) || (r.criticised && r.criticised.length)) {
        var pcGrid = el('div', 'cd-pros-cons');
        if (r.praised && r.praised.length) {
          var pb = el('div', 'cd-pros-box');
          pb.appendChild(el('h3', '', L.praisedHeading || 'Frequently praised'));
          var pul = el('ul', '');
          r.praised.forEach(function (item) { pul.appendChild(el('li', '', item)); });
          pb.appendChild(pul);
          pcGrid.appendChild(pb);
        }
        if (r.criticised && r.criticised.length) {
          var cb = el('div', 'cd-cons-box');
          cb.appendChild(el('h3', '', L.criticisedHeading || 'Frequently criticised'));
          var cul = el('ul', '');
          r.criticised.forEach(function (item) { cul.appendChild(el('li', '', item)); });
          cb.appendChild(cul);
          pcGrid.appendChild(cb);
        }
        modalBody.appendChild(pcGrid);
      }

      var footActions = el('div', 'cd-status-actions');
      var outBtn = el('a', 'cd-btn-primary', (L.visitWebsite || 'Official website') + ' \u2197');
      outBtn.href = p.website;
      outBtn.target = '_blank';
      outBtn.rel = 'noopener noreferrer';
      footActions.appendChild(outBtn);

      if (p.flagship && CFG.hubPath) {
        var fullBtn = el('a', 'cd-btn-secondary', L.openFullProfile || 'Full provider guide \u2192');
        fullBtn.href = CFG.hubPath + p.id + '/';
        footActions.appendChild(fullBtn);
      }
      if (r.tp && r.tp.url) {
        var tpBtn = el('a', 'cd-btn-secondary', 'Trustpilot \u2197');
        tpBtn.href = r.tp.url;
        tpBtn.target = '_blank';
        tpBtn.rel = 'noopener noreferrer';
        footActions.appendChild(tpBtn);
      }
      if (r.gg && r.gg.searchUrl) {
        var ggBtn = el('a', 'cd-btn-secondary', 'Google \u2197');
        ggBtn.href = r.gg.searchUrl;
        ggBtn.target = '_blank';
        ggBtn.rel = 'noopener noreferrer';
        footActions.appendChild(ggBtn);
      }
      modalBody.appendChild(el('div', 'cd-status-bar')).appendChild(footActions);

      modalBackdrop.classList.remove('is-hidden');
      if (modalClose) modalClose.focus();
    });
  }

  function openCompareModal(idsToShow) {
    var listIds = (idsToShow && idsToShow.length ? idsToShow : compareIds).slice(0, MAX_COMPARE);
    if (!listIds.length) return;
    loadData().then(function () {
      var cols = listIds.map(function (id) { return providerMap[id]; }).filter(Boolean);
      if (!cols.length || !modalBackdrop || !modalBody) return;
      lastFocusedEl = document.activeElement;
      compareIds = cols.map(function (c) { return c.id; });
      syncCompareUI();

      var hashStr = 'compare=' + compareIds.map(encodeURIComponent).join(',');
      setHashString(hashStr);

      var shareUrl = getCompareShareUrl(compareIds);
      var shareTitle = (L.compareModalTitle || 'Side-by-Side Comparison') + ': ' + cols.map(function (c) { return c.name; }).join(' vs. ');
      var summaryText = buildComparisonSummary(cols, shareUrl);

      modalTitle.textContent = L.compareModalTitle || 'Side-by-Side Comparison';
      modalTools.innerHTML = '';
      modalTools.appendChild(buildShareWidget(shareTitle, shareUrl, summaryText));

      if (!hubApp && CFG.hubPath) {
        var hubLink = el('a', 'cd-btn-secondary', L.openCompareHub || L.openCompareOnHub || 'Edit comparison in directory \u2192');
        hubLink.href = CFG.hubPath + '#' + hashStr;
        modalTools.appendChild(hubLink);
      }

      modalBody.innerHTML = '';
      var scrollWrap = el('div', 'cd-compare-scroll');
      var table = el('table', 'cd-compare-table');
      var thead = el('thead', '');
      var headTr = el('tr', '');
      headTr.appendChild(el('th', '', L.criterion || 'Criterion'));
      cols.forEach(function (c) {
        var th = el('th', '');
        th.appendChild(el('div', '', c.name));
        var rmBtn = el('button', 'cd-btn-secondary', L.remove || 'Remove');
        rmBtn.type = 'button';
        rmBtn.addEventListener('click', function () {
          compareIds = compareIds.filter(function (x) { return x !== c.id; });
          syncCompareUI();
          if (compareIds.length === 0) {
            closeModal();
          } else {
            openCompareModal(compareIds);
          }
        });
        th.appendChild(rmBtn);
        headTr.appendChild(th);
      });
      thead.appendChild(headTr);
      table.appendChild(thead);

      var tbody = el('tbody', '');
      function addCompareRow(label, renderCellFn) {
        var tr = el('tr', '');
        tr.appendChild(el('th', '', label));
        cols.forEach(function (c) {
          var td = el('td', '');
          renderCellFn(c, td);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      }

      addCompareRow(L.colType || 'Type', function (c, td) {
        td.textContent = (L.types && L.types[c.type]) || c.type;
      });
      addCompareRow(L.colFounded || 'Founded', function (c, td) {
        td.textContent = c.foundedLabel || '-';
      });
      addCompareRow(L.colCountry || 'Market & Languages', function (c, td) {
        var cn = (L.countryNames && L.countryNames[c.primaryCountry]) || c.primaryCountry;
        td.textContent = cn + ' \u00b7 ' + (c.languages || []).join(', ').toUpperCase();
      });
      addCompareRow(L.colAddress || 'Address', function (c, td) {
        td.textContent = c.address;
      });
      addCompareRow(L.colPhone || 'Phone', function (c, td) {
        if (c.phone) {
          var a = el('a', '', c.phone);
          a.href = telHref(c.phone);
          td.appendChild(a);
        } else {
          td.textContent = c.phoneNote || (L.onlineSupport || 'Online contact form');
        }
      });
      addCompareRow(L.colWebsite || 'Website', function (c, td) {
        var a = el('a', '', hostFromUrl(c.website) + ' \u2197');
        a.href = c.website;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        td.appendChild(a);
      });
      addCompareRow(L.colCerts || 'Certifications', function (c, td) {
        td.textContent = (c.certs || []).join(', ');
      });
      addCompareRow(L.colPrice || 'Costs & Free Track', function (c, td) {
        td.textContent = c.price || ((L.tiers && L.tiers[c.tier]) || c.tier);
      });
      addCompareRow(L.colFunding || 'Public Funding', function (c, td) {
        td.textContent = (c.schemes && c.schemes.length) ? c.schemes.join('; ') : (L.fundingNone || 'No');
      });
      addCompareRow(L.colRenewal || 'Validity / Renewal', function (c, td) {
        td.textContent = c.renewalText || ((L.renewals && L.renewals[c.renewal]) || c.renewal);
      });
      addCompareRow(L.colReviews || 'Reviews', function (c, td) {
        td.textContent = formatReviewText(c);
        if (c.reviews && c.reviews.tp && c.reviews.tp.note) {
          td.appendChild(el('p', 'cd-platform-note', c.reviews.tp.note));
        }
      });
      addCompareRow(L.praisedHeading || 'Frequently praised', function (c, td) {
        var arr = (c.reviews && c.reviews.praised) || [];
        if (!arr.length) { td.textContent = '-'; return; }
        var ul = el('ul', 'cd-compare-list');
        arr.forEach(function (x) { ul.appendChild(el('li', '', x)); });
        td.appendChild(ul);
      });
      addCompareRow(L.criticisedHeading || 'Frequently criticised', function (c, td) {
        var arr = (c.reviews && c.reviews.criticised) || [];
        if (!arr.length) { td.textContent = '-'; return; }
        var ul = el('ul', 'cd-compare-list');
        arr.forEach(function (x) { ul.appendChild(el('li', '', x)); });
        td.appendChild(ul);
      });

      table.appendChild(tbody);
      scrollWrap.appendChild(table);
      modalBody.appendChild(scrollWrap);
      modalBackdrop.classList.remove('is-hidden');
      if (modalClose) modalClose.focus();
    });
  }

  if (dockOpenBtn) {
    dockOpenBtn.addEventListener('click', function () {
      openCompareModal(compareIds);
    });
  }
  if (dockShareBtn) {
    dockShareBtn.addEventListener('click', function () {
      if (!compareIds.length) return;
      loadData().then(function () {
        var cols = compareIds.map(function (id) { return providerMap[id]; }).filter(Boolean);
        var shareUrl = getCompareShareUrl(compareIds);
        var shareTitle = (L.compareModalTitle || 'Side-by-Side Comparison') + ': ' + cols.map(function (c) { return c.name; }).join(' vs. ');
        var summaryText = buildComparisonSummary(cols, shareUrl);
        if (window.clShare && typeof window.clShare.open === 'function') {
          window.clShare.open({
            title: shareTitle,
            text: summaryText,
            url: shareUrl,
            lang: lang,
            mode: 'hub'
          });
        } else {
          copyWithFallback(shareUrl, dockShareBtn, L.shareCopied || 'Copied \u2713');
        }
      });
    });
  }
  if (dockClearBtn) {
    dockClearBtn.addEventListener('click', function () {
      compareIds = [];
      syncCompareUI();
      setHashString('');
    });
  }

  /* ---------------- Hub Interactive Explorer ---------------- */

  if (hubApp) {
    var gridEl = document.getElementById('cd-grid');
    var countEl = document.getElementById('cd-status-count');
    var emptyEl = document.getElementById('cd-empty');
    var loadMoreBtn = document.getElementById('cd-load-more');
    var showAllBtn = document.getElementById('cd-show-all');
    var searchInput = document.getElementById('cd-search');
    var countrySel = document.getElementById('cd-country');
    var typeSel = document.getElementById('cd-type');
    var langSel = document.getElementById('cd-lang');
    var tierSel = document.getElementById('cd-tier');
    var fundingSel = document.getElementById('cd-funding');
    var renewalSel = document.getElementById('cd-renewal');
    var resetBtn = document.getElementById('cd-reset');
    var emptyResetBtn = document.getElementById('cd-empty-reset');
    var pillBtns = Array.prototype.slice.call(document.querySelectorAll('.cd-pill'));
    var statBtns = Array.prototype.slice.call(document.querySelectorAll('.cd-stat-box'));

    function buildCardNode(p) {
      var card = el('article', 'cd-card' + (p.flagship ? ' is-flagship' : '') + (compareIds.indexOf(p.id) !== -1 ? ' is-selected' : ''));
      card.setAttribute('data-provider-id', p.id);

      var top = el('div', '');
      var badges = el('div', 'cd-badges');
      var typeCls = p.type === 'issuer' ? 'cd-badge is-issuer' : 'cd-badge';
      badges.appendChild(el('span', typeCls, (L.types && L.types[p.type]) || p.type));
      if (p.free) {
        badges.appendChild(el('span', 'cd-badge is-free', L.freeBadge || 'Free option'));
      }
      if (p.funded) {
        badges.appendChild(el('span', 'cd-badge is-funded', L.fundedBadge || 'State funded'));
      }
      if (p.reviews && p.reviews.tp && p.reviews.tp.status === 'warning') {
        badges.appendChild(el('span', 'cd-badge is-warn', L.tpWarnBadge || 'Review notice'));
      }
      top.appendChild(badges);

      var h3 = el('h3', 'cd-card-title');
      if (p.flagship && CFG.hubPath) {
        var titleA = el('a', '', p.name);
        titleA.href = CFG.hubPath + p.id + '/';
        h3.appendChild(titleA);
      } else {
        var titleBtn = el('a', '', p.name);
        titleBtn.href = '#provider=' + encodeURIComponent(p.id);
        titleBtn.addEventListener('click', function (ev) {
          ev.preventDefault();
          renderProfileModal(p.id);
        });
        h3.appendChild(titleBtn);
      }
      top.appendChild(h3);

      var cName = (L.countryNames && L.countryNames[p.primaryCountry]) || p.primaryCountry;
      var subParts = [cName];
      if (p.foundedLabel) subParts.push((L.foundedPrefix || 'Since ') + p.foundedLabel);
      if (p.languages && p.languages.length) subParts.push(p.languages.join(', ').toUpperCase());
      top.appendChild(el('p', 'cd-card-sub', subParts.join(' \u00b7 ')));

      if (p.summary) {
        top.appendChild(el('p', 'cd-card-summary', p.summary));
      }

      var dl = el('dl', 'cd-nap-dl');
      function row(lbl, content) {
        var r = el('div', 'cd-nap-row');
        r.appendChild(el('dt', '', lbl));
        var dd = el('dd', '');
        if (typeof content === 'string') dd.textContent = content;
        else if (content) dd.appendChild(content);
        r.appendChild(dd);
        dl.appendChild(r);
      }

      row(L.colAddress || 'Address', p.address);
      if (p.phone) {
        var pLink = el('a', '', p.phone);
        pLink.href = telHref(p.phone);
        row(L.colPhone || 'Phone', pLink);
      } else {
        row(L.colPhone || 'Phone', p.phoneNote || (L.onlineSupport || 'Online contact form'));
      }
      var siteA = el('a', '', hostFromUrl(p.website) + ' \u2197');
      siteA.href = p.website;
      siteA.target = '_blank';
      siteA.rel = 'noopener noreferrer';
      row(L.colWebsite || 'Website', siteA);
      row(L.colPrice || 'Cost', p.price || ((L.tiers && L.tiers[p.tier]) || p.tier));
      if (p.funded && p.schemes && p.schemes.length) {
        row(L.colFunding || 'Funding', p.schemes.slice(0, 2).join('; '));
      }
      top.appendChild(dl);
      card.appendChild(top);

      var foot = el('div', 'cd-card-foot');
      var rPillCls = (p.reviews && p.reviews.tp && p.reviews.tp.status === 'warning')
        ? 'cd-review-pill is-warn'
        : 'cd-review-pill';
      foot.appendChild(el('span', rPillCls, formatReviewText(p)));

      var actions = el('div', 'cd-card-actions');
      if (p.flagship && CFG.hubPath) {
        var pA = el('a', 'cd-btn-secondary', L.profileBtn || 'Profile \u2192');
        pA.href = CFG.hubPath + p.id + '/';
        actions.appendChild(pA);
      } else {
        var detBtn = el('button', 'cd-btn-secondary', L.detailsBtn || 'Details');
        detBtn.type = 'button';
        detBtn.addEventListener('click', function () {
          renderProfileModal(p.id);
        });
        actions.appendChild(detBtn);
      }
      var cmpBtn = el('button', 'cd-compare-toggle', compareIds.indexOf(p.id) !== -1 ? (L.compareAdded || 'In comparison') : (L.compareAdd || 'Compare'));
      cmpBtn.type = 'button';
      cmpBtn.setAttribute('data-id', p.id);
      cmpBtn.setAttribute('aria-pressed', compareIds.indexOf(p.id) !== -1 ? 'true' : 'false');
      cmpBtn.addEventListener('click', function () {
        toggleCompare(p.id);
      });
      actions.appendChild(cmpBtn);
      foot.appendChild(actions);
      card.appendChild(foot);
      return card;
    }

    function getFilteredList() {
      if (!providers) return [];
      var qTokens = normText(searchInput ? searchInput.value : '').split(' ').filter(Boolean);
      var countryVal = countrySel ? countrySel.value : 'all';
      var typeVal = typeSel ? typeSel.value : 'all';
      var langVal = langSel ? langSel.value : 'all';
      var tierVal = tierSel ? tierSel.value : 'all';
      var fundVal = fundingSel ? fundingSel.value : 'all';
      var renVal = renewalSel ? renewalSel.value : 'all';

      return providers.filter(function (p) {
        if (quickFilter === 'issuer' && p.type !== 'issuer' && p.type !== 'both') return false;
        if (quickFilter === 'trainer' && p.type !== 'trainer' && p.type !== 'both') return false;
        if (quickFilter === 'free' && !p.free) return false;
        if (quickFilter === 'funded' && !p.funded) return false;
        if (quickFilter === 'lifetime' && p.renewal !== 'lifetime') return false;

        if (countryVal !== 'all') {
          var hasC = p.primaryCountry === countryVal || (p.countries && p.countries.indexOf(countryVal) !== -1);
          if (!hasC) return false;
        }
        if (typeVal !== 'all' && p.type !== typeVal) return false;
        if (langVal !== 'all' && (!p.languages || p.languages.indexOf(langVal) === -1)) return false;
        if (tierVal === 'free' && !p.free && p.tier !== 'free') return false;
        if (tierVal !== 'all' && tierVal !== 'free' && p.tier !== tierVal) return false;
        if (fundVal === 'yes' && !p.funded) return false;
        if (fundVal === 'no' && p.funded) return false;
        if (renVal !== 'all' && p.renewal !== renVal) return false;

        if (qTokens.length) {
          for (var i = 0; i < qTokens.length; i++) {
            if (p._search.indexOf(qTokens[i]) === -1) return false;
          }
        }
        return true;
      });
    }

    function syncQuickButtons() {
      pillBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-quick') === quickFilter ? 'true' : 'false');
      });
      statBtns.forEach(function (b) {
        var k = b.getAttribute('data-stat-filter');
        b.setAttribute('aria-pressed', (k && k === quickFilter) ? 'true' : 'false');
      });
    }

    function renderGrid() {
      if (!providers || !gridEl) return;
      var matches = getFilteredList();
      var slice = matches.slice(0, visibleLimit);
      gridEl.innerHTML = '';
      var frag = document.createDocumentFragment();
      slice.forEach(function (p) {
        frag.appendChild(buildCardNode(p));
      });
      gridEl.appendChild(frag);

      if (countEl) {
        var tpl = L.showingTpl || 'Showing {shown} of {matched} matching providers ({total} total)';
        countEl.textContent = tpl
          .replace('{shown}', String(slice.length))
          .replace('{matched}', String(matches.length))
          .replace('{total}', String(providers.length));
      }
      if (emptyEl) emptyEl.classList.toggle('is-hidden', matches.length > 0);
      if (loadMoreBtn) loadMoreBtn.classList.toggle('is-hidden', slice.length >= matches.length);
      if (showAllBtn) showAllBtn.classList.toggle('is-hidden', slice.length >= matches.length);
      syncQuickButtons();
      syncCompareUI();
    }

    function resetFilters() {
      quickFilter = 'all';
      visibleLimit = BATCH_SIZE;
      if (searchInput) searchInput.value = '';
      if (countrySel) countrySel.value = 'all';
      if (typeSel) typeSel.value = 'all';
      if (langSel) langSel.value = 'all';
      if (tierSel) tierSel.value = 'all';
      if (fundingSel) fundingSel.value = 'all';
      if (renewalSel) renewalSel.value = 'all';
      renderGrid();
    }

    function onFilterChanged() {
      visibleLimit = BATCH_SIZE;
      renderGrid();
    }

    if (searchInput) searchInput.addEventListener('input', onFilterChanged);
    [countrySel, typeSel, langSel, tierSel, fundingSel, renewalSel].forEach(function (sel) {
      if (sel) sel.addEventListener('change', onFilterChanged);
    });
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

    pillBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        quickFilter = btn.getAttribute('data-quick') || 'all';
        visibleLimit = BATCH_SIZE;
        renderGrid();
      });
    });

    statBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-stat-filter') || 'all';
        quickFilter = (quickFilter === f && f !== 'all') ? 'all' : f;
        visibleLimit = BATCH_SIZE;
        renderGrid();
        var exp = document.getElementById('cd-explorer');
        if (exp && exp.scrollIntoView) exp.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () {
        visibleLimit += BATCH_SIZE;
        renderGrid();
      });
    }
    if (showAllBtn) {
      showAllBtn.addEventListener('click', function () {
        visibleLimit = 9999;
        renderGrid();
      });
    }

    loadData().then(function () {
      var st = parseHash();
      if (st.compare.length) {
        compareIds = st.compare.filter(function (id) { return Boolean(providerMap[id]); });
      }
      renderGrid();
      if (st.provider && providerMap[st.provider]) {
        renderProfileModal(st.provider);
      } else if (compareIds.length) {
        openCompareModal(compareIds);
      }
    });
  } else if (countryApp) {
    // Static cards on Country Guide pages + Profile CTA
    document.addEventListener('click', function (ev) {
      var cmp = ev.target && ev.target.closest ? ev.target.closest('.cd-compare-toggle') : null;
      if (cmp) {
        var pid = cmp.getAttribute('data-id');
        if (pid) {
          loadData().then(function () { toggleCompare(pid); });
        }
        return;
      }
      var det = ev.target && ev.target.closest ? ev.target.closest('.cd-country-details') : null;
      if (det) {
        ev.preventDefault();
        var did = det.getAttribute('data-id');
        if (did) renderProfileModal(did);
      }
    });

    var initSt = parseHash();
    if (initSt.compare.length || initSt.provider) {
      loadData().then(function () {
        if (initSt.provider && providerMap[initSt.provider]) {
          renderProfileModal(initSt.provider);
        } else if (initSt.compare.length) {
          compareIds = initSt.compare.filter(function (id) { return Boolean(providerMap[id]); });
          syncCompareUI();
          if (compareIds.length) openCompareModal(compareIds);
        }
      });
    }
  }

  window.addEventListener('hashchange', function () {
    var st = parseHash();
    if (st.provider) {
      renderProfileModal(st.provider);
    } else if (st.compare.length) {
      loadData().then(function () {
        compareIds = st.compare.filter(function (id) { return Boolean(providerMap[id]); });
        syncCompareUI();
        if (compareIds.length) openCompareModal(compareIds);
      });
    }
  });

  document.addEventListener('click', function (ev) {
    document.querySelectorAll('.cd-modal-tools .cl-share-menu').forEach(function (m) {
      if (!m.hidden && m.parentNode && !m.parentNode.contains(ev.target)) {
        m.hidden = true;
        var trg = m.parentNode.querySelector('.cl-share-trigger');
        if (trg) trg.setAttribute('aria-expanded', 'false');
      }
    });
  });
})();
