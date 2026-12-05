const tempoSearchService = require('../services/tempoSearchService');
const googlePlacesService = require('../services/googlePlacesService');
const { sendError, sendSuccess } = require('../utils/apiResponse');

async function searchTempos(req, res, next) {
  try {
    const {
      city = '',
      area = '',
      lat = null,
      lng = null,
      radius = 15,
      vehicleType = '',
      minRating = 0,
      query = '',
    } = req.query;

    const result = await tempoSearchService.searchTempos({
      city,
      area,
      latitude: lat,
      longitude: lng,
      radiusKm: radius,
      vehicleType,
      minRating,
      query,
    });

    return sendSuccess(res, {
      message: 'Tempo search completed',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function getGoogleTempoRentals(req, res, next) {
  try {
    const { location = '', city = '', area = '', lat = null, lng = null, radius = 15 } = req.query;
    const targetCity = city || location;
    if (!targetCity && (!lat || !lng)) {
      return sendError(res, {
        statusCode: 400,
        message: 'location, city, or lat/lng coordinates are required',
      });
    }

    const businesses = await googlePlacesService.searchTempoRentals({
      city: targetCity,
      area,
      latitude: lat,
      longitude: lng,
      radiusKm: radius,
    });

    return sendSuccess(res, {
      message: 'Google tempo rental businesses fetched',
      data: { businesses },
    });
  } catch (error) {
    if (error.code === 'GOOGLE_API_KEY_MISSING') {
      return sendError(res, { statusCode: 503, message: error.message });
    }
    return next(error);
  }
}

async function proxyPlacePhoto(req, res, next) {
  try {
    const { name = '', maxWidthPx = 500 } = req.query;
    if (!name || !String(name).startsWith('places/')) {
      return sendError(res, { statusCode: 400, message: 'Valid Google place photo name is required' });
    }

    const upstream = await googlePlacesService.fetchPlacePhoto(name, maxWidthPx);
    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    const arrayBuffer = await upstream.arrayBuffer();
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(Buffer.from(arrayBuffer));
  } catch (error) {
    return next(error);
  }
}

async function getGooglePlaceDetails(req, res, next) {
  try {
    const { placeId } = req.params;
    const business = await googlePlacesService.getTempoPlaceDetails(placeId);
    return sendSuccess(res, {
      message: 'Google place details fetched',
      data: { business },
    });
  } catch (error) {
    if (error.code === 'GOOGLE_API_KEY_MISSING') {
      return sendError(res, { statusCode: 503, message: error.message });
    }
    return next(error);
  }
}

module.exports = {
  searchTempos,
  getGoogleTempoRentals,
  getGooglePlaceDetails,
  proxyPlacePhoto,
};
