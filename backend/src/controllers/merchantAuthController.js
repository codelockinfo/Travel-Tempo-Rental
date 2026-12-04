const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const {
  createMerchant,
  findExistingMerchant,
  findMerchantById,
  findMerchantByMobileOrEmail,
  saveMerchantResetOtp,
  getMerchantResetOtp,
  incrementMerchantResetAttempts,
  updateMerchantPasswordAndClearOtp,
  findMerchantPasswordById,
  updateMerchantPassword,
} = require('../models/merchantAuthModel');
const { createAdminNotification } = require('../models/adminNotificationModel');
const { notifyNewMerchant } = require('../services/slackNotificationService');
const { sendError, sendSuccess } = require('../utils/apiResponse');
const { sendMerchantResetOtpEmail } = require('../utils/mailer');

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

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

    void notifyNewMerchant(merchant);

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

async function forgotPasswordSendOtp(req, res, next) {
  try {
    const identifier = String(req.body?.identifier || req.body?.email || '').trim();
    if (!identifier) {
      return sendError(res, {
        statusCode: 400,
        message: 'Registered email or mobile number is required',
      });
    }

    const merchant = await findMerchantByMobileOrEmail(identifier);
    if (!merchant) {
      return sendError(res, {
        statusCode: 404,
        message: 'No merchant account found with this email or mobile number',
      });
    }

    if (merchant.status !== 'active') {
      return sendError(res, { statusCode: 403, message: 'Your merchant account is blocked' });
    }

    if (!merchant.email) {
      return sendError(res, {
        statusCode: 400,
        message: 'No email is linked to this account. Please contact support.',
      });
    }

    const isTestMode = env.otp.mode === 'test';
    const otp = isTestMode
      ? env.otp.testOtp
      : String(crypto.randomInt(100000, 1000000));

    await saveMerchantResetOtp({
      merchantId: merchant.id,
      otpHash: hashOtp(otp),
      expiryMinutes: env.otp.expiryMinutes,
    });

    await sendMerchantResetOtpEmail({
      to: merchant.email,
      name: merchant.name,
      otp,
      expiryMinutes: env.otp.expiryMinutes,
    });

    const responseData = {
      email: merchant.email,
      otpMode: env.otp.mode,
      expiresInMinutes: env.otp.expiryMinutes,
    };

    if (isTestMode && env.nodeEnv !== 'production') {
      responseData.testOtp = otp;
    }

    return sendSuccess(res, {
      message: isTestMode
        ? 'Testing OTP generated for password reset'
        : `Password reset OTP sent to ${merchant.email}`,
      data: responseData,
    });
  } catch (error) {
    return next(error);
  }
}

async function forgotPasswordVerifyOtp(req, res, next) {
  try {
    const identifier = String(req.body?.identifier || req.body?.email || '').trim();
    const otp = String(req.body?.otp || '').trim();

    if (!identifier || !otp) {
      return sendError(res, { statusCode: 400, message: 'Email/mobile and OTP are required' });
    }

    const record = await getMerchantResetOtp(identifier);
    if (!record || !record.reset_otp_hash) {
      return sendError(res, { statusCode: 400, message: 'No active reset OTP found. Please request a new OTP.' });
    }

    if (record.status !== 'active') {
      return sendError(res, { statusCode: 403, message: 'Your merchant account is blocked' });
    }

    if (record.is_expired) {
      return sendError(res, { statusCode: 400, message: 'OTP has expired. Please request a new OTP.' });
    }

    if (Number(record.reset_otp_attempts) >= 5) {
      return sendError(res, { statusCode: 429, message: 'Too many invalid attempts. Please request a new OTP.' });
    }

    if (hashOtp(otp) !== record.reset_otp_hash) {
      await incrementMerchantResetAttempts(record.id);
      return sendError(res, { statusCode: 400, message: 'Invalid OTP. Please check and try again.' });
    }

    return sendSuccess(res, {
      message: 'OTP verified successfully',
    });
  } catch (error) {
    return next(error);
  }
}

async function forgotPasswordReset(req, res, next) {
  try {
    const identifier = String(req.body?.identifier || req.body?.email || '').trim();
    const otp = String(req.body?.otp || '').trim();
    const newPassword = String(req.body?.new_password || '');

    if (!identifier || !otp) {
      return sendError(res, { statusCode: 400, message: 'Email/mobile and OTP are required' });
    }
    if (!newPassword || newPassword.length < 6) {
      return sendError(res, { statusCode: 400, message: 'New password must be at least 6 characters' });
    }

    const record = await getMerchantResetOtp(identifier);
    if (!record || !record.reset_otp_hash) {
      return sendError(res, { statusCode: 400, message: 'No active reset OTP found. Please request a new OTP.' });
    }

    if (record.status !== 'active') {
      return sendError(res, { statusCode: 403, message: 'Your merchant account is blocked' });
    }

    if (record.is_expired) {
      return sendError(res, { statusCode: 400, message: 'OTP has expired. Please request a new OTP.' });
    }

    if (Number(record.reset_otp_attempts) >= 5) {
      return sendError(res, { statusCode: 429, message: 'Too many invalid attempts. Please request a new OTP.' });
    }

    if (hashOtp(otp) !== record.reset_otp_hash) {
      await incrementMerchantResetAttempts(record.id);
      return sendError(res, { statusCode: 400, message: 'Invalid OTP. Please check and try again.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await updateMerchantPasswordAndClearOtp({
      merchantId: record.id,
      passwordHash,
    });

    const merchant = await findMerchantById(record.id);
    const token = signMerchantToken(merchant);

    return sendSuccess(res, {
      message: 'Password reset successful. You are now logged in.',
      data: { token, merchant },
    });
  } catch (error) {
    return next(error);
  }
}

async function changeMerchantPassword(req, res, next) {
  try {
    const currentPassword = String(req.body?.current_password || '');
    const newPassword = String(req.body?.new_password || '');

    if (!currentPassword || !newPassword) {
      return sendError(res, {
        statusCode: 400,
        message: 'Current password and new password are required',
      });
    }
    if (newPassword.length < 6) {
      return sendError(res, {
        statusCode: 400,
        message: 'New password must be at least 6 characters',
      });
    }

    const row = await findMerchantPasswordById(req.merchant.id);
    if (!row || !row.password_hash) {
      return sendError(res, { statusCode: 404, message: 'Merchant account not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, row.password_hash);
    if (!isMatch) {
      return sendError(res, { statusCode: 400, message: 'Current password is incorrect' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await updateMerchantPassword(req.merchant.id, passwordHash);

    return sendSuccess(res, {
      message: 'Password changed successfully',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  registerMerchant,
  loginMerchant,
  getMerchantProfile,
  forgotPasswordSendOtp,
  forgotPasswordVerifyOtp,
  forgotPasswordReset,
  changeMerchantPassword,
};
