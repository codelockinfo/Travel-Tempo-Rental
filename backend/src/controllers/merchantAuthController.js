const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const {
  createMerchant,
  findExistingMerchant,
  findMerchantByMobileOrEmail,
} = require('../models/merchantAuthModel');
const { createAdminNotification } = require('../models/adminNotificationModel');
const { sendError, sendSuccess } = require('../utils/apiResponse');

function signMerchantToken(merchant) {
  return jwt.sign(
    { id: merchant.id, role: 'merchant' },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn || '7d' }
  );
}

async function registerMerchant(req, res, next) {
  try {
    const {
      name = '',
      mobile_number = '',
      email = '',
      password = '',
      address = '',
      city = 'Surat',
      area = '',
    } = req.body;

    const cleanName = name.trim();
    const cleanMobile = mobile_number.trim();
    const cleanEmail = email.trim() ? email.trim().toLowerCase() : null;

    if (!cleanName) {
      return sendError(res, { statusCode: 400, message: 'Name is required' });
    }
    if (!cleanMobile || cleanMobile.replace(/\D/g, '').length < 10) {
      return sendError(res, { statusCode: 400, message: 'Valid 10-digit mobile number is required' });
    }
    if (!password || password.length < 6) {
      return sendError(res, { statusCode: 400, message: 'Password must be at least 6 characters' });
    }

    const existing = await findExistingMerchant({ mobile_number: cleanMobile, email: cleanEmail });
    if (existing) {
      return sendError(res, {
        statusCode: 409,
        message: 'Merchant already registered with this mobile number or email',
      });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const merchant = await createMerchant({
      name: cleanName,
      mobile_number: cleanMobile,
      email: cleanEmail,
      password_hash,
      address: address.trim() || null,
      city: city.trim() || 'Surat',
      area: area.trim() || null,
    });

    try {
      await createAdminNotification({
        type: 'merchant_joined',
        title: 'New Merchant Joined',
        message: `${cleanName} (${cleanMobile}) registered as a merchant.`,
        reference_id: merchant.id,
        link: `/admin/merchants/${merchant.id}`,
      });
    } catch {
      // Do not block merchant registration if notification insert fails
    }

    const token = signMerchantToken(merchant);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Merchant registered successfully',
      data: { token, merchant },
    });
  } catch (error) {
    return next(error);
  }
}

async function loginMerchant(req, res, next) {
  try {
    const { identifier = '', password = '' } = req.body;
    if (!identifier.trim() || !password) {
      return sendError(res, {
        statusCode: 400,
        message: 'Mobile number/email and password are required',
      });
    }

    const merchantRow = await findMerchantByMobileOrEmail(identifier);
    if (!merchantRow || !merchantRow.password_hash) {
      return sendError(res, { statusCode: 401, message: 'Invalid credentials' });
    }

    if (merchantRow.status !== 'active') {
      return sendError(res, { statusCode: 403, message: 'Your merchant account is blocked' });
    }

    const isMatch = await bcrypt.compare(password, merchantRow.password_hash);
    if (!isMatch) {
      return sendError(res, { statusCode: 401, message: 'Invalid credentials' });
    }

    const { password_hash: _removed, ...merchant } = merchantRow;
    const token = signMerchantToken(merchant);

    return sendSuccess(res, {
      message: 'Login successful',
      data: { token, merchant },
    });
  } catch (error) {
    return next(error);
  }
}

async function getMerchantProfile(req, res) {
  return sendSuccess(res, {
    message: 'Merchant profile fetched',
    data: { merchant: req.merchant },
  });
}

module.exports = {
  registerMerchant,
  loginMerchant,
  getMerchantProfile,
};
