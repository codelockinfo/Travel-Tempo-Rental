import apiClient from './apiClient';

export function normalizeReview(row) {
  const dateObj = row.created_at ? new Date(row.created_at) : null;
  const dateLabel = dateObj && !Number.isNaN(dateObj.getTime())
    ? dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Recently';

  return {
    id: row.id,
    vehicleId: Number(row.vehicle_id),
    reviewerName: row.reviewer_name || 'Happy Customer',
    rating: Number(row.rating || 5),
    comment: row.review_text || '',
    dateLabel,
    photo: row.review_image || null,
    ownerName: row.owner_name || '',
    vehicleName: row.vehicle_name || '',
  };
}

export async function fetchReviews(vehicleId = null) {
  const params = vehicleId ? { vehicleId } : {};
  return apiClient.get('/reviews', { params });
}

export async function createReviewApi(payload) {
  return apiClient.post('/reviews', payload);
}
