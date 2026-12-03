const { pool } = require('../config/db');

/**
 * Customer-facing vehicle list.
 * Always hides tempos whose merchant is blocked OR whose vehicle status is not 'active'.
 */
async function listPublicVehicles({ search = '', city = '', area = '', vehicleType = '', limit = 20, page = 1 } = {}) {
  const conditions = [
    `m.status = 'active'`,
    `v.status = 'active'`,
  ];
  const params = [];

  if (city.trim()) {
    conditions.push('LOWER(v.city) = ?');
    params.push(city.trim().toLowerCase());
  }

  if (area.trim()) {
    conditions.push('LOWER(v.area) LIKE ?');
    params.push(`%${area.trim().toLowerCase()}%`);
  }

  if (vehicleType.trim()) {
    conditions.push('LOWER(v.vehicle_type) = ?');
    params.push(vehicleType.trim().toLowerCase());
  }

  if (search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push('(v.vehicle_name LIKE ? OR v.vehicle_type LIKE ? OR v.area LIKE ? OR v.city LIKE ?)');
    params.push(like, like, like, like);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [rows] = await pool.query(
    `SELECT
       v.id,
       v.merchant_id,
       v.vehicle_name,
       v.vehicle_type,
       v.vehicle_number,
       v.vehicle_capacity,
       v.description,
       v.vehicle_photos,
       v.city,
       v.area,
       v.address,
       v.latitude,
       v.longitude,
       v.status,
       v.created_at,
       m.name AS owner_name,
       m.mobile_number AS owner_mobile,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id
     ${whereClause}
     GROUP BY v.id
     ORDER BY v.created_at DESC, v.id DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  return rows.map((row) => ({
    ...row,
    review_count: Number(row.review_count || 0),
    avg_rating: row.avg_rating !== null ? Number(row.avg_rating) : null,
  }));
}

/**
 * Customer-facing single vehicle detail.
 * Returns null if merchant is blocked or vehicle is inactive.
 */
async function getPublicVehicleById(id) {
  const [rows] = await pool.query(
    `SELECT
       v.*,
       m.name AS owner_name,
       m.mobile_number AS owner_mobile,
       m.city AS owner_city,
       m.area AS owner_area,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id
     WHERE v.id = ?
       AND m.status = 'active'
       AND v.status = 'active'
     GROUP BY v.id
     LIMIT 1`,
    [id]
  );

  const row = rows[0];
  if (!row) return null;

  return {
    ...row,
    review_count: Number(row.review_count || 0),
    avg_rating: row.avg_rating !== null ? Number(row.avg_rating) : null,
  };
}

module.exports = {
  listPublicVehicles,
  getPublicVehicleById,
};
