const googlePlacesService = require('./googlePlacesService');

async function autocomplete({ input, sessionToken }) {
  return googlePlacesService.autocompleteLocations({ input, sessionToken });
}

async function selectLocation({ placeId, sessionToken, manualLocation }) {
  if (placeId) {
    return googlePlacesService.getPlaceDetails({ placeId, sessionToken });
  }

  if (manualLocation && manualLocation.city) {
    return {
      placeId: null,
      name: manualLocation.name || manualLocation.city,
      formattedAddress: manualLocation.formattedAddress || manualLocation.city,
      area: manualLocation.area || '',
      city: manualLocation.city,
      state: manualLocation.state || '',
      country: manualLocation.country || 'India',
      latitude: manualLocation.latitude ?? null,
      longitude: manualLocation.longitude ?? null,
    };
  }

  const err = new Error('placeId or manualLocation is required');
  err.statusCode = 400;
  throw err;
}

module.exports = {
  autocomplete,
  selectLocation,
};
