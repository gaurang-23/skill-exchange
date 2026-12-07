const express = require('express');
const healthRoutes = require('./healthRoutes');

const router = express.Router();

// Every feature gets its own router file. More routers are added phase by phase:
// /auth, /users, /profiles, /skills, /categories, /locations, /exchanges,
// /sessions, /messages, /reviews, /notifications, /reports, /admin
router.use('/health', healthRoutes);

module.exports = router;
