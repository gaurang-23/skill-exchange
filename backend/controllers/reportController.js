const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const reportService = require('../services/reportService');

// POST /api/v1/reports
const createReport = asyncHandler(async (req, res) => {
  const report = await reportService.createReport(req.user.id, req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Report submitted to administrators',
    data: { report },
  });
});

module.exports = { createReport };
