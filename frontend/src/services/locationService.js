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
