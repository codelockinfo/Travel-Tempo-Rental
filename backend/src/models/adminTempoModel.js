const { pool } = require('../config/db');
const {
  createVehicle,
  updateMerchantVehicle,
  deleteMerchantVehicle,
} = require('./vehicleModel');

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
     LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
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

async function createAdminTempo(merchantId, payload) {
  await createVehicle(merchantId, payload);
  const [rows] = await pool.query(
    'SELECT id FROM vehicles WHERE merchant_id = ? ORDER BY id DESC LIMIT 1',
    [merchantId]
  );
  return rows[0] ? getTempoById(rows[0].id) : null;
}

async function updateAdminTempo(tempoId, payload) {
  const existing = await getTempoById(tempoId);
  if (!existing) return null;
  await updateMerchantVehicle(tempoId, existing.merchant_id, payload);
  return getTempoById(tempoId);
}

async function deleteAdminTempo(tempoId) {
  const existing = await getTempoById(tempoId);
  if (!existing) return false;
  return deleteMerchantVehicle(tempoId, existing.merchant_id);
}

module.exports = {
  getTempoById,
  createAdminTempo,
  updateAdminTempo,
  deleteAdminTempo,
};
