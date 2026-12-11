const express = require('express');
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createReportValidator } = require('../validators/moderationValidator');

const router = express.Router();

router.post('/', authenticate, createReportValidator, validate, reportController.createReport);

module.exports = router;
