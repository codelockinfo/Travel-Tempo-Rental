const { pool } = require('../config/db');

async function getTempoById(id) {
  const [rows] = await pool.query(
    `SELECT
       v.*,
       m.name AS merchant_name,
       m.mobile_number AS merchant_mobile,
       m.email AS merchant_email,
       m.status AS merchant_status,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id
     WHERE v.id = ?
     GROUP BY v.id
     LIMIT 1`,
    [id]
  );

  const tempo = rows[0];
  if (!tempo) return null;

  return {
    ...tempo,
    review_count: Number(tempo.review_count || 0),
    avg_rating: tempo.avg_rating !== null ? Number(tempo.avg_rating) : null,
  };
}

module.exports = {
  getTempoById,
};
