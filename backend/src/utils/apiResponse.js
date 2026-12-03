/**
 * Sends a standardized success JSON response.
 */
function sendSuccess(res, { statusCode = 200, message = 'Success', data = null } = {}) {
  const payload = { success: true, message };
  if (data !== null) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
}

/**
 * Sends a standardized error JSON response.
 */
function sendError(res, { statusCode = 500, message = 'Internal Server Error', details = null } = {}) {
  const payload = { success: false, message };
  if (details !== null) {
    payload.details = details;
  }
  return res.status(statusCode).json(payload);
}

module.exports = {
  sendSuccess,
  sendError,
};
