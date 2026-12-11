const { body } = require('express-validator');
const { TEACHING_FORMATS } = require('../utils/constants');

const createExchangeValidator = [
  body('requestedSkillId')
    .notEmpty()
    .withMessage('Please select the skill you want to learn')
    .isInt({ min: 1 })
    .withMessage('Invalid requested skill'),
  body('offeredSkillId')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage('Invalid offered skill'),
  body('preferredFormat')
    .notEmpty()
    .withMessage('Preferred teaching format is required')
    .isIn(TEACHING_FORMATS)
    .withMessage(`Preferred format must be one of: ${TEACHING_FORMATS.join(', ')}`),
  body('preferredSchedule')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Preferred schedule cannot exceed 255 characters'),
  body('message')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1500 })
    .withMessage('Message cannot exceed 1500 characters'),
];

const updateStatusValidator = [
  body('action')
    .notEmpty()
    .withMessage('Action is required')
    .isIn(['ACCEPT', 'REJECT', 'CANCEL', 'START', 'COMPLETE'])
    .withMessage('Action must be one of: ACCEPT, REJECT, CANCEL, START, COMPLETE'),
];

module.exports = { createExchangeValidator, updateStatusValidator };
