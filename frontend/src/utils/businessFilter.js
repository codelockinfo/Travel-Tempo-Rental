/**
 * Filters Google Places fallback businesses consistently across Home, Nearby, and Search pages.
 */
export function filterGoogleBusinesses(
  businesses = [],
  { query = '', category = 'All', area = '', minRating = 0 } = {}
) {
  if (!Array.isArray(businesses) || businesses.length === 0) return [];

  const cleanQuery = String(query || '').trim().toLowerCase();
  const cleanCategory = String(category || 'All').trim().toLowerCase();
  const cleanArea = String(area || '').trim().toLowerCase();
  const minRatingNum = Number(minRating) || 0;

  return businesses.filter((biz) => {
    const name = String(biz.businessName || '').toLowerCase();
    const address = String(biz.address || '').toLowerCase();
    const catLabel = String(biz.categoryLabel || '').toLowerCase();
    const combined = `${name} ${catLabel} ${address}`;

    if (cleanCategory && cleanCategory !== 'all') {
      if (!combined.includes(cleanCategory)) return false;
    }

    if (cleanArea && cleanArea !== 'all areas') {
      if (!address.includes(cleanArea) && !name.includes(cleanArea)) return false;
    }

    if (minRatingNum > 0) {
      if (biz.rating === null || Number(biz.rating) < minRatingNum) return false;
    }

    if (cleanQuery) {
      if (!combined.includes(cleanQuery)) return false;
    }

    return true;
  });
}
