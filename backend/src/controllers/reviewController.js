const { createReview, listReviews } = require('../models/reviewModel');
const { sendError, sendSuccess } = require('../utils/apiResponse');

async function getReviews(req, res, next) {
  try {
    const vehicleId = req.query.vehicleId ? Number(req.query.vehicleId) : null;
    const reviews = await listReviews({ vehicleId });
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
    const { vehicle_id, reviewer_name = 'Happy Customer', rating, review_text = '' } = req.body;
    const numericRating = Number(rating);

    if (!vehicle_id || !Number(vehicle_id)) {
      return sendError(res, { statusCode: 400, message: 'Valid vehicle_id is required' });
    }
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return sendError(res, { statusCode: 400, message: 'Rating must be between 1 and 5' });
    }
    if (!review_text.trim()) {
      return sendError(res, { statusCode: 400, message: 'Review text is required' });
    }

    const review = await createReview({
      vehicle_id,
      reviewer_name: reviewer_name.trim() || 'Happy Customer',
      rating: numericRating,
      review_text,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Review submitted successfully',
      data: { review },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getReviews,
  addReview,
};
