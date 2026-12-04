const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

/**
 * Sends an Admin login OTP email via Gmail SMTP or logs in local test mode.
 */
async function sendAdminOtpEmail({ to, otp, expiryMinutes }) {
  if (env.otp.mode === 'test') {
    console.log(`[OTP TEST MODE] Admin OTP for ${to}: ${otp} (valid ${expiryMinutes} mins)`);
    return { mode: 'test', delivered: false };
  }

  if (!env.smtp.user || !env.smtp.pass) {
    const err = new Error('SMTP credentials are not configured. Set SMTP_USER and SMTP_PASS in .env.');
    err.statusCode = 500;
    throw err;
  }

  const mailTransporter = getTransporter();
  await mailTransporter.sendMail({
    from: env.smtp.from,
    to,
    subject: 'Happy Traveller Admin Login OTP',
    text: `Your Happy Traveller Admin login OTP is ${otp}. It is valid for ${expiryMinutes} minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #111111;">Happy Traveller Admin</h2>
        <p style="margin: 0 0 16px; color: #4b5563; font-size: 14px;">
          Use the following one-time password (OTP) to sign in to your Admin Panel:
        </p>
        <div style="background: #FFB900; color: #111111; font-size: 28px; font-weight: 700; letter-spacing: 6px; text-align: center; padding: 14px; border-radius: 10px;">
          ${otp}
        </div>
        <p style="margin: 16px 0 0; color: #6b7280; font-size: 12px;">
          This OTP expires in ${expiryMinutes} minutes. If you did not request this, please ignore this email.
        </p>
      </div>
    `,
  });

  return { mode: 'smtp', delivered: true };
}

async function sendMerchantResetOtpEmail({ to, name, otp, expiryMinutes }) {
  if (env.otp.mode === 'test') {
    console.log(`[OTP TEST MODE] Merchant Reset OTP for ${to}: ${otp} (valid ${expiryMinutes} mins)`);
    return { mode: 'test', delivered: false };
  }

  if (!env.smtp.user || !env.smtp.pass) {
    const err = new Error('SMTP credentials are not configured. Set SMTP_USER and SMTP_PASS in .env.');
    err.statusCode = 500;
    throw err;
  }

  const mailTransporter = getTransporter();
  await mailTransporter.sendMail({
    from: env.smtp.from,
    to,
    subject: 'Happy Traveller — Password Reset OTP',
    text: `Hi ${name || 'Merchant'}, your Happy Traveller password reset OTP is ${otp}. It is valid for ${expiryMinutes} minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #111111;">Reset Your Password</h2>
        <p style="margin: 0 0 16px; color: #4b5563; font-size: 14px;">
          Hi ${name || 'Merchant'}, use the following OTP to reset your Happy Traveller merchant password:
        </p>
        <div style="background: #FFB900; color: #111111; font-size: 28px; font-weight: 700; letter-spacing: 6px; text-align: center; padding: 14px; border-radius: 10px;">
          ${otp}
        </div>
        <p style="margin: 16px 0 0; color: #6b7280; font-size: 12px;">
          This OTP expires in ${expiryMinutes} minutes. If you did not request a password reset, please ignore this email.
        </p>
      </div>
    `,
  });

  return { mode: 'smtp', delivered: true };
}

module.exports = {
  sendAdminOtpEmail,
  sendMerchantResetOtpEmail,
};
