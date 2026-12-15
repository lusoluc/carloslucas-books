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

  var activeTab = 'news';
  var query = '';
  var params = new URLSearchParams(window.location.search);
  var hasLegacyPageParam = params.has('page');
  var hashPageMatch = window.location.hash.match(/(?:^#|&)page=(\d+)(?:&|$)/i);
  var currentPage = Math.max(1, parseInt(hashPageMatch ? hashPageMatch[1] : params.get('page'), 10) || 1);

  function cardMatchesTab(card, tabId, hasQuery) {
    var groups = (card.getAttribute('data-groups') || '').trim().split(/\s+/);
    var isHeroDup = card.getAttribute('data-hero-dup') === 'true';

    if (hasQuery) {
      if (tabId === 'news' || tabId === 'all') return true;
      return groups.indexOf(tabId) !== -1;
    }

    if (tabId === 'news') {
      return groups.indexOf('news') !== -1 && !isHeroDup;
    }
    return groups.indexOf(tabId) !== -1;
  }

  function updateTabCounts() {
    tabBtns.forEach(function (btn) {
      var id = btn.getAttribute('data-tab');
      var count = cards.filter(function (c) {
        return cardMatchesTab(c, id, false);
      }).length;
      var cntEl = btn.querySelector('.nh-tab-count');
      if (cntEl) cntEl.textContent = '(' + count + ')';
      btn.setAttribute('aria-pressed', activeTab === id ? 'true' : 'false');
    });
  }

  function getMatches() {
    var q = query.trim().toLowerCase();
    var hasQ = q.length > 0;
    return cards.filter(function (card) {
      if (!cardMatchesTab(card, activeTab, hasQ)) return false;
      if (!hasQ) return true;
      return card.textContent.toLowerCase().indexOf(q) !== -1;
    });
  }

  function render(page, updateUrl) {
    var matches = getMatches();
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
      var cntText = countFmt.replace('{n}', String(matches.length));
      pagInfo.textContent = matches.length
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
      setTab(btn.getAttribute('data-tab'));
    });
  });

  document.querySelectorAll('.nh-dept-jump').forEach(function (jumpBtn) {
    jumpBtn.addEventListener('click', function () {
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
      query = searchInput.value;
      render(1, true);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      query = '';
      if (searchInput) searchInput.value = '';
      setTab('news');
    });
  }

  updateTabCounts();
  render(currentPage, hasLegacyPageParam);
})();
