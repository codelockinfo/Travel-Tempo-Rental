const { getDashboardSummary } = require('../models/adminDashboardModel');
const { sendSuccess } = require('../utils/apiResponse');

async function getDashboard(req, res, next) {
  try {
    const range = String(req.query.range || 'all').toLowerCase();
    const summary = await getDashboardSummary(range);
    return sendSuccess(res, {
      message: 'Admin dashboard summary fetched',
      data: summary,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboard,
};
