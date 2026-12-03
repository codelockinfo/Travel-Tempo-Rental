const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { findAdminById } = require('../models/adminAuthModel');
const { sendError } = require('../utils/apiResponse');

async function requireAdminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return sendError(res, {
        statusCode: 401,
        message: 'Admin authentication required',
      });
    }

    const decoded = jwt.verify(token, env.jwt.secret);
    if (decoded.type !== 'admin') {
      return sendError(res, {
        statusCode: 403,
        message: 'Admin access denied',
      });
    }

    const admin = await findAdminById(decoded.id);
    if (!admin) {
      return sendError(res, {
        statusCode: 403,
        message: 'Admin access denied',
      });
    }

    if (admin.status !== 'active') {
      return sendError(res, {
        statusCode: 403,
        message: 'Admin account is blocked',
      });
    }

    req.admin = admin;
    return next();
  } catch (error) {
    return sendError(res, {
      statusCode: 401,
      message: 'Invalid or expired admin session',
    });
  }
}

module.exports = {
  requireAdminAuth,
};
