import { INSARFO_CONFIG } from './config.js';
import { loadCategoriesConfig, loadDataset } from './data-loader.js';
import { filterRecords, sortRecords } from './filter-engine.js';
import { escapeHTML, formatDate, getPostRelativeUrl, getQueryParam, getStatusBadgeClass } from './utilities.js';

export async function initCategoryPage() {
  const container = document.getElementById('category-items-container');
  if (!container) return;

  const catSlug = getQueryParam('cat') || 'jobs';
  const subCat = getQueryParam('sub') || '';

  // Highlight active nav tab
  document.querySelectorAll('.nav-link').forEach((link) => {
    const isMatch = link.getAttribute('data-nav') === catSlug;
    link.classList.toggle('bg-blue-700', isMatch);
    link.classList.toggle('text-white', isMatch);
  });

  const [catConfig, allRecords] = await Promise.all([loadCategoriesConfig(), loadDataset('all')]);
  const meta = (catConfig.flatCategories && catConfig.flatCategories[catSlug]) || {
    title: catSlug.replace(/-/g, ' ').toUpperCase(),
    description: 'Explore verified records and structured opportunities on INSARFO.'
  };

  document.title = `${meta.title} — INSARFO`;
  document.getElementById('category-badge').textContent = meta.group || 'PORTAL CATEGORY';
  document.getElementById('category-page-title').textContent = subCat ? `${meta.title}: ${subCat}` : meta.title;
  document.getElementById('category-page-desc').textContent = meta.description;

  // Breadcrumbs
  const breadcrumbs = document.getElementById('category-breadcrumbs');
  if (breadcrumbs) {
    breadcrumbs.innerHTML = `
      <a href="./index.html" class="hover:text-blue-600">Home</a>
      <span>/</span>
      <span class="font-semibold text-slate-800 dark:text-slate-200">${escapeHTML(meta.title)}</span>
      ${subCat ? `<span>/</span><span>${escapeHTML(subCat)}</span>` : ''}`;
  }

  // Hydrate State dropdown
  const stateFilter = document.getElementById('cat-filter-state');
  const statusFilter = document.getElementById('cat-filter-status');
  const sortSelect = document.getElementById('cat-sort-by');

  INSARFO_CONFIG.indianStatesAndUTs.forEach((st) => {
    const opt = document.createElement('option');
    opt.value = st;
    opt.textContent = st;
    stateFilter.appendChild(opt);
  });

  // Sidebar Category Directory
  const sidebarLinks = document.getElementById('sidebar-category-links');
  if (sidebarLinks && catConfig.flatCategories) {
    sidebarLinks.innerHTML = Object.entries(catConfig.flatCategories)
      .map(
        ([slug, info]) => `
        <li>
          <a href="./category.html?cat=${encodeURIComponent(slug)}" class="flex items-center justify-between py-1.5 px-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${
            slug === catSlug ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold' : 'text-slate-700 dark:text-slate-300'
          }">
            <span>${escapeHTML(info.title)}</span>
            <i class="fa-solid fa-chevron-right text-[10px] opacity-50"></i>
          </a>
        </li>`
      )
      .join('');
  }

  let currentPage = 1;

  function renderCategoryList() {
    const filtered = filterRecords(allRecords, {
      category: catSlug,
      subCategory: subCat,
      state: stateFilter.value,
      status: statusFilter.value
    });
    const sorted = sortRecords(filtered, sortSelect.value);

    document.getElementById('category-total-count').textContent = `${sorted.length} record${sorted.length === 1 ? '' : 's'}`;

    if (sorted.length === 0) {
      container.innerHTML = `
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-2">
          <p class="text-sm font-bold text-slate-900 dark:text-white">No records match the current filter</p>
          <p class="text-xs text-slate-500">Reset state/status filters or browse other portal categories.</p>
        </div>`;
      document.getElementById('category-pagination').innerHTML = '';
      return;
    }

    const totalPages = Math.ceil(sorted.length / INSARFO_CONFIG.itemsPerPage);
    if (currentPage > totalPages) currentPage = 1;
    const slice = sorted.slice((currentPage - 1) * INSARFO_CONFIG.itemsPerPage, currentPage * INSARFO_CONFIG.itemsPerPage);

    container.innerHTML = slice
      .map(
        (item) => `
        <article class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-blue-400 dark:hover:border-blue-700 transition">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
            <div class="flex items-center gap-2 text-[11px]">
              <span class="font-bold text-blue-700 dark:text-blue-400 uppercase">${escapeHTML(item.subCategory || item.categoryLabel)}</span>
              ${item.isDemo ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">DEMO DATA</span>` : ''}
              <span class="text-slate-400">• ${escapeHTML(item.state || 'All India')}</span>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(item.status)}">${escapeHTML(item.status)}</span>
          </div>
          <h2 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            <a href="${getPostRelativeUrl(item.id)}" class="hover:text-blue-700 dark:hover:text-blue-400">${escapeHTML(item.title)}</a>
          </h2>
          <p class="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">${escapeHTML(item.shortDescription)}</p>
          <div class="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <div class="flex flex-wrap gap-3">
              <span>Published: ${formatDate(item.publishedDate)}</span>
              ${item.lastDate ? `<span class="text-amber-700 dark:text-amber-400 font-semibold">Last Date: ${formatDate(item.lastDate)}</span>` : ''}
              ${item.department ? `<span>Authority: ${escapeHTML(item.department)}</span>` : ''}
            </div>
            <a href="${getPostRelativeUrl(item.id)}" class="font-bold text-blue-700 dark:text-blue-400 hover:underline">Open Details &rarr;</a>
          </div>
        </article>`
      )
      .join('');

    const pag = document.getElementById('category-pagination');
    if (totalPages > 1) {
      let html = '';
      for (let i = 1; i <= totalPages; i++) {
        html += `<button data-cat-page="${i}" class="px-3 py-1 rounded text-xs font-semibold ${
          i === currentPage ? 'bg-blue-700 text-white' : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'
        }">${i}</button>`;
      }
      pag.innerHTML = html;
      pag.querySelectorAll('[data-cat-page]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentPage = Number(btn.getAttribute('data-cat-page'));
          renderCategoryList();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
    } else {
      pag.innerHTML = '';
    }
  }

  [stateFilter, statusFilter, sortSelect].forEach((el) => {
    el.addEventListener('change', () => {
      currentPage = 1;
      renderCategoryList();
    });
  });

  renderCategoryList();
}
