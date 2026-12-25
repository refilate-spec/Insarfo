/**
 * Multi-criteria filtering and sorting engine for INSARFO datasets.
 */
export function filterRecords(records, criteria = {}) {
  const {
    query = '',
    category = '',
    subCategory = '',
    state = '',
    qualification = '',
    department = '',
    status = '',
    dateRangeDays = 'all'
  } = criteria;

  const q = query.trim().toLowerCase();
  const now = Date.now();
  const maxAgeMs = dateRangeDays !== 'all' ? Number(dateRangeDays) * 86400000 : null;

  return records.filter((item) => {
    if (category) {
      const catMatch =
        item.category === category ||
        (category === 'trending' && item.trending) ||
        (category === 'syllabus' && (item.category === 'syllabus' || (item.tags || []).some((t) => t.toLowerCase().includes('syllabus')))) ||
        (category === 'updates' && item.importantUpdate);
      if (!catMatch) return false;
    }

    if (subCategory && (item.subCategory || '').toLowerCase() !== subCategory.toLowerCase()) {
      return false;
    }

    if (state && state !== 'All India') {
      const itemState = (item.state || 'All India').toLowerCase();
      if (itemState !== state.toLowerCase() && itemState !== 'all india') return false;
    }

    if (qualification) {
      const quals = Array.isArray(item.qualification) ? item.qualification : [item.qualification || ''];
      const matchQual = quals.some((qv) => String(qv).toLowerCase().includes(qualification.toLowerCase()));
      if (!matchQual) return false;
    }

    if (department && (item.department || '').toLowerCase() !== department.toLowerCase()) {
      return false;
    }

    if (status && (item.status || '').toLowerCase() !== status.toLowerCase()) {
      return false;
    }

    if (maxAgeMs && item.publishedDate) {
      const pubTime = new Date(item.publishedDate).getTime();
      if (!Number.isNaN(pubTime) && now - pubTime > maxAgeMs) return false;
    }

    if (q) {
      const searchableBlob = [
        item.title,
        item.shortDescription,
        item.department,
        item.state,
        item.categoryLabel,
        item.status,
        ...(Array.isArray(item.qualification) ? item.qualification : [item.qualification]),
        ...(Array.isArray(item.tags) ? item.tags : [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const tokens = q.split(/\s+/);
      const everyTokenMatches = tokens.every((tok) => searchableBlob.includes(tok));
      if (!everyTokenMatches) return false;
    }

    return true;
  });
}

/**
 * Sorts filtered records by relevance, latest published date, nearest deadline, or title.
 */
export function sortRecords(records, sortBy = 'latest', query = '') {
  const copy = [...records];
  const q = query.trim().toLowerCase();

  if (sortBy === 'title') {
    return copy.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  }

  if (sortBy === 'oldest') {
    return copy.sort((a, b) => new Date(a.publishedDate || 0) - new Date(b.publishedDate || 0));
  }

  if (sortBy === 'deadline') {
    return copy.sort((a, b) => {
      const da = a.lastDate ? new Date(a.lastDate).getTime() : Number.MAX_SAFE_INTEGER;
      const db = b.lastDate ? new Date(b.lastDate).getTime() : Number.MAX_SAFE_INTEGER;
      return da - db;
    });
  }

  if (sortBy === 'relevance' && q) {
    return copy.sort((a, b) => {
      const score = (item) => {
        let s = 0;
        if ((item.title || '').toLowerCase().includes(q)) s += 10;
        if ((item.department || '').toLowerCase().includes(q)) s += 5;
        if ((item.state || '').toLowerCase().includes(q)) s += 4;
        return s;
      };
      return score(b) - score(a) || new Date(b.publishedDate || 0) - new Date(a.publishedDate || 0);
    });
  }

  return copy.sort((a, b) => new Date(b.publishedDate || 0) - new Date(a.publishedDate || 0));
}
