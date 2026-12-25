/**
 * INSARFO Security, Formatting, and DOM Utilities
 */

/**
 * Escapes HTML special characters to prevent XSS injection from JSON or query parameters.
 */
export function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validates that external URLs strictly use http:// or https:// protocols.
 */
export function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return '#';
}

/**
 * Formats ISO dates (YYYY-MM-DD) into readable Indian portal format (e.g., 08 Dec 2026).
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return escapeHTML(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Returns Tailwind badge classes tailored to official status strings.
 */
export function getStatusBadgeClass(status) {
  const s = (status || '').toLowerCase();
  if (s.includes('open') || s.includes('declared') || s.includes('active') || s.includes('available')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
  }
  if (s.includes('upcoming') || s.includes('awaited') || s.includes('revised') || s.includes('soon')) {
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  }
  if (s.includes('closed') || s.includes('passed') || s.includes('expired') || s.includes('discontinued')) {
    return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800';
  }
  return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';
}

/**
 * Debounce utility for search inputs.
 */
export function debounce(fn, delay = 220) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Displays a non-intrusive toast notification.
 */
export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const colorMap = {
    info: 'bg-slate-900 text-white border-slate-700',
    success: 'bg-emerald-700 text-white border-emerald-600',
    warning: 'bg-amber-600 text-white border-amber-500'
  };

  const toast = document.createElement('div');
  toast.className = `toast-enter pointer-events-auto px-3.5 py-2.5 rounded-lg border shadow-lg text-xs font-semibold flex items-center gap-2 ${colorMap[type] || colorMap.info}`;
  toast.textContent = message;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 2600);
}

/**
 * Reads URL query parameters safely.
 */
export function getQueryParam(key) {
  const params = new URLSearchParams(window.location.search);
  return params.get(key) || '';
}

/**
 * Builds GitHub Pages subdirectory-safe relative URL for a post.
 */
export function getPostRelativeUrl(postId) {
  return `./view.html?id=${encodeURIComponent(postId)}`;
}

/**
 * Builds absolute shareable URL for the current post.
 */
export function getAbsolutePostUrl(postId) {
  const url = new URL('./view.html', window.location.href);
  url.searchParams.set('id', postId);
  return url.toString();
}
