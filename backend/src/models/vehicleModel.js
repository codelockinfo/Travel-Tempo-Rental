const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');
const { findOrCreateVehicleType } = require('./vehicleTypeModel');

const UPLOADS_VEHICLES_DIR = path.resolve(__dirname, '../../uploads/vehicles');

function slugifyText(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180);
}

async function generateUniqueVehicleSlug(vehicleName, city, excludeId = null) {
  const baseParts = [slugifyText(vehicleName || 'tempo'), slugifyText(city || 'surat')].filter(Boolean);
  const baseSlug = baseParts.join('-').slice(0, 200) || 'tempo';

  let candidate = baseSlug;
  let counter = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const [rows] = await pool.query(
      excludeId
        ? 'SELECT id FROM vehicles WHERE slug = ? AND id <> ? LIMIT 1'
        : 'SELECT id FROM vehicles WHERE slug = ? LIMIT 1',
      excludeId ? [candidate, Number(excludeId)] : [candidate]
    );
    if (!rows[0]) return candidate;
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

function normalizeAvailableFor(input) {
  let list = [];
  if (Array.isArray(input)) {
    list = input;
  } else if (typeof input === 'string' && input.trim()) {
    try {
      const parsed = JSON.parse(input);
      list = Array.isArray(parsed) ? parsed : input.split(',');
    } catch {
      list = input.split(',');
    }
  }
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const clean = String(item || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

function persistBase64Photos(photos = []) {
  if (!Array.isArray(photos) || photos.length === 0) return [];
  fs.mkdirSync(UPLOADS_VEHICLES_DIR, { recursive: true });

  return photos
    .slice(0, 5)
    .map((item, idx) => {
      if (typeof item !== 'string') return null;
      const match = item.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
      if (!match) {
        return item;
      }
      const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
      const fileName = `tempo_${Date.now()}_${idx}.${ext}`;
      const filePath = path.join(UPLOADS_VEHICLES_DIR, fileName);
      fs.writeFileSync(filePath, Buffer.from(match[2], 'base64'));
      return `/uploads/vehicles/${fileName}`;
    })
    .filter(Boolean);
}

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
    conditions.push('LOWER(v.vehicle_name) = ?');
    params.push(vehicleType.trim().toLowerCase());
  }

  if (search.trim()) {
    const like = `%${search.trim().toLowerCase()}%`;
    conditions.push(
      `(LOWER(v.vehicle_name) LIKE ? OR LOWER(v.vehicle_type) LIKE ? OR LOWER(v.area) LIKE ? OR LOWER(v.city) LIKE ? OR LOWER(m.name) LIKE ? OR LOWER(COALESCE(m.email, '')) LIKE ?)`
    );
    params.push(like, like, like, like, like, like);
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
       v.slug,
       v.vehicle_capacity,
       v.description,
       v.available_for,
       v.vehicle_photos,
       v.city,
       v.area,
       v.address,
       v.latitude,
       v.longitude,
       v.status,
       v.created_at,
       m.name AS owner_name,
       m.email AS owner_email,
       m.mobile_number AS owner_mobile,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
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
       m.email AS owner_email,
       m.mobile_number AS owner_mobile,
       m.city AS owner_city,
       m.area AS owner_area,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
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

async function listMerchantVehicles(merchantId) {
  const [rows] = await pool.query(
    `SELECT
       v.*,
       m.name AS owner_name,
       m.email AS owner_email,
       m.mobile_number AS owner_mobile,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
     WHERE v.merchant_id = ?
     GROUP BY v.id
     ORDER BY v.created_at DESC, v.id DESC`,
    [merchantId]
  );

  return rows.map((row) => ({
    ...row,
    review_count: Number(row.review_count || 0),
    avg_rating: row.avg_rating !== null ? Number(row.avg_rating) : null,
  }));
}

async function createVehicle(merchantId, payload) {
  const storedPhotos = persistBase64Photos(payload.vehicle_photos);
  const availableForList = normalizeAvailableFor(payload.available_for);
  const rawTypeOrName = (payload.vehicle_type || payload.vehicle_name || '').trim();
  const matchedType = await findOrCreateVehicleType(
    rawTypeOrName,
    payload.vehicle_capacity
  );
  const vehicleName =
    (payload.vehicle_name || '').trim() || (matchedType ? matchedType.name : rawTypeOrName);
  const cityName = (payload.city || 'Surat').trim();
  const vehicleSlug = await generateUniqueVehicleSlug(vehicleName, cityName);

  const [result] = await pool.query(
    `INSERT INTO vehicles (
       merchant_id, vehicle_type_id, vehicle_name, slug, vehicle_capacity,
       description, available_for, vehicle_photos, city, area, address, latitude, longitude, status
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
    [
      merchantId,
      matchedType ? matchedType.id : null,
      vehicleName,
      vehicleSlug,
      payload.vehicle_capacity.trim(),
      payload.description ? payload.description.trim() : null,
      availableForList.length ? JSON.stringify(availableForList) : null,
      JSON.stringify(storedPhotos),
      cityName,
      payload.area ? payload.area.trim() : null,
      payload.address ? payload.address.trim() : null,
      payload.latitude ?? null,
      payload.longitude ?? null,
    ]
  );

  return getPublicVehicleById(result.insertId);
}

async function updateMerchantVehicle(id, merchantId, payload) {
  const [existingRows] = await pool.query(
    'SELECT id, vehicle_name, city, slug FROM vehicles WHERE id = ? AND merchant_id = ? LIMIT 1',
    [id, merchantId]
  );
  if (!existingRows[0]) return null;
  const existing = existingRows[0];

  const fields = [];
  const params = [];
  let nextVehicleName = existing.vehicle_name;
  let nextCity = existing.city;

  if (payload.vehicle_type !== undefined || payload.vehicle_name !== undefined) {
    const rawName = (payload.vehicle_name || payload.vehicle_type || '').trim();
    const matchedType = await findOrCreateVehicleType(
      rawName,
      payload.vehicle_capacity
    );
    nextVehicleName = matchedType ? matchedType.name : rawName;
    fields.push('vehicle_name = ?', 'vehicle_type_id = ?');
    params.push(
      nextVehicleName,
      matchedType ? matchedType.id : null
    );
  }
  if (payload.vehicle_capacity !== undefined) {
    fields.push('vehicle_capacity = ?');
    params.push(payload.vehicle_capacity.trim());
  }
  if (payload.address !== undefined) {
    fields.push('address = ?');
    params.push(payload.address.trim());
  }
  if (payload.area !== undefined) {
    fields.push('area = ?');
    params.push(payload.area.trim());
  }
  if (payload.city !== undefined) {
    nextCity = payload.city.trim();
    fields.push('city = ?');
    params.push(nextCity);
  }
  if (
    !existing.slug ||
    payload.vehicle_type !== undefined ||
    payload.vehicle_name !== undefined ||
    payload.city !== undefined
  ) {
    const updatedSlug = await generateUniqueVehicleSlug(nextVehicleName, nextCity, id);
    fields.push('slug = ?');
    params.push(updatedSlug);
  }
  if (payload.description !== undefined) {
    fields.push('description = ?');
    params.push(payload.description ? payload.description.trim() : null);
  }
  if (payload.available_for !== undefined) {
    const availableForList = normalizeAvailableFor(payload.available_for);
    fields.push('available_for = ?');
    params.push(availableForList.length ? JSON.stringify(availableForList) : null);
  }
  if (payload.status !== undefined && ['active', 'inactive', 'busy'].includes(payload.status)) {
    fields.push('status = ?');
    params.push(payload.status);
  }
  if (Array.isArray(payload.vehicle_photos)) {
    const storedPhotos = persistBase64Photos(payload.vehicle_photos);
    fields.push('vehicle_photos = ?');
    params.push(JSON.stringify(storedPhotos));
  }

  if (fields.length > 0) {
    params.push(id, merchantId);
    await pool.query(
      `UPDATE vehicles SET ${fields.join(', ')} WHERE id = ? AND merchant_id = ?`,
      params
    );
  }

  const [updatedRows] = await pool.query(
    `SELECT v.*, m.name AS owner_name, m.mobile_number AS owner_mobile
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     WHERE v.id = ? LIMIT 1`,
    [id]
  );
  return updatedRows[0] || null;
}

async function deleteMerchantVehicle(id, merchantId) {
  const [result] = await pool.query(
    'DELETE FROM vehicles WHERE id = ? AND merchant_id = ?',
    [id, merchantId]
  );
  return result.affectedRows > 0;
}

module.exports = {
  slugifyText,
  generateUniqueVehicleSlug,
  listPublicVehicles,
  getPublicVehicleById,
  listMerchantVehicles,
  createVehicle,
  updateMerchantVehicle,
  deleteMerchantVehicle,
};
