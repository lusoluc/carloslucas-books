(function () {
  'use strict';

  var app = document.getElementById('nh-app');
  if (!app) return;

  var PER_PAGE = 6;
  var cards = Array.prototype.slice.call(document.querySelectorAll('#nh-grid .nh-card'));
  var tabBtns = Array.prototype.slice.call(document.querySelectorAll('#nh-tabs .nh-tab-btn'));
  var pagNav = document.getElementById('news-pagination');
  var pagInfo = document.getElementById('pag-info');
  var pagControls = document.getElementById('pag-controls');
  var searchInput = document.getElementById('nh-search');
  var emptyBox = document.getElementById('nh-empty');
  var resetBtn = document.getElementById('news-reset-btn');
  var filterBar = document.getElementById('nh-filter-bar');

  if (!cards.length || !tabBtns.length || !pagNav) return;

  var prevLabel = app.getAttribute('data-prev') || 'Prev';
  var nextLabel = app.getAttribute('data-next') || 'Next';
  var pageLabel = app.getAttribute('data-page-label') || 'Page';
  var countFmt = app.getAttribute('data-count-fmt') || '{n} items';
  var countHeroFmt = app.getAttribute('data-count-hero-fmt') || '{g} below + {h} featured above ({t} total)';
  var leadPartsEl = document.getElementById('nh-lead-parts');

  var activeTab = 'news';
  var tabBeforeSearch = null;
  var query = '';
  var params = new URLSearchParams(window.location.search);
  var hasLegacyPageParam = params.has('page');
  var hashPageMatch = window.location.hash.match(/(?:^#|&)page=(\d+)(?:&|$)/i);
  var currentPage = Math.max(1, parseInt(hashPageMatch ? hashPageMatch[1] : params.get('page'), 10) || 1);

  function normalizeText(str) {
    var s = (str || '').toLowerCase();
    if (s.normalize) {
      s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return s.replace(/\u00df/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function normalizeHref(href) {
    if (!href) return '';
    try {
      var u = new URL(href, window.location.origin);
      return (u.pathname || '').replace(/\/+$/, '') || '/';
    } catch (_) {
      return String(href).split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
    }
  }

  var anchorHrefs = Object.create(null);
  document.querySelectorAll('.nh-anchors .nh-anchor-card h2 a[href]').forEach(function (link) {
    var norm = normalizeHref(link.getAttribute('href'));
    if (norm) anchorHrefs[norm] = true;
  });

  var leadTitleInit = document.getElementById('nh-lead-title-link');
  var activeCoverHref = leadTitleInit ? normalizeHref(leadTitleInit.getAttribute('href')) : '';

  cards.forEach(function (card) {
    var extra = card.getAttribute('data-search') || '';
    card._nhHaystack = normalizeText((card.textContent || '') + ' ' + extra);
    var seen = Object.create(null);
    var hrefs = [];
    card.querySelectorAll('a[href]').forEach(function (a) {
      var norm = normalizeHref(a.getAttribute('href'));
      if (norm && !seen[norm]) {
        seen[norm] = true;
        hrefs.push(norm);
      }
    });
    card._nhHrefs = hrefs;
  });

  function isDisplayedInHero(card) {
    if (card.getAttribute('data-hero-dup') === 'true') return true;
    var hrefs = card._nhHrefs || [];
    for (var i = 0; i < hrefs.length; i++) {
      if (anchorHrefs[hrefs[i]]) return true;
      if (activeCoverHref && hrefs[i] === activeCoverHref) return true;
    }
    return false;
  }

  function cardBelongsToTab(card, tabId) {
    if (tabId === 'all') return true;
    var groups = (card.getAttribute('data-groups') || '').trim().split(/\s+/);
    return groups.indexOf(tabId) !== -1;
  }

  function cardMatchesTab(card, tabId, hasQuery) {
    if (!cardBelongsToTab(card, tabId)) return false;
    if (hasQuery) return true;
    return !isDisplayedInHero(card);
  }

  function countArticles(list) {
    return list.reduce(function (sum, card) {
      var n = parseInt(card.getAttribute('data-article-count') || '1', 10);
      return sum + (isNaN(n) || n < 1 ? 1 : n);
    }, 0);
  }

  function updateTabCounts() {
    tabBtns.forEach(function (btn) {
      var id = btn.getAttribute('data-tab');
      var allInTab = cards.filter(function (c) {
        return cardBelongsToTab(c, id);
      });
      var cntEl = btn.querySelector('.nh-tab-count');
      if (cntEl) cntEl.textContent = '(' + countArticles(allInTab) + ')';
      btn.setAttribute('aria-pressed', activeTab === id ? 'true' : 'false');
    });
  }

  function getMatches() {
    var tokens = normalizeText(query).split(' ').filter(Boolean);
    var hasQ = tokens.length > 0;
    return cards.filter(function (card) {
      if (!cardMatchesTab(card, activeTab, hasQ)) return false;
      if (!hasQ) return true;
      var hay = card._nhHaystack || '';
      for (var i = 0; i < tokens.length; i++) {
        if (hay.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    });
  }

  function render(page, updateUrl) {
    var matches = getMatches();
    var totalArticles = countArticles(matches);
    var hasQ = normalizeText(query).length > 0;
    var heroArticles = hasQ ? 0 : countArticles(cards.filter(function (c) {
      return cardBelongsToTab(c, activeTab) && isDisplayedInHero(c);
    }));
    var totalWithHero = totalArticles + heroArticles;
    var totalPages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
    currentPage = Math.min(totalPages, Math.max(1, page));
    var start = (currentPage - 1) * PER_PAGE;
    var end = start + PER_PAGE;

    cards.forEach(function (card) {
      card.classList.add('is-filtered-out');
      card.classList.remove('is-paged-out');
    });

    matches.forEach(function (card, idx) {
      card.classList.remove('is-filtered-out');
      if (idx < start || idx >= end) {
        card.classList.add('is-paged-out');
      }
    });

    if (emptyBox) {
      emptyBox.classList.toggle('is-visible', matches.length === 0);
    }

    if (pagInfo) {
      var cntText = heroArticles > 0
        ? countHeroFmt.replace('{g}', String(totalArticles)).replace('{h}', String(heroArticles)).replace('{t}', String(totalWithHero))
        : countFmt.replace('{n}', String(totalArticles));
      pagInfo.textContent = (matches.length || heroArticles > 0)
        ? (pageLabel + ' ' + currentPage + ' / ' + totalPages + ' \u00B7 ' + cntText)
        : '0 / 0';
    }

    if (pagControls) {
      pagControls.innerHTML = '';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'pag-btn';
      prevBtn.textContent = prevLabel;
      prevBtn.disabled = currentPage <= 1 || matches.length === 0;
      prevBtn.addEventListener('click', function () {
        render(currentPage - 1, true);
        if (filterBar && filterBar.scrollIntoView) {
          filterBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      pagControls.appendChild(prevBtn);

      for (var i = 1; i <= totalPages; i++) {
        (function (pNum) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'pag-btn';
          b.textContent = String(pNum);
          if (pNum === currentPage) b.setAttribute('aria-current', 'page');
          b.disabled = matches.length === 0;
          b.addEventListener('click', function () {
            render(pNum, true);
            if (filterBar && filterBar.scrollIntoView) {
              filterBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
          pagControls.appendChild(b);
        })(i);
      }

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'pag-btn';
      nextBtn.textContent = nextLabel;
      nextBtn.disabled = currentPage >= totalPages || matches.length === 0;
      nextBtn.addEventListener('click', function () {
        render(currentPage + 1, true);
        if (filterBar && filterBar.scrollIntoView) {
          filterBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      pagControls.appendChild(nextBtn);
    }

    if (updateUrl) {
      var url = new URL(window.location.href);
      url.searchParams.delete('page');
      url.hash = currentPage === 1 ? '' : ('page=' + currentPage);
      try {
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      } catch (_) {}
    }
  }

  function setTab(tabId) {
    activeTab = tabId;
    updateTabCounts();
    render(1, true);
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabBeforeSearch = null;
      setTab(btn.getAttribute('data-tab'));
    });
  });

  document.querySelectorAll('.nh-dept-jump').forEach(function (jumpBtn) {
    jumpBtn.addEventListener('click', function () {
      tabBeforeSearch = null;
      query = '';
      if (searchInput) searchInput.value = '';
      setTab('departments');
      if (filterBar && filterBar.scrollIntoView) {
        filterBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      var prevEmpty = !query.trim();
      query = searchInput.value;
      var nowEmpty = !query.trim();
      if (prevEmpty && !nowEmpty) {
        tabBeforeSearch = activeTab;
        activeTab = 'all';
        updateTabCounts();
      } else if (!prevEmpty && nowEmpty) {
        activeTab = tabBeforeSearch || 'news';
        tabBeforeSearch = null;
        updateTabCounts();
      }
      render(1, true);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      tabBeforeSearch = null;
      query = '';
      if (searchInput) searchInput.value = '';
      setTab('news');
    });
  }

  function initCoverRotation() {
    var dataEl = document.getElementById('nh-covers-data');
    var leadCard = document.getElementById('nh-lead-card');
    if (!dataEl || !leadCard) return;

    var covers = [];
    try {
      covers = JSON.parse(dataEl.textContent || '[]');
    } catch (_) {
      return;
    }
    if (!Array.isArray(covers) || !covers.length) return;

    var imgEl = document.getElementById('nh-lead-img');
    var imgLinkEl = document.getElementById('nh-lead-img-link');
    var tagEl = document.getElementById('nh-lead-tag');
    var titleLinkEl = document.getElementById('nh-lead-title-link');
    var descEl = document.getElementById('nh-lead-desc');
    var ctaEl = document.getElementById('nh-lead-cta');
    var counterEl = document.getElementById('nh-cover-counter');
    var prevCoverBtn = document.getElementById('nh-cover-prev');
    var nextCoverBtn = document.getElementById('nh-cover-next');
    var dotBtns = Array.prototype.slice.call(document.querySelectorAll('#nh-cover-dots .nh-cover-dot'));

    var switchTimer = null;
    var currentCover = 0;
    var coverParam = params.get('cover');
    if (coverParam !== null && /^\d+$/.test(coverParam)) {
      var parsed = parseInt(coverParam, 10);
      if (parsed >= 0 && parsed < covers.length) {
        currentCover = parsed;
      }
    } else if (covers.length > 1) {
      var lastRaw = null;
      try {
        lastRaw = window.sessionStorage.getItem('nh_last_cover');
      } catch (_) {}
      var lastIdx = (lastRaw !== null && /^\d+$/.test(lastRaw)) ? parseInt(lastRaw, 10) : -1;
      var pool = [];
      for (var i = 0; i < covers.length; i++) {
        if (i !== lastIdx) pool.push(i);
      }
      currentCover = pool[Math.floor(Math.random() * pool.length)];
    }

    try {
      window.sessionStorage.setItem('nh_last_cover', String(currentCover));
    } catch (_) {}

    function paintCover(idx) {
      var item = covers[idx];
      if (!item) return;
      activeCoverHref = normalizeHref(item.href);
      if (imgEl) {
        imgEl.setAttribute('src', item.img);
        imgEl.setAttribute('alt', item.alt || item.title);
      }
      if (imgLinkEl) imgLinkEl.setAttribute('href', item.href);
      if (tagEl) tagEl.textContent = item.tag || '';
      if (titleLinkEl) {
        titleLinkEl.setAttribute('href', item.href);
        titleLinkEl.textContent = item.title || '';
      }
      if (descEl) descEl.textContent = item.desc || '';
      if (leadPartsEl) {
        leadPartsEl.innerHTML = '';
        if (Array.isArray(item.parts) && item.parts.length) {
          item.parts.forEach(function (pt) {
            var chip = document.createElement('a');
            chip.className = 'nh-part-chip';
            chip.setAttribute('href', pt.href);
            chip.textContent = pt.label;
            leadPartsEl.appendChild(chip);
          });
          leadPartsEl.hidden = false;
        } else {
          leadPartsEl.hidden = true;
        }
      }
      if (ctaEl) {
        ctaEl.setAttribute('href', item.href);
        ctaEl.textContent = (item.cta || '') + ' \u2192';
      }
      if (counterEl) counterEl.textContent = (idx + 1) + ' / ' + covers.length;
      dotBtns.forEach(function (dot, dIdx) {
        dot.setAttribute('aria-pressed', dIdx === idx ? 'true' : 'false');
      });
    }

    function applyCover(idx, animate, syncGrid) {
      var shouldSync = syncGrid !== false;
      currentCover = ((idx % covers.length) + covers.length) % covers.length;
      try {
        window.sessionStorage.setItem('nh_last_cover', String(currentCover));
      } catch (_) {}
      if (animate) {
        if (switchTimer) window.clearTimeout(switchTimer);
        leadCard.classList.add('is-switching');
        switchTimer = window.setTimeout(function () {
          switchTimer = null;
          paintCover(currentCover);
          leadCard.classList.remove('is-switching');
          if (shouldSync) {
            updateTabCounts();
            render(currentPage, false);
          }
        }, 150);
      } else {
        paintCover(currentCover);
        if (shouldSync) {
          updateTabCounts();
          render(currentPage, false);
        }
      }
    }

    if (prevCoverBtn) {
      prevCoverBtn.addEventListener('click', function () {
        applyCover(currentCover - 1, true);
      });
    }
    if (nextCoverBtn) {
      nextCoverBtn.addEventListener('click', function () {
        applyCover(currentCover + 1, true);
      });
    }
    dotBtns.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var idx = parseInt(dot.getAttribute('data-cover-idx') || '0', 10);
        if (!isNaN(idx) && idx !== currentCover) {
          applyCover(idx, true);
        }
      });
    });

    applyCover(currentCover, false, false);
  }

  initCoverRotation();
  updateTabCounts();
  render(currentPage, hasLegacyPageParam);
})();

