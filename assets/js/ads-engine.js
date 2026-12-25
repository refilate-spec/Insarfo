import { escapeHTML, sanitizeUrl } from './utilities.js';

/**
 * Renders configured AGS Ads from global window.INSARFO_ADS into placement containers.
 * Enforces active flags, start/end date validation, priority sorting, and hides empty slots.
 */
export function initAdsEngine() {
  const config = window.INSARFO_ADS;
  if (!config || !config.enabled || !config.placements) return;

  const todayStr = new Date().toISOString().split('T')[0];

  Object.entries(config.placements).forEach(([placementKey, adsList]) => {
    const container = document.getElementById(`ags-ad-${placementKey}`);
    if (!container || !Array.isArray(adsList) || adsList.length === 0) {
      if (container) container.classList.add('hidden');
      return;
    }

    // Filter active, non-expired, started ads
    const validAds = adsList
      .filter((ad) => {
        if (!ad || !ad.active) return false;
        if (ad.startDate && todayStr < ad.startDate) return false;
        if (ad.endDate && todayStr > ad.endDate) return false;
        return true;
      })
      .sort((a, b) => (a.priority || 99) - (b.priority || 99));

    if (validAds.length === 0) {
      container.classList.add('hidden');
      return;
    }

    const activeAd = validAds[0];
    const destUrl = sanitizeUrl(activeAd.destinationUrl);
    const isSidebar = placementKey === 'sidebar' || placementKey === 'resources';

    container.innerHTML = isSidebar
      ? `
      <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-xs">
        <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 mb-2">
          <span>Sponsored • ${escapeHTML(activeAd.advertiser || 'Partner')}</span>
          <span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">AGS Ad</span>
        </div>
        ${
          activeAd.image
            ? `<img src="${escapeHTML(activeAd.image)}" alt="${escapeHTML(activeAd.title)}" loading="lazy" class="w-full h-32 object-cover rounded-lg mb-2.5 border border-slate-100 dark:border-slate-800" />`
            : ''
        }
        <h4 class="text-xs font-bold text-slate-900 dark:text-white mb-1">${escapeHTML(activeAd.title)}</h4>
        <p class="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed mb-2.5">${escapeHTML(activeAd.description)}</p>
        <a href="${destUrl}" target="_blank" rel="noopener noreferrer sponsored" class="inline-flex items-center justify-center w-full py-1.5 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition">
          Learn More <i class="fa-solid fa-arrow-up-right-from-square text-[10px] ml-1.5"></i>
        </a>
      </div>`
      : `
      <div class="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 px-3.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div class="flex items-start sm:items-center gap-2.5 min-w-0">
          <span class="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400">Sponsored</span>
          <div class="min-w-0">
            <span class="font-bold text-slate-900 dark:text-white">${escapeHTML(activeAd.title)}</span>
            <span class="text-slate-600 dark:text-slate-400 ml-1.5 hidden md:inline">— ${escapeHTML(activeAd.description)}</span>
          </div>
        </div>
        <a href="${destUrl}" target="_blank" rel="noopener noreferrer sponsored" class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-semibold transition">
          Visit ${escapeHTML(activeAd.advertiser || 'Offer')} <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
        </a>
      </div>`;

    container.classList.remove('hidden');
  });
}
