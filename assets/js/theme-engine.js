import { INSARFO_CONFIG } from './config.js';

export function initThemeEngine() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const dropdown = document.getElementById('theme-dropdown');
  const activeIcon = document.getElementById('theme-active-icon');
  const activeLabel = document.getElementById('theme-active-label');
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(mode) {
    const isDark = mode === 'dark' || (mode === 'system' && mediaQuery.matches);
    document.documentElement.classList.toggle('dark', isDark);

    if (activeIcon) {
      activeIcon.className =
        mode === 'light'
          ? 'fa-solid fa-sun text-amber-500'
          : mode === 'dark'
          ? 'fa-solid fa-moon text-blue-400'
          : 'fa-solid fa-circle-half-stroke';
    }
    if (activeLabel) {
      activeLabel.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);
    }
  }

  const savedTheme = localStorage.getItem(INSARFO_CONFIG.storageKeys.theme) || 'system';
  applyTheme(savedTheme);

  mediaQuery.addEventListener('change', () => {
    const current = localStorage.getItem(INSARFO_CONFIG.storageKeys.theme) || 'system';
    if (current === 'system') applyTheme('system');
  });

  if (toggleBtn && dropdown) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('hidden');
    });

    dropdown.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const choice = btn.getAttribute('data-theme-choice');
        localStorage.setItem(INSARFO_CONFIG.storageKeys.theme, choice);
        applyTheme(choice);
        dropdown.classList.add('hidden');
      });
    });

    document.addEventListener('click', () => dropdown.classList.add('hidden'));
  } else if (toggleBtn) {
    // Cycle Light -> Dark -> System on compact headers without dropdown
    toggleBtn.addEventListener('click', () => {
      const order = ['light', 'dark', 'system'];
      const current = localStorage.getItem(INSARFO_CONFIG.storageKeys.theme) || 'system';
      const next = order[(order.indexOf(current) + 1) % order.length];
      localStorage.setItem(INSARFO_CONFIG.storageKeys.theme, next);
      applyTheme(next);
    });
  }
}
