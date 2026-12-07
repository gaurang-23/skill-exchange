const { body } = require('express-validator');
const { EXPERIENCE_LEVELS, TEACHING_FORMATS, AVAILABILITY_SLOTS } = require('../utils/constants');

const offeredSkillValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Skill title is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Skill title must be between 2 and 120 characters'),
  body('categoryId')
    .notEmpty()
    .withMessage('Category is required')
    .isInt({ min: 1 })
    .withMessage('Select a valid category'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 20, max: 2000 })
    .withMessage('Description must be between 20 and 2000 characters'),
  body('experienceLevel')
    .notEmpty()
    .withMessage('Experience level is required')
    .isIn(EXPERIENCE_LEVELS)
    .withMessage(`Experience level must be one of: ${EXPERIENCE_LEVELS.join(', ')}`),
  body('teachingFormat')
    .notEmpty()
    .withMessage('Teaching format is required')
    .isIn(TEACHING_FORMATS)
    .withMessage(`Teaching format must be one of: ${TEACHING_FORMATS.join(', ')}`),
  body('language')
    .trim()
    .notEmpty()
    .withMessage('Preferred language is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Language must be between 2 and 50 characters'),
  body('cityId')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage('Select a valid city'),
  body('localityId')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage('Select a valid locality'),
  body('availability')
    .optional()
    .isArray()
    .withMessage('Availability must be a list of slots'),
  body('availability.*')
    .optional()
    .isIn(AVAILABILITY_SLOTS)
    .withMessage(`Each availability slot must be one of: ${AVAILABILITY_SLOTS.join(', ')}`),
  body('availabilityNote')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Availability note cannot exceed 255 characters'),
  body('imageUrl')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Image URL must be a valid http or https URL')
    .isLength({ max: 500 })
    .withMessage('Image URL is too long'),
  body('portfolioUrl')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Portfolio link must be a valid http or https URL')
    .isLength({ max: 500 })
    .withMessage('Portfolio link is too long'),
];

const statusValidator = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['ACTIVE', 'INACTIVE'])
    .withMessage('Status must be ACTIVE or INACTIVE'),
];

const wantedSkillValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Skill title is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Skill title must be between 2 and 120 characters'),
  body('categoryId')
    .notEmpty()
    .withMessage('Category is required')
    .isInt({ min: 1 })
    .withMessage('Select a valid category'),
  body('preferredFormat')
    .optional()
    .isIn(TEACHING_FORMATS)
    .withMessage(`Preferred format must be one of: ${TEACHING_FORMATS.join(', ')}`),
  body('notes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Notes cannot exceed 255 characters'),
];

module.exports = { offeredSkillValidator, statusValidator, wantedSkillValidator };
