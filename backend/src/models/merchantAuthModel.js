const { pool } = require('../config/db');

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
  const [rows] = await pool.query(
    `SELECT id, name, mobile_number, email, password_hash, status, profile_image, address, city, area
     FROM merchants
     WHERE mobile_number = ? OR LOWER(email) = LOWER(?)
     LIMIT 1`,
    [clean, clean]
  );
  return rows[0] || null;
}

async function findExistingMerchant({ mobile_number, email }) {
  const conditions = ['mobile_number = ?'];
  const params = [mobile_number];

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

module.exports = {
  findMerchantById,
  findMerchantByMobileOrEmail,
  findExistingMerchant,
  createMerchant,
};
