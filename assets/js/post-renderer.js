import { isBookmarked, toggleBookmark } from './bookmark-engine.js';
import { INSARFO_CONFIG } from './config.js';
import { findPostById, loadDataset } from './data-loader.js';
import { updatePostSeoMetadata } from './seo-manager.js';
import { initShareActions } from './share-engine.js';
import { escapeHTML, formatDate, getPostRelativeUrl, getQueryParam, getStatusBadgeClass, sanitizeUrl } from './utilities.js';

function saveRecentlyViewed(post) {
  try {
    const raw = localStorage.getItem(INSARFO_CONFIG.storageKeys.recentlyViewed);
    const list = raw ? JSON.parse(raw) : [];
    const filtered = Array.isArray(list) ? list.filter((x) => x.id !== post.id) : [];
    filtered.unshift({
      id: post.id,
      title: post.title,
      categoryLabel: post.categoryLabel,
      publishedDate: post.publishedDate
    });
    localStorage.setItem(INSARFO_CONFIG.storageKeys.recentlyViewed, JSON.stringify(filtered.slice(0, 8)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function initPostViewPage() {
  const container = document.getElementById('post-detail-container');
  if (!container) return;

  const postId = getQueryParam('id');
  const post = await findPostById(postId);

  if (!post) {
    container.innerHTML = `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
        <div class="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950 text-red-600 mx-auto flex items-center justify-center font-bold text-lg">!</div>
        <h1 class="text-lg font-extrabold text-slate-900 dark:text-white">Record Not Found</h1>
        <p class="text-xs text-slate-500 max-w-md mx-auto">The requested notification ID ("${escapeHTML(postId)}") does not exist or may have been archived.</p>
        <div class="pt-2 flex justify-center gap-2">
          <a href="./index.html" class="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold">Go to Homepage</a>
          <a href="./search.html" class="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold">Search Portal</a>
        </div>
      </div>`;
    return;
  }

  updatePostSeoMetadata(post);
  saveRecentlyViewed(post);
  initShareActions(post);

  // Breadcrumbs
  const bc = document.getElementById('post-breadcrumbs');
  if (bc) {
    bc.innerHTML = `
      <a href="./index.html" class="hover:text-blue-600">Home</a>
      <span>/</span>
      <a href="./category.html?cat=${encodeURIComponent(post.category)}" class="hover:text-blue-600">${escapeHTML(post.categoryLabel)}</a>
      <span>/</span>
      <span class="text-slate-700 dark:text-slate-300 font-medium truncate max-w-xs sm:max-w-md">${escapeHTML(post.title)}</span>`;
  }

  // Render Template A (Detailed Article) or Template B (Quick Information Sheet)
  if (post.templateType === 'article') {
    renderDetailedArticleTemplate(container, post);
  } else {
    renderQuickInformationTemplate(container, post);
  }

  // Bookmark button binding
  const bmBtn = document.getElementById('post-bookmark-btn');
  if (bmBtn) {
    const syncBtn = (saved) => {
      bmBtn.innerHTML = saved
        ? `<i class="fa-solid fa-bookmark text-amber-400"></i> Bookmarked`
        : `<i class="fa-regular fa-bookmark"></i> Bookmark`;
    };
    syncBtn(isBookmarked(post.id));
    bmBtn.addEventListener('click', () => {
      const nowSaved = toggleBookmark(post);
      syncBtn(nowSaved);
    });
  }

  // Load Related Posts & Sidebar Latest
  const all = await loadDataset('all');
  const related = all.filter((x) => x.id !== post.id && x.category === post.category).slice(0, 4);
  const relSec = document.getElementById('related-posts-section');
  const relGrid = document.getElementById('related-posts-grid');
  if (relSec && relGrid && related.length > 0) {
    relSec.classList.remove('hidden');
    relGrid.innerHTML = related
      .map(
        (r) => `
        <a href="${getPostRelativeUrl(r.id)}" class="block p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition">
          <span class="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">${escapeHTML(r.categoryLabel)}</span>
          <h4 class="text-xs font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-2">${escapeHTML(r.title)}</h4>
          <span class="text-[11px] text-slate-400 mt-1.5 block">Published: ${formatDate(r.publishedDate)}</span>
        </a>`
      )
      .join('');
  }

  const sidebarLatest = document.getElementById('sidebar-latest-posts');
  if (sidebarLatest) {
    sidebarLatest.innerHTML = all
      .filter((x) => x.id !== post.id)
      .slice(0, 5)
      .map(
        (item) => `
        <a href="${getPostRelativeUrl(item.id)}" class="block pb-2.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800 group">
          <div class="text-[10px] text-slate-400">${escapeHTML(item.categoryLabel)} • ${formatDate(item.publishedDate)}</div>
          <div class="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 line-clamp-2 mt-0.5">${escapeHTML(item.title)}</div>
        </a>`
      )
      .join('');
  }
}

/**
 * TEMPLATE A: Quick Information Layout (Recruitment, Results, Admit Cards, Answer Keys, Schemes)
 */
function renderQuickInformationTemplate(container, post) {
  const renderKeyValueTable = (title, obj) => {
    if (!obj || typeof obj !== 'object' || Object.keys(obj).length === 0) return '';
    const rows = Object.entries(obj)
      .map(
        ([k, v]) => `
        <tr class="border-b last:border-b-0 border-slate-200 dark:border-slate-800">
          <th class="py-2.5 px-3.5 text-left font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-800/40 w-2/5">${escapeHTML(k)}</th>
          <td class="py-2.5 px-3.5 text-slate-800 dark:text-slate-200">${escapeHTML(v)}</td>
        </tr>`
      )
      .join('');
    return `
      <div class="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div class="px-3.5 py-2 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider">${escapeHTML(title)}</div>
        <table class="w-full text-xs sm:text-sm border-collapse"><tbody>${rows}</tbody></table>
      </div>`;
  };

  const renderBulletSection = (title, items) => {
    if (!Array.isArray(items) || items.length === 0) return '';
    return `
      <div class="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
        <h3 class="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">${escapeHTML(title)}</h3>
        <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          ${items.map((line) => `<li>${escapeHTML(line)}</li>`).join('')}
        </ul>
      </div>`;
  };

  const linksRows = Array.isArray(post.importantLinks)
    ? post.importantLinks
        .map((lnk) => {
          const safeHref = sanitizeUrl(lnk.url);
          const isDemoLink = safeHref === '#' || lnk.isDemo;
          return `
          <tr class="border-b last:border-b-0 border-slate-200 dark:border-slate-800">
            <td class="py-2.5 px-3.5 font-semibold text-slate-800 dark:text-slate-200">${escapeHTML(lnk.label)}</td>
            <td class="py-2.5 px-3.5 text-right">
              ${
                isDemoLink
                  ? `<span class="inline-flex items-center px-2.5 py-1 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-semibold">DEMO PLACEHOLDER</span>`
                  : `<a href="${safeHref}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold">Click Here <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i></a>`
              }
            </td>
          </tr>`;
        })
        .join('')
    : '';

  container.innerHTML = `
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-5">
      <!-- Top Badges & Title -->
      <div class="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">${escapeHTML(post.categoryLabel)}</span>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(post.status)}">${escapeHTML(post.status)}</span>
          ${post.isDemo ? `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">DEMO DATA</span>` : ''}
        </div>
        <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">${escapeHTML(post.title)}</h1>
        <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-1">
          <span><strong>Authority:</strong> ${escapeHTML(post.department || 'Public Authority')}</span>
          <span><strong>Region:</strong> ${escapeHTML(post.state || 'All India')}</span>
          <span><strong>Published:</strong> ${formatDate(post.publishedDate)}</span>
          ${post.lastUpdatedDate ? `<span><strong>Updated:</strong> ${formatDate(post.lastUpdatedDate)}</span>` : ''}
          ${post.lastVerifiedDate ? `<span class="text-emerald-700 dark:text-emerald-400"><strong>Verified:</strong> ${formatDate(post.lastVerifiedDate)}</span>` : ''}
        </div>
      </div>

      <!-- Short Overview -->
      <div class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
        ${escapeHTML(post.detailedInformation || post.shortDescription)}
      </div>

      <!-- Two-Column Dates & Application Fee -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${renderKeyValueTable('Important Dates', post.importantDates)}
        ${renderKeyValueTable('Application Fee & Details', post.applicationFee)}
      </div>

      <!-- Eligibility & Vacancy / Highlights -->
      ${renderKeyValueTable('Eligibility & Qualification Criteria', post.eligibility)}

      <!-- Selection Process, Required Documents, How to Apply -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${renderBulletSection('Selection Process', post.selectionProcess)}
        ${renderBulletSection('Required Documents', post.requiredDocuments)}
      </div>
      ${renderBulletSection('How to Apply / Access Steps', post.howToApply)}

      <!-- Important Links Table -->
      ${
        linksRows
          ? `<div class="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div class="px-3.5 py-2 bg-blue-900 text-white text-xs font-bold uppercase tracking-wider">Official & Important Links</div>
              <table class="w-full text-xs sm:text-sm border-collapse"><tbody>${linksRows}</tbody></table>
            </div>`
          : ''
      }

      <!-- Source Reference & Verification Note -->
      <div class="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs space-y-1 text-slate-600 dark:text-slate-400">
        <div><strong>Source Reference:</strong> ${escapeHTML(post.sourceName || 'Official Portal')} ${
          post.officialSourceUrl && sanitizeUrl(post.officialSourceUrl) !== '#'
            ? `(<a href="${sanitizeUrl(post.officialSourceUrl)}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline">${escapeHTML(post.officialSourceUrl)}</a>)`
            : ''
        }</div>
        ${post.accuracyNotes ? `<div><strong>Verification Note:</strong> ${escapeHTML(post.accuracyNotes)}</div>` : ''}
      </div>
    </div>`;
}

/**
 * TEMPLATE B: Detailed Article & Knowledge Guide Layout (Blog, Guides, Research, Resources)
 */
function renderDetailedArticleTemplate(container, post) {
  const sections = Array.isArray(post.sections) ? post.sections : [];

  // Build Sidebar Table of Contents
  const tocCard = document.getElementById('article-toc-card');
  const tocList = document.getElementById('article-toc-list');
  if (tocCard && tocList && sections.length > 0) {
    tocCard.classList.remove('hidden');
    tocList.innerHTML = sections
      .map(
        (sec, idx) =>
          `<li><a href="#art-sec-${idx}" class="hover:text-blue-600 dark:hover:text-blue-400 block py-0.5">&bull; ${escapeHTML(sec.heading)}</a></li>`
      )
      .join('');
  }

  const sectionsHtml = sections
    .map(
      (sec, idx) => `
      <section id="art-sec-${idx}" class="space-y-2">
        <h2>${escapeHTML(sec.heading)}</h2>
        <p>${escapeHTML(sec.content)}</p>
        ${
          Array.isArray(sec.bullets) && sec.bullets.length > 0
            ? `<ul>${sec.bullets.map((b) => `<li>${escapeHTML(b)}</li>`).join('')}</ul>`
            : ''
        }
      </section>`
    )
    .join('');

  container.innerHTML = `
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-7 space-y-5">
      <div class="space-y-2.5 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">${escapeHTML(post.categoryLabel)}</span>
          ${post.isDemo ? `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">DEMO GUIDE</span>` : ''}
          ${post.readTime ? `<span class="text-xs text-slate-500"><i class="fa-regular fa-clock mr-1"></i>${escapeHTML(post.readTime)}</span>` : ''}
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">${escapeHTML(post.title)}</h1>
        <p class="text-sm text-slate-600 dark:text-slate-400">${escapeHTML(post.shortDescription)}</p>
        <div class="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
          <span>Published: ${formatDate(post.publishedDate)}</span>
          ${post.lastVerifiedDate ? `<span>Last Verified: ${formatDate(post.lastVerifiedDate)}</span>` : ''}
          <span>Region: ${escapeHTML(post.state || 'All India')}</span>
        </div>
      </div>

      <div class="insarfo-prose text-sm text-slate-800 dark:text-slate-200">
        ${post.detailedInformation ? `<p>${escapeHTML(post.detailedInformation)}</p>` : ''}
        ${sectionsHtml}
      </div>

      ${
        post.sourceName
          ? `<div class="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <strong>Reference & Verification:</strong> ${escapeHTML(post.sourceName)}
            </div>`
          : ''
      }
    </div>`;

  // Reading Progress Bar Listener
  const progressBar = document.getElementById('reading-progress-bar');
  if (progressBar) {
    window.addEventListener(
      'scroll',
      () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
        progressBar.style.width = `${pct}%`;
      },
      { passive: true }
    );
  }
}
