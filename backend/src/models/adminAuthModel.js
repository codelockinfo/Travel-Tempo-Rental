const { pool } = require('../config/db');
const env = require('../config/env');

async function findAdminByEmail(email) {
  const [rows] = await pool.query(
    `SELECT id, name, email, status, created_at
     FROM admins
     WHERE LOWER(email) = ?
     LIMIT 1`,
    [email.toLowerCase()]
  );
  return rows[0] || null;
}

async function findAdminById(id) {
  const [rows] = await pool.query(
    `SELECT id, name, email, status, created_at
     FROM admins
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function ensureDefaultAdmin(email) {
  const normalized = email.toLowerCase();
  const existing = await findAdminByEmail(normalized);
  if (existing) return existing;

  if (normalized !== env.admin.defaultEmail) {
    return null;
  }

  await pool.query(
    `INSERT INTO admins (name, email, status)
     VALUES ('Happy Traveller Admin', ?, 'active')
     ON DUPLICATE KEY UPDATE status = 'active'`,
    [normalized]
  );

  return findAdminByEmail(normalized);
}

async function createOtpRecord({ email, otpHash, expiryMinutes }) {
  await pool.query(
    `UPDATE admins
     SET otp_hash = ?,
         otp_expires_at = DATE_ADD(NOW(), INTERVAL ? MINUTE),
         otp_attempts = 0
     WHERE LOWER(email) = ?`,
    [otpHash, expiryMinutes, email.toLowerCase()]
  );
}

async function getLatestActiveOtp(email) {
  const [rows] = await pool.query(
    `SELECT id, email, otp_hash, otp_expires_at AS expires_at, otp_attempts AS attempts,
            (otp_expires_at < NOW()) AS is_expired
     FROM admins
     WHERE LOWER(email) = ? AND otp_hash IS NOT NULL
     LIMIT 1`,
    [email.toLowerCase()]
  );
  return rows[0] || null;
}

async function incrementOtpAttempts(id, maxAttempts = 5) {
  await pool.query(
    `UPDATE admins
     SET otp_attempts = otp_attempts + 1,
         otp_hash = CASE WHEN otp_attempts + 1 >= ? THEN NULL ELSE otp_hash END,
         otp_expires_at = CASE WHEN otp_attempts + 1 >= ? THEN NULL ELSE otp_expires_at END
     WHERE id = ?`,
    [maxAttempts, maxAttempts, id]
  );
}

async function markOtpUsed(id) {
  await pool.query(
    `UPDATE admins
     SET otp_hash = NULL,
         otp_expires_at = NULL,
         otp_attempts = 0
     WHERE id = ?`,
    [id]
  );
}

module.exports = {
  findAdminByEmail,
  findAdminById,
  ensureDefaultAdmin,
  createOtpRecord,
  getLatestActiveOtp,
  incrementOtpAttempts,
  markOtpUsed,
};
