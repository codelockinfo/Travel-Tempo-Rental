const app = require('./app');
const env = require('./config/env');
const { testConnection } = require('./config/db');

async function startServer() {
  try {
    await testConnection();
    console.log(`MySQL connected (${env.db.name} @ ${env.db.host}:${env.db.port})`);
  } catch (error) {
    console.warn(`Warning: MySQL connection check failed on startup: ${error.message}`);
  }

  app.listen(env.port, () => {
    console.log(`Server running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
  });
}

startServer();
