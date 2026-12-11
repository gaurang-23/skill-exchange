const { body } = require('express-validator');

const createReviewValidator = [
  body('exchangeId')
    .notEmpty()
    .withMessage('Exchange is required')
    .isInt({ min: 1 })
    .withMessage('Invalid exchange ID'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1500 })
    .withMessage('Review comment cannot exceed 1500 characters'),
];

const createReportValidator = [
  body('reason')
    .trim()
    .notEmpty()
    .withMessage('Please select or enter a reason')
    .isLength({ min: 3, max: 120 })
    .withMessage('Reason must be between 3 and 120 characters'),
  body('details')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1500 })
    .withMessage('Details cannot exceed 1500 characters'),
  body('reportedUserId').optional({ nullable: true }).isInt({ min: 1 }),
  body('skillListingId').optional({ nullable: true }).isInt({ min: 1 }),
  body('reviewId').optional({ nullable: true }).isInt({ min: 1 }),
];

const categoryValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Category name must be between 2 and 80 characters'),
  body('description')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Description cannot exceed 255 characters'),
];

const resolveReportValidator = [
  body('status')
    .notEmpty()
    .isIn(['RESOLVED', 'DISMISSED', 'OPEN'])
    .withMessage('Status must be RESOLVED, DISMISSED, or OPEN'),
  body('adminNote')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Admin note cannot exceed 500 characters'),
];

module.exports = {
  createReviewValidator,
  createReportValidator,
  categoryValidator,
  resolveReportValidator,
};
