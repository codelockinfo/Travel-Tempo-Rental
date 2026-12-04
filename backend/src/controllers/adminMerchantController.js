const bcrypt = require('bcryptjs');
const {
  listMerchants,
  getMerchantById,
  findMerchantConflict,
  createAdminMerchant,
  updateAdminMerchant,
  deleteAdminMerchant,
  updateMerchantStatus,
} = require('../models/adminMerchantModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateMerchantPayload(body = {}, { isEdit = false } = {}) {
  const cleanName = String(body.name || '').trim();
  const cleanMobile = String(body.mobile_number || '').trim();
  const rawEmail = String(body.email || '').trim();
  const cleanEmail = rawEmail ? rawEmail.toLowerCase() : null;
  const cleanAddress = String(body.address || '').trim() || null;
  const rawPassword = typeof body.password === 'string' ? body.password : '';

  if (!cleanName) {
    return { error: 'Owner / Merchant name is required.' };
  }
  if (!cleanMobile || cleanMobile.replace(/\D/g, '').length < 10) {
    return { error: 'Valid 10-digit mobile number is required.' };
  }
  if (cleanEmail && !EMAIL_REGEX.test(cleanEmail)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!isEdit && (!rawPassword || rawPassword.length < 6)) {
    return { error: 'Password must be at least 6 characters.' };
  }
  if (isEdit && rawPassword && rawPassword.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  return {
    data: {
      name: cleanName,
      mobile_number: cleanMobile,
      email: cleanEmail,
      address: cleanAddress,
      password: rawPassword || null,
    },
  };
}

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

async function addAdminMerchant(req, res, next) {
  try {
    const { error, data } = validateMerchantPayload(req.body, { isEdit: false });
    if (error) {
      return sendError(res, { statusCode: 400, message: error });
    }

    const conflict = await findMerchantConflict({
      mobile_number: data.mobile_number,
      email: data.email,
    });
    if (conflict) {
      return sendError(res, {
        statusCode: 409,
        message: 'Merchant already registered with this mobile number or email',
      });
    }

    const password_hash = await bcrypt.hash(data.password, 10);
    const result = await createAdminMerchant({
      name: data.name,
      mobile_number: data.mobile_number,
      email: data.email,
      address: data.address,
      password_hash,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Merchant created successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function editAdminMerchant(req, res, next) {
  try {
    const merchantId = Number(req.params.id);
    if (!merchantId) {
      return sendError(res, { statusCode: 400, message: 'Invalid merchant ID' });
    }

    const existing = await getMerchantById(merchantId);
    if (!existing) {
      return sendError(res, { statusCode: 404, message: 'Merchant not found' });
    }

    const { error, data } = validateMerchantPayload(req.body, { isEdit: true });
    if (error) {
      return sendError(res, { statusCode: 400, message: error });
    }

    const conflict = await findMerchantConflict({
      mobile_number: data.mobile_number,
      email: data.email,
      excludeId: merchantId,
    });
    if (conflict) {
      return sendError(res, {
        statusCode: 409,
        message: 'Another merchant is already registered with this mobile number or email',
      });
    }

    const password_hash = data.password ? await bcrypt.hash(data.password, 10) : null;
    const result = await updateAdminMerchant(merchantId, {
      name: data.name,
      mobile_number: data.mobile_number,
      email: data.email,
      address: data.address,
      password_hash,
    });

    return sendSuccess(res, {
      message: 'Merchant updated successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function removeAdminMerchant(req, res, next) {
  try {
    const merchantId = Number(req.params.id);
    if (!merchantId) {
      return sendError(res, { statusCode: 400, message: 'Invalid merchant ID' });
    }

    const deleted = await deleteAdminMerchant(merchantId);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Merchant not found' });
    }

    return sendSuccess(res, {
      message: 'Merchant deleted successfully',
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
  addAdminMerchant,
  editAdminMerchant,
  removeAdminMerchant,
  toggleMerchantStatus,
};
