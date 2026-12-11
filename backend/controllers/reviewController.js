const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const reviewService = require('../services/reviewService');

const parseId = (raw, label) => {
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest(`Invalid ${label}`);
  return id;
};

// POST /api/v1/reviews
const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Review submitted successfully', data: { review } });
});

// GET /api/v1/reviews/me
const getMyReviews = asyncHandler(async (req, res) => {
  const overview = await reviewService.getMyReviewsOverview(req.user.id);
  sendSuccess(res, { message: 'Reviews fetched', data: overview });
});

// GET /api/v1/reviews/user/:userId
const listPublicReviewsForUser = asyncHandler(async (req, res) => {
  const userId = parseId(req.params.userId, 'user ID');
  const reviews = await reviewService.listPublicReviewsForUser(userId);
  sendSuccess(res, { message: 'Member reviews fetched', data: { reviews } });
});

module.exports = { createReview, getMyReviews, listPublicReviewsForUser };
