import { INSARFO_CONFIG } from './config.js';
import { loadDataset } from './data-loader.js';
import { filterRecords, sortRecords } from './filter-engine.js';
import { debounce, escapeHTML, formatDate, getPostRelativeUrl, getQueryParam, getStatusBadgeClass } from './utilities.js';

function getSearchHistory() {
  try {
    const raw = localStorage.getItem(INSARFO_CONFIG.storageKeys.searchHistory);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveSearchTerm(term) {
  const clean = term.trim();
  if (clean.length < 2) return;
  const history = getSearchHistory().filter((item) => item.toLowerCase() !== clean.toLowerCase());
  history.unshift(clean);
  localStorage.setItem(INSARFO_CONFIG.storageKeys.searchHistory, JSON.stringify(history.slice(0, 8)));
}

/**
 * Header live autocomplete suggestions on homepage/category pages.
 */
export function initHeaderLiveSearch(allRecords) {
  const input = document.getElementById('header-search-input');
  const box = document.getElementById('header-search-suggestions');
  if (!input || !box) return;

  const handleInput = debounce(() => {
    const q = input.value.trim();
    if (q.length < 2) {
      box.classList.add('hidden');
      return;
    }

    const matches = sortRecords(filterRecords(allRecords, { query: q }), 'relevance', q).slice(0, 6);
    if (matches.length === 0) {
      box.innerHTML = `<div class="p-3 text-xs text-slate-500">No instant matches for "${escapeHTML(q)}". Press Enter for full search.</div>`;
    } else {
      box.innerHTML = matches
        .map(
          (item) => `
          <a href="${getPostRelativeUrl(item.id)}" class="block px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">${escapeHTML(item.categoryLabel)}</span>
              <span class="text-[10px] text-slate-400">${escapeHTML(item.state || 'All India')}</span>
            </div>
            <div class="text-xs font-semibold text-slate-900 dark:text-white truncate mt-0.5">${escapeHTML(item.title)}</div>
          </a>`
        )
        .join('');
    }
    box.classList.remove('hidden');
  }, 180);

  input.addEventListener('input', handleInput);
  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !box.contains(e.target)) {
      box.classList.add('hidden');
    }
  });
}

/**
 * Full Search Page controller (search.html)
 */
