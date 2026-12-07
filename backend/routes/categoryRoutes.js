const express = require('express');
const categoryController = require('../controllers/categoryController');

const router = express.Router();

// GET /api/v1/categories - active skill categories with listing counts
router.get('/', categoryController.listCategories);

module.exports = router;
