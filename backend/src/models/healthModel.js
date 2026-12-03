const { pool } = require('../config/db');

async function checkDatabaseStatus() {
  const [rows] = await pool.query('SELECT 1 AS ok, DATABASE() AS database_name');
  return rows[0];
}

module.exports = {
  checkDatabaseStatus,
};
