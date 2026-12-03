const {
  createVehicle,
  deleteMerchantVehicle,
  getPublicVehicleById,
  listMerchantVehicles,
  listPublicVehicles,
  updateMerchantVehicle,
} = require('../models/vehicleModel');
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

async function getMyVehicles(req, res, next) {
  try {
    const vehicles = await listMerchantVehicles(req.merchant.id);
    return sendSuccess(res, {
      message: 'Merchant vehicles fetched successfully',
      data: { vehicles },
    });
  } catch (error) {
    return next(error);
  }
}

async function addVehicle(req, res, next) {
  try {
    const {
      vehicle_name = '',
      vehicle_type = '',
      vehicle_capacity = '',
      address = '',
    } = req.body;

    const resolvedName = (vehicle_name || vehicle_type).trim();
    if (!resolvedName || !vehicle_capacity.trim()) {
      return sendError(res, {
        statusCode: 400,
        message: 'Vehicle name and capacity are required',
      });
    }

    if (!address.trim()) {
      return sendError(res, { statusCode: 400, message: 'Address is required' });
    }

    const vehicle = await createVehicle(req.merchant.id, req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Vehicle added successfully',
      data: { vehicle },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, {
        statusCode: 409,
        message: 'A vehicle with this vehicle number already exists',
      });
    }
    return next(error);
  }
}

async function editVehicle(req, res, next) {
  try {
    const vehicleId = Number(req.params.id);
    if (!vehicleId) {
      return sendError(res, { statusCode: 400, message: 'Invalid vehicle ID' });
    }

    const updated = await updateMerchantVehicle(vehicleId, req.merchant.id, req.body);
    if (!updated) {
      return sendError(res, { statusCode: 404, message: 'Vehicle not found for this merchant' });
    }

    return sendSuccess(res, {
      message: 'Vehicle updated successfully',
      data: { vehicle: updated },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, {
        statusCode: 409,
        message: 'A vehicle with this vehicle number already exists',
      });
    }
    return next(error);
  }
}

async function removeVehicle(req, res, next) {
  try {
    const vehicleId = Number(req.params.id);
    if (!vehicleId) {
      return sendError(res, { statusCode: 400, message: 'Invalid vehicle ID' });
    }

    const deleted = await deleteMerchantVehicle(vehicleId, req.merchant.id);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Vehicle not found for this merchant' });
    }

    return sendSuccess(res, { message: 'Vehicle deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVehicles,
  getVehicleDetails,
  getMyVehicles,
  addVehicle,
  editVehicle,
  removeVehicle,
};
