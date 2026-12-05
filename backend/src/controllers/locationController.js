const locationService = require('../services/locationService');
const { sendError, sendSuccess } = require('../utils/apiResponse');

async function getAutocomplete(req, res, next) {
  try {
    const { input = '', sessionToken = '' } = req.query;
    if (String(input).trim().length < 2) {
      return sendSuccess(res, {
        message: 'Enter at least 2 characters',
        data: { suggestions: [] },
      });
    }

    const suggestions = await locationService.autocomplete({ input, sessionToken });
    return sendSuccess(res, {
      message: 'Location suggestions fetched',
      data: { suggestions },
    });
  } catch (error) {
    if (error.code === 'GOOGLE_API_KEY_MISSING') {
      return sendError(res, { statusCode: 503, message: error.message });
    }
    return next(error);
  }
}

async function selectLocation(req, res, next) {
  try {
    const { placeId = '', sessionToken = '', manualLocation = null } = req.body;
    const location = await locationService.selectLocation({
      placeId,
      sessionToken,
      manualLocation,
    });
    return sendSuccess(res, {
      message: 'Location selected',
      data: { location },
    });
  } catch (error) {
    if (error.code === 'GOOGLE_API_KEY_MISSING') {
      return sendError(res, { statusCode: 503, message: error.message });
    }
    return next(error);
  }
}

async function getNearbyAreas(req, res, next) {
  try {
    const {
      city = '',
      area = '',
      lat = null,
      lng = null,
      limit = 7,
    } = req.query;

    const result = await locationService.getNearbyAreas({
      city,
      area,
      lat,
      lng,
      limit,
    });

    return sendSuccess(res, {
      message: 'Nearby areas fetched',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAutocomplete,
  selectLocation,
  getNearbyAreas,
};
