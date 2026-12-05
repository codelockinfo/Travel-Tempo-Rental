const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { findMerchantById } = require('../models/merchantAuthModel');
const {
  createVehicle,
  deleteMerchantVehicle,
  getPublicVehicleById,
  listMerchantVehicles,
  listPublicVehicles,
  updateMerchantVehicle,
} = require('../models/vehicleModel');
const {
  notifyCallNowClicked,
  notifyNewVehicle,
} = require('../services/slackNotificationService');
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

    const resolvedName = String(vehicle_name || vehicle_type || '').trim();
    const cleanCapacity = String(vehicle_capacity || '').trim();
    const cleanAddress = String(address || '').trim();

    if (
      !resolvedName ||
      (resolvedName.match(/[a-zA-Z0-9]/g) || []).length < 2 ||
      !cleanCapacity ||
      (cleanCapacity.match(/[a-zA-Z0-9]/g) || []).length < 2
    ) {
      return sendError(res, {
        statusCode: 400,
        message: 'Valid vehicle type and capacity are required (at least 2 characters)',
      });
    }

    if (!cleanAddress || cleanAddress.length < 3) {
      return sendError(res, { statusCode: 400, message: 'Valid address is required (at least 3 characters)' });
    }

    const vehicle = await createVehicle(req.merchant.id, req.body);
    void notifyNewVehicle({ vehicle, merchant: req.merchant });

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

async function resolveOptionalCustomer(req) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.slice(7).trim();
    if (!token) return null;
    const decoded = jwt.verify(token, env.jwt.secret);
    if (!decoded?.id || decoded.role !== 'merchant') return null;
    const merchant = await findMerchantById(decoded.id);
    if (!merchant) return null;
    return { id: merchant.id, name: merchant.name };
  } catch {
    return null;
  }
}

async function trackVehicleCallClick(req, res, next) {
  try {
    const vehicleId = Number(req.params.id);
    if (!vehicleId) {
      return sendError(res, { statusCode: 400, message: 'Invalid vehicle ID' });
    }

    const vehicle = await getPublicVehicleById(vehicleId);
    if (!vehicle) {
      return sendError(res, { statusCode: 404, message: 'Vehicle not found' });
    }

    const customer = await resolveOptionalCustomer(req);
    const source = String(req.body?.source || 'Website').trim().slice(0, 120) || 'Website';

    void notifyCallNowClicked({
      vehicle,
      customer,
      source,
      clickedAt: new Date(),
    });

    return sendSuccess(res, {
      message: 'Call click tracked',
      data: { vehicleId: vehicle.id },
    });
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
  trackVehicleCallClick,
};
