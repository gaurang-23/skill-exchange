const express = require('express');
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createReviewValidator } = require('../validators/moderationValidator');

const router = express.Router();

router.get('/me', authenticate, reviewController.getMyReviews);
router.get('/user/:userId', reviewController.listPublicReviewsForUser);
router.post('/', authenticate, createReviewValidator, validate, reviewController.createReview);

module.exports = router;
