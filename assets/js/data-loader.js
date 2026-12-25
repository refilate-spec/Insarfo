import { INSARFO_CONFIG } from './config.js';

const memoryCache = new Map();

/**
 * Fetches a single JSON file safely with graceful fallback for missing or malformed files.
 */
export async function fetchJsonSafe(path, fallback = []) {
  if (memoryCache.has(path)) {
    return memoryCache.get(path);
  }
  try {
    const response = await fetch(path, { cache: 'default' });
    if (!response.ok) {
      console.warn(`[INSARFO] Dataset unavailable (${response.status}): ${path}`);
      return fallback;
    }
    const data = await response.json();
    memoryCache.set(path, data);
    return data;
  } catch (err) {
    console.warn(`[INSARFO] Error parsing JSON from ${path}:`, err.message);
    return fallback;
  }
}

/**
 * Loads the centralized category taxonomy from data/categories.json.
 */
export async function loadCategoriesConfig() {
  return await fetchJsonSafe('./data/categories.json', { groups: [], flatCategories: {} });
}

/**
 * Loads records for a specific dataset key (e.g., 'jobs', 'results') or all datasets combined.
 */
export async function loadDataset(datasetKey = 'all') {
  if (datasetKey && datasetKey !== 'all') {
    const fileEntry = INSARFO_CONFIG.dataFiles.find((f) => f.key === datasetKey);
    if (fileEntry) {
      const items = await fetchJsonSafe(fileEntry.path, []);
      return Array.isArray(items) ? items : [];
    }
  }

  // Load all datasets in parallel and merge
  const results = await Promise.all(
    INSARFO_CONFIG.dataFiles.map(async (file) => {
      const records = await fetchJsonSafe(file.path, []);
      return Array.isArray(records) ? records : [];
    })
  );

  const merged = results.flat();
  // Sort newest published date first by default
  return merged.sort((a, b) => new Date(b.publishedDate || 0) - new Date(a.publishedDate || 0));
}

/**
 * Finds a single post record by its unique ID across all datasets.
 */
export async function findPostById(postId) {
  if (!postId) return null;
  const all = await loadDataset('all');
  return all.find((item) => item.id === postId) || null;
}
