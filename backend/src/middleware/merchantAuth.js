const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { findMerchantById } = require('../models/merchantAuthModel');
const { sendError } = require('../utils/apiResponse');

async function merchantAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return sendError(res, { statusCode: 401, message: 'Merchant login required' });
    }

    const decoded = jwt.verify(token, env.jwt.secret);
    if (!decoded || decoded.role !== 'merchant' || !decoded.id) {
      return sendError(res, { statusCode: 401, message: 'Invalid merchant token' });
    }

    const merchant = await findMerchantById(decoded.id);
    if (!merchant) {
      return sendError(res, { statusCode: 401, message: 'Merchant account not found' });
    }
    if (merchant.status !== 'active') {
      return sendError(res, { statusCode: 403, message: 'Merchant account is blocked' });
    }

    req.merchant = merchant;
    return next();
  } catch (error) {
    return sendError(res, { statusCode: 401, message: 'Session expired. Please login again.' });
  }
}

module.exports = { merchantAuth };
