const express = require('express');
const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const profileRoutes = require('./profileRoutes');
const locationRoutes = require('./locationRoutes');
const categoryRoutes = require('./categoryRoutes');
const skillRoutes = require('./skillRoutes');
const userRoutes = require('./userRoutes');
const exchangeRoutes = require('./exchangeRoutes');

const router = express.Router();

// Feature routers mounted under /api/v1
// Added in later phases: /sessions, /messages, /reviews,
// /notifications, /reports, /admin
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/profiles', profileRoutes);
router.use('/locations', locationRoutes);
router.use('/categories', categoryRoutes);
router.use('/skills', skillRoutes);
router.use('/exchanges', exchangeRoutes);

module.exports = router;
