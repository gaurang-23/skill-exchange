const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const categoryService = require('../services/categoryService');

// GET /api/v1/categories
const listCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.listCategories();
  sendSuccess(res, {
    message: 'Skill categories fetched',
    data: { categories },
  });
});

module.exports = { listCategories };
