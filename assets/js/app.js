import { initAdsEngine } from './ads-engine.js';
import { initBookmarkModal } from './bookmark-engine.js';
import { initCategoryPage } from './category-engine.js';
import { INSARFO_CONFIG } from './config.js';
import { loadDataset } from './data-loader.js';
import { initPostViewPage } from './post-renderer.js';
import { initHeaderLiveSearch, initSearchPage } from './search-engine.js';
import { initThemeEngine } from './theme-engine.js';
import { escapeHTML, formatDate, getPostRelativeUrl, getStatusBadgeClass } from './utilities.js';

document.addEventListener('DOMContentLoaded', async () => {
  initThemeEngine();
  initBookmarkModal();
  initAdsEngine();
  initGlobalNavigationUI();

  // Route initialization based on page containers present
  if (document.getElementById('main-dashboard-grid')) {
    await initHomepage();
  }
  if (document.getElementById('category-items-container')) {
    await initCategoryPage();
  }
  if (document.getElementById('adv-search-input')) {
    await initSearchPage();
  }
  if (document.getElementById('post-detail-container')) {
    await initPostViewPage();
  }
});

function initGlobalNavigationUI() {
  const moreBtn = document.getElementById('nav-more-btn');
  const moreMenu = document.getElementById('nav-more-menu');
  if (moreBtn && moreMenu) {
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      moreMenu.classList.toggle('hidden');
    });
    document.addEventListener('click', () => moreMenu.classList.add('hidden'));
  }

  const backTop = document.getElementById('back-to-top-btn');
  if (backTop) {
    window.addEventListener(
      'scroll',
      () => {
        backTop.classList.toggle('hidden', window.scrollY < 320);
      },
      { passive: true }
    );
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
}

async function initHomepage() {
  const allRecords = await loadDataset('all');
  initHeaderLiveSearch(allRecords);

  renderFeaturedHighlights(allRecords);
  renderLatestNotificationsTable(allRecords, 'all');
  renderMainDashboardGrid(allRecords);
  renderUpcomingOpportunities(allRecords, 'all');
  renderStatesAndUTsGrid('');
  renderQualificationHub();
  renderHomepageArticles(allRecords);
  renderHomepageResources(allRecords);
  renderRecentlyViewedStrip();

  // Interactive Notification Category Filter
  const notifFilter = document.getElementById('latest-notif-filter');
  if (notifFilter) {
    notifFilter.addEventListener('change', () => {
      renderLatestNotificationsTable(allRecords, notifFilter.value);
    });
  }

  // Interactive Upcoming Tabs
  document.querySelectorAll('.upcoming-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.upcoming-tab').forEach((t) => {
        t.classList.remove('bg-blue-700', 'text-white');
        t.classList.add('bg-slate-100', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
      });
      tab.classList.add('bg-blue-700', 'text-white');
      tab.classList.remove('bg-slate-100', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
      renderUpcomingOpportunities(allRecords, tab.getAttribute('data-upcoming'));
    });
  });

  // State quick search filter
  const stateFilterInput = document.getElementById('state-quick-filter');
  if (stateFilterInput) {
    stateFilterInput.addEventListener('input', () => {
      renderStatesAndUTsGrid(stateFilterInput.value);
    });
  }
}

function renderFeaturedHighlights(records) {
  const grid = document.getElementById('featured-highlights-grid');
  if (!grid) return;
  const featured = records.filter((r) => r.featured).slice(0, 4);
  const items = featured.length >= 4 ? featured : records.slice(0, 4);

  const borderColors = [
    'border-l-blue-600',
    'border-l-emerald-600',
    'border-l-amber-500',
    'border-l-indigo-600'
  ];

  grid.innerHTML = items
    .map(
      (item, idx) => `
      <a href="${getPostRelativeUrl(item.id)}" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-l-4 ${borderColors[idx % 4]} rounded-lg p-3 shadow-xs hover:shadow-md transition flex flex-col justify-between">
        <div class="flex items-center justify-between gap-1 mb-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">${escapeHTML(item.categoryLabel)}</span>
          <span class="text-[10px] font-semibold px-1.5 py-0.2 rounded border ${getStatusBadgeClass(item.status)}">${escapeHTML(item.status)}</span>
        </div>
        <h3 class="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">${escapeHTML(item.title)}</h3>
      </a>`
    )
    .join('');
}

