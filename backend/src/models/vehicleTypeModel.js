const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

const UPLOADS_VEHICLE_TYPES_DIR = path.resolve(__dirname, '../../uploads/vehicle-types');

function slugifyVehicleType(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function persistVehicleTypeImage(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    return null;
  }

  const match = value.match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$/i);
  if (!match) {
    return value.trim() || null;
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    const err = new Error('Vehicle type image must be 5 MB or smaller');
    err.statusCode = 400;
    throw err;
  }

  fs.mkdirSync(UPLOADS_VEHICLE_TYPES_DIR, { recursive: true });
  const rawType = match[1].toLowerCase();
  const ext = rawType === 'jpeg' ? 'jpg' : rawType === 'svg+xml' ? 'svg' : rawType;
  const fileName = `vt_${Date.now()}.${ext}`;
  const filePath = path.join(UPLOADS_VEHICLE_TYPES_DIR, fileName);
  fs.writeFileSync(filePath, buffer);
  return `/uploads/vehicle-types/${fileName}`;
}

async function listPublicVehicleTypes() {
  const [rows] = await pool.query(
    `SELECT id, name, slug, default_capacity, description, image, sort_order
     FROM vehicle_types
     WHERE status = 'active'
     ORDER BY sort_order ASC, name ASC`
  );
  return rows;
}

async function listAdminVehicleTypes({ search = '', status = 'all' } = {}) {
  const conditions = [];
  const params = [];

  if (status === 'active' || status === 'inactive') {
    conditions.push('vt.status = ?');
    params.push(status);
  }

  const trimmed = String(search || '').trim();
  if (trimmed) {
    const like = `%${trimmed}%`;
    conditions.push('(vt.name LIKE ? OR vt.slug LIKE ? OR vt.default_capacity LIKE ? OR vt.description LIKE ?)');
    params.push(like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT
       vt.id,
       vt.name,
       vt.slug,
       vt.default_capacity,
       vt.description,
       vt.image,
       vt.status,
       vt.sort_order,
       vt.created_at,
       vt.updated_at,
       COUNT(v.id) AS vehicle_count
     FROM vehicle_types vt
     LEFT JOIN vehicles v
       ON v.vehicle_type_id = vt.id
       OR (v.vehicle_type_id IS NULL AND LOWER(v.vehicle_name) = LOWER(vt.name))
     ${whereClause}
     GROUP BY vt.id
     ORDER BY vt.sort_order ASC, vt.name ASC`,
    params
  );

  return rows.map((row) => ({
    ...row,
    sort_order: Number(row.sort_order || 0),
    vehicle_count: Number(row.vehicle_count || 0),
  }));
}

async function getVehicleTypeById(id) {
  const [rows] = await pool.query(
    `SELECT
       vt.*,
       COUNT(v.id) AS vehicle_count
     FROM vehicle_types vt
     LEFT JOIN vehicles v
       ON v.vehicle_type_id = vt.id
       OR (v.vehicle_type_id IS NULL AND LOWER(v.vehicle_name) = LOWER(vt.name))
     WHERE vt.id = ?
     GROUP BY vt.id
     LIMIT 1`,
    [id]
  );
  if (!rows[0]) return null;
  return {
    ...rows[0],
    sort_order: Number(rows[0].sort_order || 0),
    vehicle_count: Number(rows[0].vehicle_count || 0),
  };
}

async function findVehicleTypeByName(name) {
  const [rows] = await pool.query(
    `SELECT id, name, default_capacity, description, image, status, sort_order
     FROM vehicle_types
     WHERE LOWER(name) = LOWER(?)
     LIMIT 1`,
    [String(name || '').trim()]
  );
  return rows[0] || null;
}

async function findOrCreateVehicleType(name, defaultCapacity = null) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return null;

  const existing = await findVehicleTypeByName(cleanName);
  if (existing) return existing;

  const [[maxRow]] = await pool.query(
    'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM vehicle_types'
  );
  const nextOrder = Number(maxRow?.max_order || 0) + 1;

  try {
    return await createVehicleType({
      name: cleanName.slice(0, 80),
      default_capacity: defaultCapacity ? String(defaultCapacity).trim().slice(0, 50) : null,
      status: 'active',
      sort_order: nextOrder,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return findVehicleTypeByName(cleanName);
    }
    throw error;
  }
}

async function createVehicleType({
  name,
  slug = null,
  default_capacity = null,
  description = null,
  image = null,
  status = 'active',
  sort_order = 0,
}) {
  const storedImage = persistVehicleTypeImage(image);
  const resolvedSlug = slugifyVehicleType(slug || name);
  const [result] = await pool.query(
    `INSERT INTO vehicle_types (name, slug, default_capacity, description, image, status, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      name.trim(),
      resolvedSlug || null,
      default_capacity ? String(default_capacity).trim() : null,
      description ? String(description).trim() : null,
      storedImage,
      status === 'inactive' ? 'inactive' : 'active',
      Number(sort_order) || 0,
    ]
  );
  return getVehicleTypeById(result.insertId);
}

async function updateVehicleType(id, { name, slug, default_capacity, description, image, status, sort_order }) {
  const existing = await getVehicleTypeById(id);
  if (!existing) return null;

  const updates = [];
  const params = [];

  if (name !== undefined) {
    updates.push('name = ?');
    params.push(String(name).trim());
  }
  if (slug !== undefined) {
    const cleanSlug = slugifyVehicleType(slug || name || existing.name);
    updates.push('slug = ?');
    params.push(cleanSlug || null);
  } else if (name !== undefined && !existing.slug) {
    updates.push('slug = ?');
    params.push(slugifyVehicleType(name) || null);
  }
  if (default_capacity !== undefined) {
    updates.push('default_capacity = ?');
    params.push(default_capacity ? String(default_capacity).trim() : null);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description ? String(description).trim() : null);
  }
  if (image !== undefined) {
    updates.push('image = ?');
    params.push(persistVehicleTypeImage(image));
  }
  if (status === 'active' || status === 'inactive') {
    updates.push('status = ?');
    params.push(status);
  }
  if (sort_order !== undefined) {
    updates.push('sort_order = ?');
    params.push(Number(sort_order) || 0);
  }

  if (updates.length > 0) {
    params.push(id);
    await pool.query(`UPDATE vehicle_types SET ${updates.join(', ')} WHERE id = ?`, params);
  }

  if (name !== undefined && String(name).trim() !== existing.name) {
    await pool.query(
      `UPDATE vehicles
       SET vehicle_name = ?
       WHERE vehicle_type_id = ? OR LOWER(vehicle_name) = LOWER(?)`,
      [String(name).trim(), id, existing.name]
    );
  }

  return getVehicleTypeById(id);
}

async function updateVehicleTypeStatus(id, status) {
  const [result] = await pool.query(
    `UPDATE vehicle_types SET status = ? WHERE id = ?`,
    [status, id]
  );
  if (result.affectedRows === 0) return null;
  return getVehicleTypeById(id);
}

async function deleteVehicleType(id) {
  const [result] = await pool.query(`DELETE FROM vehicle_types WHERE id = ?`, [id]);
  return result.affectedRows > 0;
}

module.exports = {
  listPublicVehicleTypes,
  listAdminVehicleTypes,
  getVehicleTypeById,
  findVehicleTypeByName,
  findOrCreateVehicleType,
  createVehicleType,
  updateVehicleType,
  updateVehicleTypeStatus,
  deleteVehicleType,
};
