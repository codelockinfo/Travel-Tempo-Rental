const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../config/env');

const MIGRATIONS_DIR = path.resolve(__dirname, '../../../database/migrations');

async function initDb() {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });

  try {
    const schemaSql = fs.readFileSync(
      path.resolve(__dirname, '../../../database/schema.sql'),
      'utf8'
    );
    const seedSql = fs.readFileSync(
      path.resolve(__dirname, '../../../database/seed.sql'),
      'utf8'
    );

    await connection.query(schemaSql);
    console.log('Database schema applied successfully.');

    await connection.query(seedSql);
    console.log('Database seed data applied successfully.');

    // Record existing migrations as applied since schema.sql reflects the latest schema
    await connection.query(`USE \`${env.db.name}\``);
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        filename VARCHAR(255) NOT NULL,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_schema_migrations_filename (filename)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    if (fs.existsSync(MIGRATIONS_DIR)) {
      const files = fs
        .readdirSync(MIGRATIONS_DIR)
        .filter((f) => f.endsWith('.sql'))
        .sort();
      for (const file of files) {
        await connection.query(
          'INSERT IGNORE INTO schema_migrations (filename) VALUES (?)',
          [file]
        );
      }
    }
  } finally {
    await connection.end();
  }
}

initDb().catch((error) => {
  console.error('Database initialization failed:', error.message);
  process.exit(1);
});
