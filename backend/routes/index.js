const express = require('express');
const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const profileRoutes = require('./profileRoutes');
const locationRoutes = require('./locationRoutes');
const categoryRoutes = require('./categoryRoutes');
const skillRoutes = require('./skillRoutes');
const userRoutes = require('./userRoutes');
const exchangeRoutes = require('./exchangeRoutes');
const sessionRoutes = require('./sessionRoutes');
const messageRoutes = require('./messageRoutes');
const notificationRoutes = require('./notificationRoutes');
const reviewRoutes = require('./reviewRoutes');
const reportRoutes = require('./reportRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

// All feature routers mounted under /api/v1
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/profiles', profileRoutes);
router.use('/locations', locationRoutes);
router.use('/categories', categoryRoutes);
router.use('/skills', skillRoutes);
router.use('/exchanges', exchangeRoutes);
router.use('/sessions', sessionRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reviews', reviewRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
