/**
 * AGS ADS — Non-Module Guard & Health Helper
 * Ensures window.INSARFO_ADS exists even if ads-data.js fails to load.
 */
(function () {
  if (!window.INSARFO_ADS || typeof window.INSARFO_ADS !== 'object') {
    window.INSARFO_ADS = {
      enabled: false,
      placements: {
        header: [],
        navigation: [],
        homepage: [],
        sidebar: [],
        articleTop: [],
        articleMiddle: [],
        articleBottom: [],
        resources: []
      }
    };
  }
})();