function renderLatestNotificationsTable(records, categoryFilter) {
  const tbody = document.getElementById('latest-notifications-tbody');
  if (!tbody) return;

  const filtered =
    categoryFilter === 'all' ? records : records.filter((r) => r.category === categoryFilter);
  const rows = filtered.slice(0, 8);

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-xs text-slate-500">No notifications in this filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (item) => `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
        <td class="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
          <a href="${getPostRelativeUrl(item.id)}" class="hover:text-blue-700 dark:hover:text-blue-400 line-clamp-1">${escapeHTML(item.title)}</a>
          ${item.isDemo ? `<span class="ml-1.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">DEMO</span>` : ''}
        </td>
        <td class="py-2.5 px-3 text-xs text-slate-500 hidden sm:table-cell">${escapeHTML(item.categoryLabel)}</td>
        <td class="py-2.5 px-3 text-xs text-slate-500 hidden md:table-cell">${formatDate(item.publishedDate)}</td>
        <td class="py-2.5 px-3">
          <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${getStatusBadgeClass(item.status)}">${escapeHTML(item.status)}</span>
        </td>
        <td class="py-2.5 px-4 text-right">
          <a href="${getPostRelativeUrl(item.id)}" class="inline-flex items-center px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 hover:bg-blue-700 hover:text-white text-xs font-semibold transition">Details</a>
        </td>
      </tr>`
    )
    .join('');
}

function renderMainDashboardGrid(records) {
  const grid = document.getElementById('main-dashboard-grid');
  if (!grid) return;

  grid.innerHTML = INSARFO_CONFIG.dashboardSections
    .map((sec) => {
      const items =
        sec.id === 'updates'
          ? records.filter((r) => r.importantUpdate).slice(0, 5)
          : records.filter((r) => r.category === sec.id).slice(0, 5);

      const listHtml =
        items.length > 0
          ? items
              .map(
                (item) => `
              <li class="py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800/80">
                <a href="${getPostRelativeUrl(item.id)}" class="group block">
                  <div class="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400 line-clamp-2 leading-snug">
                    ${escapeHTML(item.title)}
                  </div>
                  <div class="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                    <span>${formatDate(item.publishedDate)}</span>
                    <span class="font-semibold text-slate-600 dark:text-slate-300">${escapeHTML(item.status)}</span>
                  </div>
                </a>
              </li>`
              )
              .join('')
          : `<li class="py-4 text-center text-xs text-slate-400">No entries available yet.</li>`;

      return `
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between shadow-xs">
          <div>
            <div class="px-3.5 py-2.5 bg-slate-900 text-white flex items-center justify-between">
              <h3 class="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                <i class="fa-solid ${sec.icon} text-blue-400"></i> ${escapeHTML(sec.title)}
              </h3>
              <span class="text-[10px] text-slate-400">${items.length}</span>
            </div>
            <ul class="px-3.5 divide-y divide-slate-100 dark:divide-slate-800">${listHtml}</ul>
          </div>
          <div class="p-2.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 text-center">
            <a href="./category.html?cat=${encodeURIComponent(sec.catSlug)}" class="text-xs font-bold text-blue-700 dark:text-blue-400 hover:underline">View All ${escapeHTML(sec.title)} &rarr;</a>
          </div>
        </div>`;
    })
    .join('');
}

function renderUpcomingOpportunities(records, filterType) {
  const grid = document.getElementById('upcoming-opportunities-grid');
  if (!grid) return;

  let items = records.filter((r) => r.lastDate || r.examDate || r.status === 'Upcoming' || r.status === 'Result Awaited');
  if (filterType === 'deadline') {
    items = items.filter((r) => r.lastDate);
  } else if (filterType === 'exam') {
    items = items.filter((r) => r.examDate || r.category === 'admit-cards');
  } else if (filterType === 'result') {
    items = items.filter((r) => r.category === 'results');
  }

  grid.innerHTML = items
    .slice(0, 4)
    .map(
      (item) => `
      <a href="${getPostRelativeUrl(item.id)}" class="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-amber-500 transition space-y-1.5">
        <div class="flex items-center justify-between text-[10px]">
          <span class="font-bold uppercase text-amber-700 dark:text-amber-400">${escapeHTML(item.categoryLabel)}</span>
          <span class="font-semibold text-slate-500">${item.lastDate ? `Due: ${formatDate(item.lastDate)}` : item.examDate ? `Exam: ${formatDate(item.examDate)}` : formatDate(item.publishedDate)}</span>
        </div>
        <h4 class="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">${escapeHTML(item.title)}</h4>
      </a>`
    )
    .join('');
}

function renderStatesAndUTsGrid(filterText) {
  const grid = document.getElementById('states-ut-grid');
  if (!grid) return;
  const q = filterText.trim().toLowerCase();
  const list = INSARFO_CONFIG.indianStatesAndUTs.filter((st) => st.toLowerCase().includes(q));

  grid.innerHTML = list
    .map(
      (st) => `
      <a href="./search.html?state=${encodeURIComponent(st)}" class="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:border-blue-400 text-slate-700 dark:text-slate-200 font-medium truncate transition" title="${escapeHTML(st)}">
        ${escapeHTML(st)}
      </a>`
    )
    .join('');
}

function renderQualificationHub() {
  const grid = document.getElementById('qualification-hub-grid');
  if (!grid) return;

  grid.innerHTML = INSARFO_CONFIG.qualifications
    .map(
      (q) => `
      <a href="./search.html?qual=${encodeURIComponent(q.query)}" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 hover:border-blue-500 transition flex flex-col justify-between gap-2">
        <div class="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 flex items-center justify-center">
          <i class="fa-solid ${q.icon} text-sm"></i>
        </div>
        <div>
          <h3 class="text-xs font-bold text-slate-900 dark:text-white">${escapeHTML(q.label)}</h3>
          <p class="text-[11px] text-slate-500 line-clamp-1 mt-0.5">${escapeHTML(q.desc)}</p>
        </div>
      </a>`
    )
    .join('');
}

function renderHomepageArticles(records) {
  const grid = document.getElementById('homepage-articles-grid');
  if (!grid) return;
  const articles = records.filter((r) => r.category === 'blog').slice(0, 4);

  grid.innerHTML = articles
    .map(
      (art) => `
      <a href="${getPostRelativeUrl(art.id)}" class="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition flex flex-col justify-between gap-2">
        <div>
          <span class="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">${escapeHTML(art.subCategory || 'Guide')}</span>
          <h3 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-2 mt-0.5">${escapeHTML(art.title)}</h3>
          <p class="text-xs text-slate-500 line-clamp-2 mt-1">${escapeHTML(art.shortDescription)}</p>
        </div>
        <div class="text-[11px] text-slate-400 flex items-center justify-between">
          <span>${formatDate(art.publishedDate)}</span>
          <span class="font-semibold text-blue-700 dark:text-blue-400">Read &rarr;</span>
        </div>
      </a>`
    )
    .join('');
}

function renderHomepageResources(records) {
  const list = document.getElementById('homepage-resources-list');
  if (!list) return;
  const resources = records.filter((r) => r.category === 'resources').slice(0, 4);

  list.innerHTML = resources
    .map(
      (res) => `
      <a href="${getPostRelativeUrl(res.id)}" class="block p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition">
        <div class="flex items-center justify-between text-[10px]">
          <span class="font-bold uppercase text-emerald-700 dark:text-emerald-400">${escapeHTML(res.subCategory || 'Resource')}</span>
          <span class="text-slate-400">${formatDate(res.publishedDate)}</span>
        </div>
        <h4 class="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 mt-0.5">${escapeHTML(res.title)}</h4>
      </a>`
    )
    .join('');
}

function renderRecentlyViewedStrip() {
  const section = document.getElementById('recently-viewed-section');
  const listEl = document.getElementById('recently-viewed-list');
  const clearBtn = document.getElementById('clear-recent-btn');
  if (!section || !listEl) return;

  try {
    const raw = localStorage.getItem(INSARFO_CONFIG.storageKeys.recentlyViewed);
    const items = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(items) || items.length === 0) return;

    section.classList.remove('hidden');
    listEl.innerHTML = items
      .slice(0, 4)
      .map(
        (item) => `
        <a href="${getPostRelativeUrl(item.id)}" class="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-xs">
          <span class="text-[10px] font-bold text-blue-600 uppercase">${escapeHTML(item.categoryLabel)}</span>
          <div class="font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">${escapeHTML(item.title)}</div>
        </a>`
      )
      .join('');

    clearBtn?.addEventListener('click', () => {
      localStorage.removeItem(INSARFO_CONFIG.storageKeys.recentlyViewed);
      section.classList.add('hidden');
    });
  } catch {
    // Ignore storage errors
  }
}
