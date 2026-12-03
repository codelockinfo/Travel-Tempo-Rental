const { pool } = require('../config/db');

async function listReviews({ vehicleId = null, limit = 50 } = {}) {
  const conditions = [];
  const params = [];

  if (vehicleId) {
    conditions.push('r.vehicle_id = ?');
    params.push(Number(vehicleId));
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);

  const [rows] = await pool.query(
    `SELECT
       r.id,
       r.vehicle_id,
       r.reviewer_name,
       r.reviewer_mobile,
       r.rating,
       r.review_text,
       r.review_image,
       r.created_at,
       v.vehicle_name,
       m.name AS owner_name
     FROM reviews r
     INNER JOIN vehicles v ON v.id = r.vehicle_id
     INNER JOIN merchants m ON m.id = v.merchant_id
     ${whereClause}
     ORDER BY r.created_at DESC, r.id DESC
     LIMIT ?`,
    [...params, safeLimit]
  );

  return rows;
}

async function createReview({ vehicle_id, reviewer_name, reviewer_mobile = null, rating, review_text }) {
  const [result] = await pool.query(
    `INSERT INTO reviews (vehicle_id, reviewer_name, reviewer_mobile, rating, review_text)
     VALUES (?, ?, ?, ?, ?)`,
    [Number(vehicle_id), reviewer_name.trim(), reviewer_mobile, Number(rating), review_text.trim()]
  );

  const [rows] = await pool.query(
    `SELECT
       r.id,
       r.vehicle_id,
       r.reviewer_name,
       r.rating,
       r.review_text,
       r.review_image,
       r.created_at,
       v.vehicle_name,
       m.name AS owner_name
     FROM reviews r
     INNER JOIN vehicles v ON v.id = r.vehicle_id
     INNER JOIN merchants m ON m.id = v.merchant_id
     WHERE r.id = ?
     LIMIT 1`,
    [result.insertId]
  );
  return rows[0] || null;
}

module.exports = {
  listReviews,
  createReview,
};
