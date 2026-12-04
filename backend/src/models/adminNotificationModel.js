const { pool } = require('../config/db');

async function createAdminNotification({
  type,
  title,
  message,
  reference_id = null,
  link = null,
}) {
  const [result] = await pool.query(
    `INSERT INTO admin_notifications (type, title, message, reference_id, link)
     VALUES (?, ?, ?, ?, ?)`,
    [type, title, message, reference_id, link]
  );
  return result.insertId;
}

async function listAdminNotifications({ limit = 20 } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 50);

  const [[countRow]] = await pool.query(
    'SELECT COUNT(*) AS unread_count FROM admin_notifications WHERE is_read = 0'
  );

  const [rows] = await pool.query(
    `SELECT id, type, title, message, reference_id, link, is_read, created_at
     FROM admin_notifications
     ORDER BY created_at DESC, id DESC
     LIMIT ?`,
    [safeLimit]
  );

  return {
    unreadCount: Number(countRow?.unread_count || 0),
    items: rows.map((row) => ({
      ...row,
      is_read: Boolean(row.is_read),
    })),
  };
}

async function markNotificationRead(id) {
  const [result] = await pool.query(
    'UPDATE admin_notifications SET is_read = 1 WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

async function markAllNotificationsRead() {
  await pool.query('UPDATE admin_notifications SET is_read = 1 WHERE is_read = 0');
  return true;
}

module.exports = {
  createAdminNotification,
  listAdminNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
