const { pool } = require('../config/db');

async function getInquiryById(id) {
  const [rows] = await pool.query(
    `SELECT id, name, mobile_number, email, topic, area, message, status, created_at, updated_at
     FROM inquiries
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function createInquiry({ name, mobile_number, email = null, topic, area = null, message }) {
  const [result] = await pool.query(
    `INSERT INTO inquiries (name, mobile_number, email, topic, area, message, status)
     VALUES (?, ?, ?, ?, ?, ?, 'new')`,
    [name, mobile_number, email || null, topic, area || null, message]
  );
  return getInquiryById(result.insertId);
}

async function listInquiries({ search = '', status = 'all', page = 1, limit = 10 } = {}) {
  const conditions = [];
  const params = [];

  if (status === 'new' || status === 'resolved') {
    conditions.push('status = ?');
    params.push(status);
  }

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    const like = `%${trimmedSearch}%`;
    conditions.push(
      '(name LIKE ? OR mobile_number LIKE ? OR email LIKE ? OR topic LIKE ? OR area LIKE ? OR message LIKE ?)'
    );
    params.push(like, like, like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM inquiries ${whereClause}`,
    params
  );

  const [rows] = await pool.query(
    `SELECT id, name, mobile_number, email, topic, area, message, status, created_at, updated_at
     FROM inquiries
     ${whereClause}
     ORDER BY created_at DESC, id DESC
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

async function updateInquiryStatus(id, status) {
  const [result] = await pool.query(
    'UPDATE inquiries SET status = ? WHERE id = ?',
    [status, id]
  );
  if (result.affectedRows === 0) return null;
  return getInquiryById(id);
}

async function deleteInquiry(id) {
  const [result] = await pool.query('DELETE FROM inquiries WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  getInquiryById,
  createInquiry,
  listInquiries,
  updateInquiryStatus,
  deleteInquiry,
};
