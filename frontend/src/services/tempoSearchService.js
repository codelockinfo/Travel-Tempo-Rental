import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';

export async function searchTemposByLocation({
  city = '',
  area = '',
  lat = null,
  lng = null,
  radius = 15,
  vehicleType = '',
  minRating = 0,
  query = '',
} = {}) {
  const params = { radius };
  if (city) params.city = city;
  if (area) params.area = area;
  if (lat !== null && lng !== null) {
    params.lat = lat;
    params.lng = lng;
  }
  if (vehicleType && vehicleType !== 'All') params.vehicleType = vehicleType;
  if (minRating > 0) params.minRating = minRating;
  if (query) params.query = query;

  return apiClient.get('/tempos/search', { params });
}

export async function fetchGooglePlaceDetails(placeId) {
  return apiClient.get(`/places/details/${encodeURIComponent(placeId)}`);
}

export function getGooglePlacePhotoUrl(photoName, maxWidthPx = 500) {
  if (!photoName) return null;
  return `${APP_CONFIG.apiBaseUrl}/places/photo?name=${encodeURIComponent(photoName)}&maxWidthPx=${maxWidthPx}`;
}
