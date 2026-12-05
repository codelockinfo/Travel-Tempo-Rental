import apiClient from './apiClient';

export async function fetchLocationAutocomplete({ input, sessionToken }) {
  return apiClient.get('/locations/autocomplete', {
    params: { input, sessionToken },
  });
}

export async function selectPlaceLocation({ placeId, sessionToken, manualLocation = null }) {
  return apiClient.post('/locations/select', {
    placeId,
    sessionToken,
    manualLocation,
  });
}

export async function fetchNearbyAreas({
  city = '',
  area = '',
  lat = null,
  lng = null,
  limit = 7,
} = {}) {
  const params = { limit };
  if (city) params.city = city;
  if (area) params.area = area;
  if (lat !== null && lat !== undefined && lat !== '') params.lat = lat;
  if (lng !== null && lng !== undefined && lng !== '') params.lng = lng;
  return apiClient.get('/locations/nearby-areas', { params });
}
