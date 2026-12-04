const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

const UPLOADS_REVIEWS_DIR = path.resolve(__dirname, '../../uploads/reviews');

function persistReviewPhotos(photos = []) {
  if (!Array.isArray(photos) || photos.length === 0) return [];
  fs.mkdirSync(UPLOADS_REVIEWS_DIR, { recursive: true });

  return photos
    .slice(0, 5)
    .map((item, idx) => {
      if (typeof item !== 'string' || !item.trim()) return null;
      const match = item.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
      if (!match) {
        return item.trim();
      }
      const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
      const fileName = `review_${Date.now()}_${idx}.${ext}`;
      const filePath = path.join(UPLOADS_REVIEWS_DIR, fileName);
      fs.writeFileSync(filePath, Buffer.from(match[2], 'base64'));
      return `/uploads/reviews/${fileName}`;
    })
    .filter(Boolean);
}

async function listReviews({ vehicleId = null, limit = 50 } = {}) {
  const conditions = ["r.status = 'approved'"];
  const params = [];

  if (vehicleId) {
    conditions.push('r.vehicle_id = ?');
    params.push(Number(vehicleId));
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);

  const [rows] = await pool.query(
    `SELECT
       r.id,
       r.vehicle_id,
       r.reviewer_name,
       r.reviewer_mobile,
       r.reviewer_email,
       r.reviewer_city,
       r.rating,
       r.review_text,
       r.review_image,
       r.review_images,
       r.status,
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

async function createReview({
  vehicle_id,
  reviewer_name,
  reviewer_mobile,
  reviewer_email = null,
  reviewer_city = null,
  rating,
  review_text,
  review_images = [],
}) {
  const storedPhotos = persistReviewPhotos(review_images);
  const primaryImage = storedPhotos[0] || null;

  const [result] = await pool.query(
    `INSERT INTO reviews (
       vehicle_id, reviewer_name, reviewer_mobile, reviewer_email, reviewer_city,
       rating, review_text, review_image, review_images, status
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [
      Number(vehicle_id),
      reviewer_name.trim(),
      reviewer_mobile.trim(),
      reviewer_email ? reviewer_email.trim().toLowerCase() : null,
      reviewer_city ? reviewer_city.trim() : null,
      Number(rating),
      review_text.trim(),
      primaryImage,
      storedPhotos.length > 0 ? JSON.stringify(storedPhotos) : null,
    ]
  );

  const [rows] = await pool.query(
    `SELECT
       r.id,
       r.vehicle_id,
       r.reviewer_name,
       r.reviewer_mobile,
       r.reviewer_email,
       r.reviewer_city,
       r.rating,
       r.review_text,
       r.review_image,
       r.review_images,
       r.status,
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

async function listAdminReviews({ search = '', status = 'all', rating = 'all', page = 1, limit = 10 } = {}) {
  const conditions = [];
  const params = [];

  if (status === 'pending' || status === 'approved' || status === 'rejected') {
    conditions.push('r.status = ?');
    params.push(status);
  }

  const numericRating = Number(rating);
  if (numericRating >= 1 && numericRating <= 5) {
    conditions.push('r.rating = ?');
    params.push(numericRating);
  }

  const trimmedSearch = String(search || '').trim();
  if (trimmedSearch) {
    const like = `%${trimmedSearch}%`;
    conditions.push(
      '(r.reviewer_name LIKE ? OR r.reviewer_mobile LIKE ? OR r.reviewer_email LIKE ? OR r.reviewer_city LIKE ? OR r.review_text LIKE ? OR v.vehicle_name LIKE ? OR m.name LIKE ?)'
    );
    params.push(like, like, like, like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM reviews r
     INNER JOIN vehicles v ON v.id = r.vehicle_id
     INNER JOIN merchants m ON m.id = v.merchant_id
     ${whereClause}`,
    params
  );

  const [rows] = await pool.query(
    `SELECT
       r.id,
       r.vehicle_id,
       r.reviewer_name,
       r.reviewer_mobile,
       r.reviewer_email,
       r.reviewer_city,
       r.rating,
       r.review_text,
       r.review_image,
       r.review_images,
       r.status,
       r.created_at,
       v.vehicle_name,
       v.vehicle_capacity,
       m.name AS owner_name,
       m.mobile_number AS owner_mobile
     FROM reviews r
     INNER JOIN vehicles v ON v.id = r.vehicle_id
     INNER JOIN merchants m ON m.id = v.merchant_id
     ${whereClause}
     ORDER BY r.created_at DESC, r.id DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);

  return {
    items: rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
  };
}

async function updateReviewStatus(id, status) {
  const [result] = await pool.query(
    'UPDATE reviews SET status = ? WHERE id = ?',
    [status, Number(id)]
  );
  if (result.affectedRows === 0) return null;

  const [rows] = await pool.query(
    `SELECT
       r.id,
       r.vehicle_id,
       r.reviewer_name,
       r.reviewer_mobile,
       r.reviewer_email,
       r.reviewer_city,
       r.rating,
       r.review_text,
       r.review_image,
       r.review_images,
       r.status,
       r.created_at,
       v.vehicle_name,
       v.vehicle_capacity,
       m.name AS owner_name,
       m.mobile_number AS owner_mobile
     FROM reviews r
     INNER JOIN vehicles v ON v.id = r.vehicle_id
     INNER JOIN merchants m ON m.id = v.merchant_id
     WHERE r.id = ?
     LIMIT 1`,
    [Number(id)]
  );
  return rows[0] || null;
}

async function deleteReview(id) {
  const [rows] = await pool.query(
    'SELECT review_image, review_images FROM reviews WHERE id = ? LIMIT 1',
    [Number(id)]
  );
  const existing = rows[0];
  if (!existing) return false;

  const [result] = await pool.query('DELETE FROM reviews WHERE id = ?', [Number(id)]);
  if (result.affectedRows === 0) return false;

  try {
    let imageList = [];
    if (Array.isArray(existing.review_images)) {
      imageList = existing.review_images;
    } else if (typeof existing.review_images === 'string' && existing.review_images.trim()) {
      const parsed = JSON.parse(existing.review_images);
      if (Array.isArray(parsed)) imageList = parsed;
    }
    if (existing.review_image) {
      imageList.push(existing.review_image);
    }
    for (const urlPath of new Set(imageList)) {
      if (typeof urlPath === 'string' && urlPath.startsWith('/uploads/reviews/')) {
        const fileName = path.basename(urlPath);
        const fullPath = path.join(UPLOADS_REVIEWS_DIR, fileName);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }
    }
  } catch {
    // Ignore file cleanup errors after DB delete
  }

  return true;
}

module.exports = {
  listReviews,
  createReview,
  listAdminReviews,
  updateReviewStatus,
  deleteReview,
};
