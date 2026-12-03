const { getSiteSettings, updateSiteSettings } = require('../models/siteSettingsModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

async function fetchPublicSettings(req, res, next) {
  try {
    const settings = await getSiteSettings();
    return sendSuccess(res, {
      message: 'Site settings fetched successfully',
      data: { settings },
    });
  } catch (error) {
    return next(error);
  }
}

async function fetchAdminSettings(req, res, next) {
  try {
    const settings = await getSiteSettings();
    return sendSuccess(res, {
      message: 'Admin site settings fetched successfully',
      data: { settings },
    });
  } catch (error) {
    return next(error);
  }
}

async function saveAdminSettings(req, res, next) {
  try {
    const payload = req.body || {};
    if (payload.site_name !== undefined && !String(payload.site_name).trim()) {
      return sendError(res, { statusCode: 400, message: 'Site Name / Brand Text cannot be empty' });
    }
    if (payload.seo_title !== undefined && !String(payload.seo_title).trim()) {
      return sendError(res, { statusCode: 400, message: 'Default SEO Title cannot be empty' });
    }

    const settings = await updateSiteSettings(payload);
    return sendSuccess(res, {
      message: 'Settings saved successfully',
      data: { settings },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  fetchPublicSettings,
  fetchAdminSettings,
  saveAdminSettings,
};
