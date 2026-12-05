const {
  createReview,
  deleteReview,
  listAdminReviews,
  listReviews,
  updateReviewStatus,
} = require('../models/reviewModel');
const { createAdminNotification } = require('../models/adminNotificationModel');
const { notifyNewReview } = require('../services/slackNotificationService');
const { sendError, sendSuccess } = require('../utils/apiResponse');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;
const CITY_REGEX = /^[a-zA-Z\s.-]+$/;

async function getReviews(req, res, next) {
  try {
    const vehicleId = req.query.vehicleId ? Number(req.query.vehicleId) : null;
    const scope = req.query.scope ? String(req.query.scope).trim().toLowerCase() : null;
    const reviews = await listReviews({ vehicleId, scope });
    return sendSuccess(res, {
      message: 'Reviews fetched successfully',
      data: { reviews },
    });
  } catch (error) {
    return next(error);
  }
}

async function addReview(req, res, next) {
  try {
    const {
      vehicle_id,
      reviewer_name = '',
      reviewer_mobile = '',
      reviewer_email = '',
      reviewer_city = '',
      rating,
      review_text = '',
      review_images,
      review_image,
    } = req.body || {};

    const numericRating = Number(rating);
    const cleanName = String(reviewer_name).trim();
    const mobileDigits = String(reviewer_mobile).replace(/\D/g, '');
    const cleanEmail = String(reviewer_email).trim().toLowerCase();
    const cleanCity = String(reviewer_city).trim();
    const cleanReviewText = String(review_text).trim();

    const parsedVehicleId =
      vehicle_id !== undefined && vehicle_id !== null && String(vehicle_id).trim() !== ''
        ? Number(vehicle_id)
        : null;
    if (parsedVehicleId !== null && (!Number.isInteger(parsedVehicleId) || parsedVehicleId <= 0)) {
      return sendError(res, { statusCode: 400, message: 'Valid vehicle_id is required' });
    }
    const nameLetterCount = (cleanName.match(/[a-zA-Z]/g) || []).length;
    if (!cleanName || !NAME_REGEX.test(cleanName) || nameLetterCount < 2) {
      return sendError(res, {
        statusCode: 400,
        message: 'Please enter a valid name (letters only, at least 2 characters)',
      });
    }
    if (mobileDigits && !/^[6-9]\d{9}$/.test(mobileDigits)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Please enter a valid 10-digit mobile number',
      });
    }
    if (cleanEmail && !EMAIL_REGEX.test(cleanEmail)) {
      return sendError(res, { statusCode: 400, message: 'Please enter a valid email address' });
    }
    if (cleanCity && (!CITY_REGEX.test(cleanCity) || (cleanCity.match(/[a-zA-Z]/g) || []).length < 2)) {
      return sendError(res, {
        statusCode: 400,
        message: 'City name must contain letters only (at least 2 characters)',
      });
    }
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return sendError(res, { statusCode: 400, message: 'Rating must be between 1 and 5' });
    }
    if (!cleanReviewText || cleanReviewText.length < 5) {
      return sendError(res, {
        statusCode: 400,
        message: 'Review text must be at least 5 characters',
      });
    }

    const photosList = Array.isArray(review_images)
      ? review_images
      : review_image
      ? [review_image]
      : [];

    const review = await createReview({
      vehicle_id: parsedVehicleId,
      reviewer_name: cleanName,
      reviewer_mobile: mobileDigits || null,
      reviewer_email: cleanEmail || null,
      reviewer_city: cleanCity || null,
      rating: numericRating,
      review_text: cleanReviewText,
      review_images: photosList,
    });

    const isPlatformReview = review?.review_type === 'platform';

    if (isPlatformReview) {
      try {
        await createAdminNotification({
          type: 'new_review',
          title: 'New Platform Review Pending Approval',
          message: `${cleanName} (${numericRating}★) submitted a TempoWala platform review${cleanCity ? ` · ${cleanCity}` : ''}`,
          reference_id: review?.id || null,
          link: '/admin/reviews',
        });
      } catch {
        // Do not fail review submission if notification creation fails
      }

      void notifyNewReview(review);
    }

    return sendSuccess(res, {
      statusCode: 201,
      message: isPlatformReview
        ? 'Review submitted! It will appear publicly once approved by admin.'
        : 'Thank you! Your review has been published.',
      data: { review },
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminReviews(req, res, next) {
  try {
    const { search = '', status = 'all', rating = 'all', page = 1, limit = 10 } = req.query;
    const result = await listAdminReviews({ search, status, rating, page, limit });
    return sendSuccess(res, {
      message: 'Admin reviews fetched successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function toggleAdminReviewStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Status must be pending, approved, or rejected',
      });
    }

    const review = await updateReviewStatus(req.params.id, status);
    if (!review) {
      return sendError(res, { statusCode: 404, message: 'Review not found' });
    }

    return sendSuccess(res, {
      message: `Review marked as ${status}`,
      data: { review },
    });
  } catch (error) {
    return next(error);
  }
}

async function removeAdminReview(req, res, next) {
  try {
    const deleted = await deleteReview(req.params.id);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Review not found' });
    }
    return sendSuccess(res, {
      message: 'Review deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getReviews,
  addReview,
  getAdminReviews,
  toggleAdminReviewStatus,
  removeAdminReview,
};
