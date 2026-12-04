const {
  listAdminNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} = require('../models/adminNotificationModel');
const { sendError, sendSuccess } = require('../utils/apiResponse');

async function getAdminNotifications(req, res, next) {
  try {
    const limit = Number(req.query.limit) || 20;
    const data = await listAdminNotifications({ limit });
    return sendSuccess(res, {
      message: 'Notifications fetched successfully',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

async function readAdminNotification(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return sendError(res, { statusCode: 400, message: 'Invalid notification ID' });
    }
    const updated = await markNotificationRead(id);
    if (!updated) {
      return sendError(res, { statusCode: 404, message: 'Notification not found' });
    }
    const data = await listAdminNotifications({ limit: 20 });
    return sendSuccess(res, {
      message: 'Notification marked as read',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

async function readAllAdminNotifications(req, res, next) {
  try {
    await markAllNotificationsRead();
    const data = await listAdminNotifications({ limit: 20 });
    return sendSuccess(res, {
      message: 'All notifications marked as read',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminNotifications,
  readAdminNotification,
  readAllAdminNotifications,
};
