const {
  listMerchants,
  getMerchantById,
  updateMerchantStatus,
} = require('../models/adminMerchantModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

async function getMerchants(req, res, next) {
  try {
    const { search = '', status = 'all', page = 1, limit = 20 } = req.query;
    const result = await listMerchants({ search, status, page, limit });
    return sendSuccess(res, {
      message: 'Merchants fetched successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function getMerchantDetails(req, res, next) {
  try {
    const merchantId = Number(req.params.id);
    if (!merchantId) {
      return sendError(res, { statusCode: 400, message: 'Invalid merchant ID' });
    }

    const result = await getMerchantById(merchantId);
    if (!result) {
      return sendError(res, { statusCode: 404, message: 'Merchant not found' });
    }

    return sendSuccess(res, {
      message: 'Merchant details fetched successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function toggleMerchantStatus(req, res, next) {
  try {
    const merchantId = Number(req.params.id);
    const { status } = req.body || {};

    if (!merchantId) {
      return sendError(res, { statusCode: 400, message: 'Invalid merchant ID' });
    }
    if (status !== 'active' && status !== 'blocked') {
      return sendError(res, { statusCode: 400, message: "Status must be 'active' or 'blocked'" });
    }

    const result = await updateMerchantStatus(merchantId, status);
    if (!result) {
      return sendError(res, { statusCode: 404, message: 'Merchant not found' });
    }

    return sendSuccess(res, {
      message: status === 'blocked'
        ? 'Merchant blocked. All their tempos are now hidden from customers.'
        : 'Merchant unblocked successfully.',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMerchants,
  getMerchantDetails,
  toggleMerchantStatus,
};
