const { getTempoById } = require('../models/adminTempoModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

async function getAdminTempoDetails(req, res, next) {
  try {
    const tempoId = Number(req.params.id);
    if (!tempoId) {
      return sendError(res, { statusCode: 400, message: 'Invalid tempo ID' });
    }

    const tempo = await getTempoById(tempoId);
    if (!tempo) {
      return sendError(res, { statusCode: 404, message: 'Tempo not found' });
    }

    return sendSuccess(res, {
      message: 'Tempo details fetched successfully',
      data: { tempo },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminTempoDetails,
};
