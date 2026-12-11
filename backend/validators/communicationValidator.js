const { body } = require('express-validator');
const { TEACHING_FORMATS } = require('../utils/constants');

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;

const createSessionValidator = [
  body('exchangeId')
    .notEmpty()
    .withMessage('Exchange is required')
    .isInt({ min: 1 })
    .withMessage('Invalid exchange ID'),
  body('sessionDate')
    .notEmpty()
    .withMessage('Session date is required')
    .isISO8601()
    .withMessage('Session date must be a valid date (YYYY-MM-DD)'),
  body('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .matches(TIME_REGEX)
    .withMessage('Start time must be in HH:MM format'),
  body('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .matches(TIME_REGEX)
    .withMessage('End time must be in HH:MM format')
    .custom((endTime, { req }) => {
      if (req.body.startTime && endTime <= req.body.startTime) {
        throw new Error('End time must be later than start time');
      }
      return true;
    }),
  body('format')
    .notEmpty()
    .withMessage('Session format is required')
    .isIn(TEACHING_FORMATS)
    .withMessage(`Format must be one of: ${TEACHING_FORMATS.join(', ')}`),
  body('locationOrLink')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Location or meeting link cannot exceed 255 characters'),
  body('agenda')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Agenda cannot exceed 255 characters'),
];

const updateSessionStatusValidator = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['COMPLETED', 'CANCELLED'])
    .withMessage('Status must be COMPLETED or CANCELLED'),
];

const sendMessageValidator = [
  body('body')
    .trim()
    .notEmpty()
    .withMessage('Message text cannot be empty')
    .isLength({ max: 2000 })
    .withMessage('Message cannot exceed 2000 characters'),
];

module.exports = { createSessionValidator, updateSessionStatusValidator, sendMessageValidator };
