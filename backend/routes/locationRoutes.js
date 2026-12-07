const express = require('express');
const locationController = require('../controllers/locationController');

const router = express.Router();

// GET /api/v1/locations/cities - Maharashtra cities and their localities from MySQL
router.get('/cities', locationController.listCities);

module.exports = router;