export async function initSearchPage() {
  const searchInput = document.getElementById('adv-search-input');
  if (!searchInput) return;

  const allRecords = await loadDataset('all');

  const catSelect = document.getElementById('filter-category');
  const stateSelect = document.getElementById('filter-state');
  const qualSelect = document.getElementById('filter-qualification');
  const deptSelect = document.getElementById('filter-department');
  const statusSelect = document.getElementById('filter-status');
  const dateSelect = document.getElementById('filter-date-range');
  const sortSelect = document.getElementById('search-sort-select');
  const resultsList = document.getElementById('search-results-list');
  const resultsMeta = document.getElementById('search-results-meta');
  const paginationEl = document.getElementById('search-pagination');

  // Hydrate State & Department dropdowns dynamically
  INSARFO_CONFIG.indianStatesAndUTs.forEach((st) => {
    const opt = document.createElement('option');
    opt.value = st;
    opt.textContent = st;
    stateSelect.appendChild(opt);
  });

  const departments = [...new Set(allRecords.map((r) => r.department).filter(Boolean))].sort();
  departments.forEach((dept) => {
    const opt = document.createElement('option');
    opt.value = dept;
    opt.textContent = dept;
    deptSelect.appendChild(opt);
  });

  // Pre-fill from URL parameters (?q=...&state=...&qual=...&cat=...)
  searchInput.value = getQueryParam('q');
  if (getQueryParam('cat')) catSelect.value = getQueryParam('cat');
  if (getQueryParam('state')) stateSelect.value = getQueryParam('state');
  if (getQueryParam('qual')) qualSelect.value = getQueryParam('qual');

  let currentPage = 1;

  function renderHistoryChips() {
    const bar = document.getElementById('recent-searches-bar');
    const chips = document.getElementById('recent-searches-chips');
    const history = getSearchHistory();
    if (!bar || !chips) return;

    if (history.length === 0) {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    chips.innerHTML = history
      .map(
        (term) =>
          `<button type="button" data-history-term="${escapeHTML(term)}" class="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">${escapeHTML(term)}</button>`
      )
      .join('');

    chips.querySelectorAll('[data-history-term]').forEach((btn) => {
      btn.addEventListener('click', () => {
        searchInput.value = btn.getAttribute('data-history-term');
        currentPage = 1;
        executeSearch();
      });
    });
  }

  function executeSearch() {
    const criteria = {
      query: searchInput.value,
      category: catSelect.value,
      state: stateSelect.value,
      qualification: qualSelect.value,
      department: deptSelect.value,
      status: statusSelect.value,
      dateRangeDays: dateSelect.value
    };

    if (criteria.query.trim().length >= 2) {
      saveSearchTerm(criteria.query);
      renderHistoryChips();
    }

    const filtered = filterRecords(allRecords, criteria);
    const sorted = sortRecords(filtered, sortSelect.value, criteria.query);

    resultsMeta.textContent = `Showing ${sorted.length} matching record${sorted.length === 1 ? '' : 's'}`;

    if (sorted.length === 0) {
      resultsList.innerHTML = `
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
          <i class="fa-solid fa-folder-open text-3xl text-slate-400"></i>
          <h3 class="text-base font-bold text-slate-900 dark:text-white">No matching notifications found</h3>
          <p class="text-xs text-slate-500 max-w-md mx-auto">Try broader keywords (e.g., "SSC", "Railway", "12th Pass", "Scholarship") or reset active State/Status filters.</p>
          <button id="empty-reset-btn" type="button" class="px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold">Reset All Filters</button>
        </div>`;
      paginationEl.innerHTML = '';
      document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
      return;
    }

    const totalPages = Math.ceil(sorted.length / INSARFO_CONFIG.itemsPerPage);
    if (currentPage > totalPages) currentPage = 1;
    const start = (currentPage - 1) * INSARFO_CONFIG.itemsPerPage;
    const pageItems = sorted.slice(start, start + INSARFO_CONFIG.itemsPerPage);

    resultsList.innerHTML = pageItems
      .map(
        (item) => `
        <article class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-blue-400 dark:hover:border-blue-700 transition">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">${escapeHTML(item.categoryLabel)}</span>
              ${item.isDemo ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">DEMO DATA</span>` : ''}
              <span class="text-[11px] text-slate-500">${escapeHTML(item.state || 'All India')}</span>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(item.status)}">${escapeHTML(item.status)}</span>
          </div>
          <h2 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            <a href="${getPostRelativeUrl(item.id)}" class="hover:text-blue-700 dark:hover:text-blue-400">${escapeHTML(item.title)}</a>
          </h2>
          <p class="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">${escapeHTML(item.shortDescription)}</p>
          <div class="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <div class="flex flex-wrap gap-3">
              <span><i class="fa-regular fa-building mr-1"></i>${escapeHTML(item.department || 'Public Authority')}</span>
              <span><i class="fa-regular fa-calendar mr-1"></i>Published: ${formatDate(item.publishedDate)}</span>
              ${item.lastDate ? `<span class="text-amber-700 dark:text-amber-400 font-semibold"><i class="fa-regular fa-clock mr-1"></i>Last Date: ${formatDate(item.lastDate)}</span>` : ''}
            </div>
            <a href="${getPostRelativeUrl(item.id)}" class="font-bold text-blue-700 dark:text-blue-400 hover:underline">View Details &rarr;</a>
          </div>
        </article>`
      )
      .join('');

    // Render Pagination
    if (totalPages > 1) {
      let btns = '';
      for (let p = 1; p <= totalPages; p++) {
        btns += `<button data-page="${p}" class="px-3 py-1 rounded text-xs font-semibold ${
          p === currentPage ? 'bg-blue-700 text-white' : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'
        }">${p}</button>`;
      }
      paginationEl.innerHTML = btns;
      paginationEl.querySelectorAll('[data-page]').forEach((b) => {
        b.addEventListener('click', () => {
          currentPage = Number(b.getAttribute('data-page'));
          executeSearch();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
    } else {
      paginationEl.innerHTML = '';
    }
  }

  function resetFilters() {
    searchInput.value = '';
    catSelect.value = '';
    stateSelect.value = '';
    qualSelect.value = '';
    deptSelect.value = '';
    statusSelect.value = '';
    dateSelect.value = 'all';
    currentPage = 1;
    executeSearch();
  }

  const debouncedSearch = debounce(() => {
    currentPage = 1;
    executeSearch();
  }, 220);

  searchInput.addEventListener('input', debouncedSearch);
  [catSelect, stateSelect, qualSelect, deptSelect, statusSelect, dateSelect, sortSelect].forEach((el) => {
    el.addEventListener('change', () => {
      currentPage = 1;
      executeSearch();
    });
  });

  document.getElementById('adv-clear-btn')?.addEventListener('click', () => {
    searchInput.value = '';
    currentPage = 1;
    executeSearch();
  });
  document.getElementById('reset-all-filters-btn')?.addEventListener('click', resetFilters);
  document.getElementById('clear-search-history-btn')?.addEventListener('click', () => {
    localStorage.removeItem(INSARFO_CONFIG.storageKeys.searchHistory);
    renderHistoryChips();
  });

  renderHistoryChips();
  executeSearch();
}
