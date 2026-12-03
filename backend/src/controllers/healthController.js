const { checkDatabaseStatus } = require('../models/healthModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

async function getHealth(req, res) {
  try {
    const dbStatus = await checkDatabaseStatus();
    return sendSuccess(res, {
      message: 'Happy Traveller API is running',
      data: {
        status: 'ok',
        database: 'connected',
        databaseName: dbStatus?.database_name || null,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 503,
      message: 'API is running, but database connection failed',
      details: error.message,
    });
  }
}

module.exports = {
  getHealth,
};
