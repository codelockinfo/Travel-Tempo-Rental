const {
  createInquiry,
  deleteInquiry,
  listInquiries,
  updateInquiryStatus,
} = require('../models/inquiryModel');
const { createAdminNotification } = require('../models/adminNotificationModel');
const { sendError, sendSuccess } = require('../utils/apiResponse');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function submitInquiry(req, res, next) {
  try {
    const {
      name = '',
      mobile_number = '',
      mobile = '',
      email = '',
      topic = '',
      area = '',
      message = '',
    } = req.body || {};

    const cleanName = String(name).trim();
    const cleanMobile = String(mobile_number || mobile).trim();
    const mobileDigits = cleanMobile.replace(/\D/g, '');
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanTopic = String(topic).trim();
    const cleanArea = String(area).trim() || null;
    const cleanMessage = String(message).trim();

    if (!cleanName || cleanName.length < 2) {
      return sendError(res, {
        statusCode: 400,
        message: 'Name is required (at least 2 characters)',
      });
    }
    if (!cleanMobile || mobileDigits.length !== 10) {
      return sendError(res, {
        statusCode: 400,
        message: 'Valid 10-digit mobile number is required',
      });
    }
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Valid email address is required',
      });
    }
    if (!cleanTopic) {
      return sendError(res, { statusCode: 400, message: 'Inquiry topic is required' });
    }
    if (!cleanMessage || cleanMessage.length < 10) {
      return sendError(res, {
        statusCode: 400,
        message: 'Message must be at least 10 characters',
      });
    }

    const inquiry = await createInquiry({
      name: cleanName,
      mobile_number: mobileDigits,
      email: cleanEmail,
      topic: cleanTopic,
      area: cleanArea,
      message: cleanMessage,
    });

    try {
      await createAdminNotification({
        type: 'new_inquiry',
        title: 'New Contact Inquiry',
        message: `${cleanName} (${mobileDigits} · ${cleanEmail}) · ${cleanTopic}`,
        reference_id: inquiry.id,
        link: '/admin/inquiries',
      });
    } catch {
      // Do not fail inquiry submission if notification insert fails
    }

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Inquiry submitted successfully',
      data: { inquiry },
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminInquiries(req, res, next) {
  try {
    const { search = '', status = 'all', page = 1, limit = 10 } = req.query;
    const result = await listInquiries({ search, status, page, limit });
    return sendSuccess(res, {
      message: 'Inquiries fetched successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function toggleAdminInquiryStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};

    if (!id) {
      return sendError(res, { statusCode: 400, message: 'Invalid inquiry ID' });
    }
    if (status !== 'new' && status !== 'resolved') {
      return sendError(res, { statusCode: 400, message: "Status must be 'new' or 'resolved'" });
    }

    const inquiry = await updateInquiryStatus(id, status);
    if (!inquiry) {
      return sendError(res, { statusCode: 404, message: 'Inquiry not found' });
    }

    return sendSuccess(res, {
      message: status === 'resolved' ? 'Inquiry marked as resolved' : 'Inquiry reopened',
      data: { inquiry },
    });
  } catch (error) {
    return next(error);
  }
}

async function removeAdminInquiry(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return sendError(res, { statusCode: 400, message: 'Invalid inquiry ID' });
    }

    const deleted = await deleteInquiry(id);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Inquiry not found' });
    }

    return sendSuccess(res, {
      message: 'Inquiry deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  submitInquiry,
  getAdminInquiries,
  toggleAdminInquiryStatus,
  removeAdminInquiry,
};
