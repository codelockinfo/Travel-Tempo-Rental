const {
  getTempoById,
  createAdminTempo,
  updateAdminTempo,
  deleteAdminTempo,
} = require('../models/adminTempoModel');
const { getMerchantById } = require('../models/adminMerchantModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

async function getAdminTempoDetails(req, res, next) {
  try {
    const tempoId = Number(req.params.id);
    if (!tempoId) {
      return sendError(res, { statusCode: 400, message: 'Invalid tempo ID' });
    }

    const tempo = await getTempoById(tempoId);
    if (!tempo) {
      return sendError(res, { statusCode: 404, message: 'Tempo not found' });
    }

    return sendSuccess(res, {
      message: 'Tempo details fetched successfully',
      data: { tempo },
    });
  } catch (error) {
    return next(error);
  }
}

async function addAdminMerchantTempo(req, res, next) {
  try {
    const merchantId = Number(req.params.merchantId);
    if (!merchantId) {
      return sendError(res, { statusCode: 400, message: 'Invalid merchant ID' });
    }

    const merchantData = await getMerchantById(merchantId);
    if (!merchantData) {
      return sendError(res, { statusCode: 404, message: 'Merchant not found' });
    }

    const {
      vehicle_name = '',
      vehicle_type = '',
      vehicle_capacity = '',
      address = '',
    } = req.body || {};

    const resolvedName = String(vehicle_name || vehicle_type).trim();
    if (!resolvedName || !String(vehicle_capacity).trim()) {
      return sendError(res, {
        statusCode: 400,
        message: 'Vehicle type and capacity are required',
      });
    }
    if (!String(address).trim()) {
      return sendError(res, { statusCode: 400, message: 'Address is required' });
    }

    const tempo = await createAdminTempo(merchantId, {
      ...req.body,
      city: req.body?.city || merchantData.merchant.city || 'Surat',
      area: req.body?.area !== undefined ? req.body.area : merchantData.merchant.area,
    });
    const refreshed = await getMerchantById(merchantId);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Tempo added successfully',
      data: { tempo, ...(refreshed || {}) },
    });
  } catch (error) {
    return next(error);
  }
}

async function editAdminTempo(req, res, next) {
  try {
    const tempoId = Number(req.params.id);
    if (!tempoId) {
      return sendError(res, { statusCode: 400, message: 'Invalid tempo ID' });
    }

    const {
      vehicle_name,
      vehicle_type,
      vehicle_capacity,
      address,
    } = req.body || {};

    if ((vehicle_name !== undefined || vehicle_type !== undefined) && !String(vehicle_name || vehicle_type).trim()) {
      return sendError(res, { statusCode: 400, message: 'Vehicle type is required' });
    }
    if (vehicle_capacity !== undefined && !String(vehicle_capacity).trim()) {
      return sendError(res, { statusCode: 400, message: 'Vehicle capacity is required' });
    }
    if (address !== undefined && !String(address).trim()) {
      return sendError(res, { statusCode: 400, message: 'Address is required' });
    }

    const tempo = await updateAdminTempo(tempoId, req.body || {});
    if (!tempo) {
      return sendError(res, { statusCode: 404, message: 'Tempo not found' });
    }

    const refreshed = await getMerchantById(tempo.merchant_id);

    return sendSuccess(res, {
      message: 'Tempo updated successfully',
      data: { tempo, ...(refreshed || {}) },
    });
  } catch (error) {
    return next(error);
  }
}

async function toggleAdminTempoStatus(req, res, next) {
  try {
    const tempoId = Number(req.params.id);
    const { status } = req.body || {};

    if (!tempoId) {
      return sendError(res, { statusCode: 400, message: 'Invalid tempo ID' });
    }
    if (!['active', 'inactive', 'busy'].includes(status)) {
      return sendError(res, { statusCode: 400, message: "Status must be 'active', 'inactive', or 'busy'" });
    }

    const tempo = await updateAdminTempo(tempoId, { status });
    if (!tempo) {
      return sendError(res, { statusCode: 404, message: 'Tempo not found' });
    }

    const refreshed = await getMerchantById(tempo.merchant_id);

    return sendSuccess(res, {
      message: `Tempo marked as ${status}.`,
      data: { tempo, ...(refreshed || {}) },
    });
  } catch (error) {
    return next(error);
  }
}

async function removeAdminTempo(req, res, next) {
  try {
    const tempoId = Number(req.params.id);
    if (!tempoId) {
      return sendError(res, { statusCode: 400, message: 'Invalid tempo ID' });
    }

    const existing = await getTempoById(tempoId);
    if (!existing) {
      return sendError(res, { statusCode: 404, message: 'Tempo not found' });
    }

    await deleteAdminTempo(tempoId);
    const refreshed = await getMerchantById(existing.merchant_id);

    return sendSuccess(res, {
      message: 'Tempo deleted successfully',
      data: refreshed || {},
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminTempoDetails,
  addAdminMerchantTempo,
  editAdminTempo,
  toggleAdminTempoStatus,
  removeAdminTempo,
};
