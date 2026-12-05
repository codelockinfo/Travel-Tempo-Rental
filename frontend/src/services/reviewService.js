import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

function resolveReviewPhotoUrl(photo) {
  if (!photo || typeof photo !== 'string') return null;
  if (photo.startsWith('http') || photo.startsWith('data:')) return photo;
  if (photo.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${photo}`;
  return photo;
}

export function normalizeReview(row) {
  const dateObj = row.created_at ? new Date(row.created_at) : null;
  const dateLabel = dateObj && !Number.isNaN(dateObj.getTime())
    ? dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Recently';

  let rawPhotos = [];
  if (Array.isArray(row.review_images)) {
    rawPhotos = row.review_images;
  } else if (typeof row.review_images === 'string' && row.review_images.trim()) {
    try {
      const parsed = JSON.parse(row.review_images);
      if (Array.isArray(parsed)) rawPhotos = parsed;
    } catch {
      rawPhotos = [];
    }
  }

  if (rawPhotos.length === 0 && row.review_image) {
    rawPhotos = [row.review_image];
  }

  const photos = rawPhotos.map(resolveReviewPhotoUrl).filter(Boolean);

  return {
    id: row.id,
    vehicleId: row.vehicle_id ? Number(row.vehicle_id) : null,
    reviewType: row.review_type || (row.vehicle_id ? 'vehicle' : 'platform'),
    reviewerName: row.reviewer_name || 'Happy Customer',
    mobile: row.reviewer_mobile || '',
    email: row.reviewer_email || '',
    city: row.reviewer_city || '',
    rating: Number(row.rating || 5),
    comment: row.review_text || '',
    dateLabel,
    photos,
    photo: photos[0] || null,
    ownerName: row.owner_name || '',
    vehicleName: row.vehicle_name || '',
  };
}

export async function fetchReviews(arg = null) {
  const params =
    arg && typeof arg === 'object'
      ? arg
      : arg
      ? { vehicleId: arg }
      : {};
  return apiClient.get('/reviews', { params });
}

export async function createReviewApi(payload) {
  return apiClient.post('/reviews', payload);
}
