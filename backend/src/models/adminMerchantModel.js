const { pool } = require('../config/db');

async function listMerchants({ search = '', status = 'all', page = 1, limit = 20 } = {}) {
  const conditions = [];
  const params = [];

  if (status === 'active' || status === 'blocked') {
    conditions.push('m.status = ?');
    params.push(status);
  }

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    const like = `%${trimmedSearch}%`;
    conditions.push(
      '(m.name LIKE ? OR m.mobile_number LIKE ? OR m.email LIKE ? OR m.city LIKE ? OR m.area LIKE ?)'
    );
    params.push(like, like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM merchants m ${whereClause}`,
    params
  );

  const [rows] = await pool.query(
    `SELECT
       m.id,
       m.name,
       m.mobile_number,
       m.email,
       m.address,
       m.city,
       m.area,
       m.status,
       m.created_at,
       m.updated_at,
       COUNT(v.id) AS tempo_count,
       COALESCE(SUM(v.status = 'active'), 0) AS active_tempo_count
     FROM merchants m
     LEFT JOIN vehicles v ON v.merchant_id = m.id
     ${whereClause}
     GROUP BY m.id
     ORDER BY m.created_at DESC, m.id DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);

  return {
    items: rows.map((row) => ({
      ...row,
      tempo_count: Number(row.tempo_count || 0),
      active_tempo_count: Number(row.active_tempo_count || 0),
    })),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
  };
}

async function getMerchantById(id) {
  const [merchantRows] = await pool.query(
    `SELECT
       id,
       name,
       mobile_number,
       email,
       status,
       profile_image,
       address,
       city,
       area,
       latitude,
       longitude,
       created_at,
       updated_at
     FROM merchants
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  const merchant = merchantRows[0];
  if (!merchant) return null;

  const [tempos] = await pool.query(
    `SELECT
       v.id,
       v.merchant_id,
       v.vehicle_name,
       v.vehicle_capacity,
       v.description,
       v.vehicle_photos,
       v.city,
       v.area,
       v.address,
       v.status,
       v.created_at,
       v.updated_at,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating
     FROM vehicles v
     LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
     WHERE v.merchant_id = ?
     GROUP BY v.id
     ORDER BY v.created_at DESC, v.id DESC`,
    [id]
  );

  return {
    merchant,
    tempos: tempos.map((t) => ({
      ...t,
      review_count: Number(t.review_count || 0),
      avg_rating: t.avg_rating !== null ? Number(t.avg_rating) : null,
    })),
  };
}

async function findMerchantConflict({ mobile_number, email, excludeId = null }) {
  const conditions = ['mobile_number = ?'];
  const params = [mobile_number];

  if (email) {
    conditions.push('LOWER(email) = LOWER(?)');
    params.push(email);
  }

  let sql = `SELECT id, mobile_number, email FROM merchants WHERE (${conditions.join(' OR ')})`;
  if (excludeId) {
    sql += ' AND id != ?';
    params.push(excludeId);
  }
  sql += ' LIMIT 1';

  const [rows] = await pool.query(sql, params);
  return rows[0] || null;
}

async function createAdminMerchant({
  name,
  mobile_number,
  email = null,
  address = null,
  password_hash,
  city = 'Surat',
  area = null,
}) {
  const [result] = await pool.query(
    `INSERT INTO merchants (name, mobile_number, email, password_hash, status, address, city, area)
     VALUES (?, ?, ?, ?, 'active', ?, ?, ?)`,
    [name, mobile_number, email || null, password_hash, address || null, city || 'Surat', area || null]
  );
  return getMerchantById(result.insertId);
}

async function updateAdminMerchant(id, { name, mobile_number, email = null, address = null, password_hash = null }) {
  const fields = ['name = ?', 'mobile_number = ?', 'email = ?', 'address = ?'];
  const params = [name, mobile_number, email || null, address || null];

  if (password_hash) {
    fields.push('password_hash = ?');
    params.push(password_hash);
  }

  params.push(id);

  const [result] = await pool.query(
    `UPDATE merchants SET ${fields.join(', ')} WHERE id = ?`,
    params
  );
  if (result.affectedRows === 0) return null;
  return getMerchantById(id);
}

async function deleteAdminMerchant(id) {
  const [result] = await pool.query('DELETE FROM merchants WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function updateMerchantStatus(id, status) {
  const [result] = await pool.query(
    `UPDATE merchants SET status = ? WHERE id = ?`,
    [status, id]
  );
  if (result.affectedRows === 0) return null;
  return getMerchantById(id);
}

module.exports = {
  listMerchants,
  getMerchantById,
  findMerchantConflict,
  createAdminMerchant,
  updateAdminMerchant,
  deleteAdminMerchant,
  updateMerchantStatus,
};
