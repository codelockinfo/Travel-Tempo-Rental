const { listPublicVehicles, getPublicVehicleById } = require('../models/vehicleModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

async function getVehicles(req, res, next) {
  try {
    const { search = '', city = '', area = '', vehicleType = '', page = 1, limit = 20 } = req.query;
    const vehicles = await listPublicVehicles({ search, city, area, vehicleType, page, limit });
    return sendSuccess(res, {
      message: 'Vehicles fetched successfully',
      data: { vehicles },
    });
  } catch (error) {
    return next(error);
  }
}

async function getVehicleDetails(req, res, next) {
  try {
    const vehicleId = Number(req.params.id);
    if (!vehicleId) {
      return sendError(res, { statusCode: 400, message: 'Invalid vehicle ID' });
    }

    const vehicle = await getPublicVehicleById(vehicleId);
    if (!vehicle) {
      return sendError(res, { statusCode: 404, message: 'Vehicle not found or unavailable' });
    }

    return sendSuccess(res, {
      message: 'Vehicle details fetched successfully',
      data: { vehicle },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVehicles,
  getVehicleDetails,
};
