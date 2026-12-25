import { INSARFO_CONFIG } from './config.js';
import { escapeHTML, getPostRelativeUrl, showToast } from './utilities.js';

export function getBookmarks() {
  try {
    const raw = localStorage.getItem(INSARFO_CONFIG.storageKeys.bookmarks);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isBookmarked(postId) {
  return getBookmarks().some((b) => b.id === postId);
}

export function toggleBookmark(post) {
  if (!post || !post.id) return false;
  const list = getBookmarks();
  const idx = list.findIndex((b) => b.id === post.id);

  if (idx >= 0) {
    list.splice(idx, 1);
    localStorage.setItem(INSARFO_CONFIG.storageKeys.bookmarks, JSON.stringify(list));
    showToast('Removed from Saved Bookmarks', 'info');
    updateBookmarkBadge();
    return false;
  } else {
    list.unshift({
      id: post.id,
      title: post.title,
      categoryLabel: post.categoryLabel || post.category,
      savedAt: new Date().toISOString()
    });
    localStorage.setItem(INSARFO_CONFIG.storageKeys.bookmarks, JSON.stringify(list));
    showToast('Saved to Bookmarks', 'success');
    updateBookmarkBadge();
    return true;
  }
}

export function updateBookmarkBadge() {
  const badge = document.getElementById('bookmark-count-badge');
  if (!badge) return;
  const count = getBookmarks().length;
  badge.textContent = String(count);
  badge.classList.toggle('hidden', count === 0);
}

export function renderBookmarksDrawer() {
  const body = document.getElementById('bookmarks-modal-body');
  if (!body) return;
  const list = getBookmarks();

  if (list.length === 0) {
    body.innerHTML = `
      <div class="text-center py-12 text-slate-500 space-y-2">
        <i class="fa-regular fa-bookmark text-2xl text-slate-400"></i>
        <p class="text-xs font-medium">No bookmarked notifications yet.</p>
        <p class="text-[11px] text-slate-400">Click Bookmark on any post to save it locally on this device.</p>
      </div>`;
    return;
  }

  body.innerHTML = list
    .map(
      (item) => `
      <div class="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-start justify-between gap-2">
        <a href="${getPostRelativeUrl(item.id)}" class="flex-1 min-w-0">
          <span class="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">${escapeHTML(item.categoryLabel)}</span>
          <h4 class="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 hover:underline mt-0.5">${escapeHTML(item.title)}</h4>
        </a>
        <button data-remove-bookmark="${escapeHTML(item.id)}" type="button" title="Remove" class="text-slate-400 hover:text-red-500 p-1">
          <i class="fa-solid fa-trash-can text-xs"></i>
        </button>
      </div>`
    )
    .join('');

  body.querySelectorAll('[data-remove-bookmark]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-remove-bookmark');
      toggleBookmark({ id });
      renderBookmarksDrawer();
    });
  });
}

export function initBookmarkModal() {
  updateBookmarkBadge();
  const modal = document.getElementById('bookmarks-modal');
  const openBtn = document.getElementById('open-bookmarks-btn');
  const closeBtn = document.getElementById('close-bookmarks-btn');

  if (openBtn && modal) {
    openBtn.addEventListener('click', () => {
      renderBookmarksDrawer();
      modal.classList.remove('hidden');
    });
  }
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }
}
