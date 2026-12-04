const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const {
  findAdminByEmail,
  ensureDefaultAdmin,
  createOtpRecord,
  getLatestActiveOtp,
  incrementOtpAttempts,
  markOtpUsed,
} = require('../models/adminAuthModel');
const { sendAdminOtpEmail } = require('../utils/mailer');
const { notifyAdminOtpSent } = require('../services/slackNotificationService');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

async function sendOtp(req, res, next) {
  try {
    const email = String(req.body?.email || env.admin.defaultEmail).trim().toLowerCase();
    if (!email) {
      return sendError(res, { statusCode: 400, message: 'Admin email is required' });
    }

    let admin = await findAdminByEmail(email);
    if (!admin && email === env.admin.defaultEmail) {
      admin = await ensureDefaultAdmin(email);
    }

    if (!admin) {
      return sendError(res, { statusCode: 404, message: 'Admin account not found for this email' });
    }

    if (admin.status !== 'active') {
      return sendError(res, { statusCode: 403, message: 'Admin account is blocked' });
    }

    const isTestMode = env.otp.mode === 'test';
    const otp = isTestMode
      ? env.otp.testOtp
      : String(crypto.randomInt(100000, 1000000));

    await createOtpRecord({
      email,
      otpHash: hashOtp(otp),
      expiryMinutes: env.otp.expiryMinutes,
    });

    await sendAdminOtpEmail({
      to: email,
      otp,
      expiryMinutes: env.otp.expiryMinutes,
    });

    void notifyAdminOtpSent({ admin, email });

    const responseData = {
      email,
      otpMode: env.otp.mode,
      expiresInMinutes: env.otp.expiryMinutes,
    };

    // Only expose test OTP in local test mode
    if (isTestMode && env.nodeEnv !== 'production') {
      responseData.testOtp = otp;
    }

    return sendSuccess(res, {
      message: isTestMode
        ? 'Testing OTP generated for local login'
        : `OTP sent to ${email}`,
      data: responseData,
    });
  } catch (error) {
    return next(error);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const email = String(req.body?.email || env.admin.defaultEmail).trim().toLowerCase();
    const otp = String(req.body?.otp || '').trim();

    if (!email || !otp) {
      return sendError(res, { statusCode: 400, message: 'Email and OTP are required' });
    }

    const admin = await findAdminByEmail(email);
    if (!admin) {
      return sendError(res, { statusCode: 404, message: 'Admin account not found' });
    }
    if (admin.status !== 'active') {
      return sendError(res, { statusCode: 403, message: 'Admin account is blocked' });
    }

    const otpRecord = await getLatestActiveOtp(email);
    if (!otpRecord) {
      return sendError(res, { statusCode: 400, message: 'No active OTP found. Please request a new OTP.' });
    }

    if (otpRecord.is_expired) {
      await markOtpUsed(otpRecord.id);
      return sendError(res, { statusCode: 400, message: 'OTP has expired. Please request a new OTP.' });
    }

    if (otpRecord.attempts >= 5) {
      await markOtpUsed(otpRecord.id);
      return sendError(res, { statusCode: 429, message: 'Too many invalid attempts. Please request a new OTP.' });
    }

    if (hashOtp(otp) !== otpRecord.otp_hash) {
      await incrementOtpAttempts(otpRecord.id);
      return sendError(res, { statusCode: 400, message: 'Invalid OTP' });
    }

    await markOtpUsed(otpRecord.id);

    const token = jwt.sign(
      { id: admin.id, email: admin.email, type: 'admin' },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );

    return sendSuccess(res, {
      message: 'Admin login successful',
      data: {
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          status: admin.status,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getMe(req, res) {
  return sendSuccess(res, {
    message: 'Admin session active',
    data: {
      admin: req.admin,
    },
  });
}

module.exports = {
  sendOtp,
  verifyOtp,
  getMe,
};
