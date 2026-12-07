const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const healthService = require('../services/healthService');
const { APP_NAME } = require('../utils/constants');

// GET /api/v1/health
// Lets the frontend (and the developer) check whether the API and MySQL are reachable.
const getHealth = asyncHandler(async (req, res) => {
  const database = await healthService.checkDatabase();

  sendSuccess(res, {
    message: database.connected ? 'API and database are running' : 'API is running, database is not reachable',
    data: {
      app: APP_NAME,
      api: 'ok',
      database,
      time: new Date().toISOString(),
    },
  });
});

module.exports = { getHealth };
