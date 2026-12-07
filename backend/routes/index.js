const express = require('express');
const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const profileRoutes = require('./profileRoutes');
const locationRoutes = require('./locationRoutes');

const router = express.Router();

// Feature routers mounted under /api/v1
// Added in later phases: /skills, /categories, /exchanges, /sessions,
// /messages, /reviews, /notifications, /reports, /admin
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profiles', profileRoutes);
router.use('/locations', locationRoutes);

module.exports = router;
