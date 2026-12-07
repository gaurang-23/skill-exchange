const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const locationService = require('../services/locationService');

// GET /api/v1/locations/cities
const listCities = asyncHandler(async (req, res) => {
  const cities = await locationService.getCitiesWithLocalities();
  sendSuccess(res, {
    message: 'Cities fetched',
    data: { cities },
  });
});

module.exports = { listCities };
