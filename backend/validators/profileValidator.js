const { body } = require('express-validator');
const { TEACHING_FORMATS, AVAILABILITY_SLOTS } = require('../utils/constants');

const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('headline')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Headline cannot exceed 150 characters'),
  body('bio')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1500 })
    .withMessage('Bio cannot exceed 1500 characters'),
  body('avatarUrl')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Profile picture URL must be a valid http or https URL')
    .isLength({ max: 500 })
    .withMessage('Profile picture URL is too long'),
  body('cityId')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage('City must be a valid selection'),
  body('localityId')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage('Locality must be a valid selection'),
  body('languages')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Languages must be a list of up to 10 items'),
  body('languages.*')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 40 })
    .withMessage('Each language must be 2 to 40 characters'),
  body('preferredFormat')
    .optional()
    .isIn(TEACHING_FORMATS)
    .withMessage(`Preferred format must be one of: ${TEACHING_FORMATS.join(', ')}`),
  body('availability')
    .optional()
    .isArray()
    .withMessage('Availability must be a list of time slots'),
  body('availability.*')
    .optional()
    .isIn(AVAILABILITY_SLOTS)
    .withMessage(`Each availability slot must be one of: ${AVAILABILITY_SLOTS.join(', ')}`),
  body('learningPreferences')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Learning preferences cannot exceed 1000 characters'),
];

module.exports = { updateProfileValidator };
