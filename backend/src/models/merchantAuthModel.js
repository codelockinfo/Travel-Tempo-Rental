const { pool } = require('../config/db');

let resetColumnsReady = false;

async function ensureResetOtpColumns() {
  if (resetColumnsReady) return;
  const [cols] = await pool.query(`SHOW COLUMNS FROM merchants LIKE 'reset_otp_hash'`);
  if (cols.length === 0) {
    await pool.query(
      `ALTER TABLE merchants
       ADD COLUMN reset_otp_hash VARCHAR(64) DEFAULT NULL,
       ADD COLUMN reset_otp_expires_at DATETIME DEFAULT NULL,
       ADD COLUMN reset_otp_attempts INT UNSIGNED NOT NULL DEFAULT 0`
    );
  }
  resetColumnsReady = true;
}

async function findMerchantById(id) {
  const [rows] = await pool.query(
    `SELECT id, name, mobile_number, email, status, profile_image, address, city, area, created_at
     FROM merchants
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function findMerchantByMobileOrEmail(identifier) {
  const clean = String(identifier || '').trim();
  const digits = clean.replace(/\D/g, '').slice(-10);
  const [rows] = await pool.query(
    `SELECT id, name, mobile_number, email, password_hash, status, profile_image, address, city, area
     FROM merchants
     WHERE mobile_number = ?
        OR (? <> '' AND RIGHT(REPLACE(REPLACE(REPLACE(mobile_number, '+', ''), '-', ''), ' ', ''), 10) = ?)
        OR LOWER(email) = LOWER(?)
     LIMIT 1`,
    [clean, digits, digits, clean]
  );
  return rows[0] || null;
}

async function findExistingMerchant({ mobile_number, email }) {
  const digits = String(mobile_number || '').replace(/\D/g, '').slice(-10);
  const conditions = [
    'mobile_number = ?',
    "RIGHT(REPLACE(REPLACE(REPLACE(mobile_number, '+', ''), '-', ''), ' ', ''), 10) = ?",
  ];
  const params = [mobile_number, digits];

  if (email) {
    conditions.push('LOWER(email) = LOWER(?)');
    params.push(email);
  }

  const [rows] = await pool.query(
    `SELECT id, mobile_number, email FROM merchants WHERE ${conditions.join(' OR ')} LIMIT 1`,
    params
  );
  return rows[0] || null;
}

async function createMerchant({ name, mobile_number, email = null, password_hash, address = null, city = 'Surat', area = null }) {
  const [result] = await pool.query(
    `INSERT INTO merchants (name, mobile_number, email, password_hash, status, address, city, area)
     VALUES (?, ?, ?, ?, 'active', ?, ?, ?)`,
    [name, mobile_number, email || null, password_hash, address || null, city || 'Surat', area || null]
  );
  return findMerchantById(result.insertId);
}

async function saveMerchantResetOtp({ merchantId, otpHash, expiryMinutes }) {
  await ensureResetOtpColumns();
  await pool.query(
    `UPDATE merchants
     SET reset_otp_hash = ?,
         reset_otp_expires_at = DATE_ADD(NOW(), INTERVAL ? MINUTE),
         reset_otp_attempts = 0
     WHERE id = ?`,
    [otpHash, expiryMinutes, merchantId]
  );
}

async function getMerchantResetOtp(identifier) {
  await ensureResetOtpColumns();
  const clean = String(identifier || '').trim();
  const [rows] = await pool.query(
    `SELECT id, name, email, status, reset_otp_hash, reset_otp_expires_at, reset_otp_attempts,
            (reset_otp_expires_at < NOW()) AS is_expired
     FROM merchants
     WHERE mobile_number = ? OR LOWER(email) = LOWER(?)
     LIMIT 1`,
    [clean, clean]
  );
  return rows[0] || null;
}

async function incrementMerchantResetAttempts(merchantId, maxAttempts = 5) {
  await ensureResetOtpColumns();
  await pool.query(
    `UPDATE merchants
     SET reset_otp_attempts = reset_otp_attempts + 1,
         reset_otp_hash = CASE WHEN reset_otp_attempts + 1 >= ? THEN NULL ELSE reset_otp_hash END,
         reset_otp_expires_at = CASE WHEN reset_otp_attempts + 1 >= ? THEN NULL ELSE reset_otp_expires_at END
     WHERE id = ?`,
    [maxAttempts, maxAttempts, merchantId]
  );
}

async function updateMerchantPasswordAndClearOtp({ merchantId, passwordHash }) {
  await ensureResetOtpColumns();
  await pool.query(
    `UPDATE merchants
     SET password_hash = ?,
         reset_otp_hash = NULL,
         reset_otp_expires_at = NULL,
         reset_otp_attempts = 0
     WHERE id = ?`,
    [passwordHash, merchantId]
  );
}

async function findMerchantPasswordById(id) {
  const [rows] = await pool.query(
    `SELECT id, password_hash, status
     FROM merchants
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function updateMerchantPassword(id, passwordHash) {
  await pool.query(
    `UPDATE merchants
     SET password_hash = ?
     WHERE id = ?`,
    [passwordHash, id]
  );
}

module.exports = {
  findMerchantById,
  findMerchantByMobileOrEmail,
  findExistingMerchant,
  createMerchant,
  saveMerchantResetOtp,
  getMerchantResetOtp,
  incrementMerchantResetAttempts,
  updateMerchantPasswordAndClearOtp,
  findMerchantPasswordById,
  updateMerchantPassword,
};
