const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const exchangeService = require('../services/exchangeService');

const parseId = (raw) => {
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id) || id < 1) {
    throw ApiError.badRequest('Invalid exchange ID');
  }
  return id;
};

// POST /api/v1/exchanges
const createExchange = asyncHandler(async (req, res) => {
  const exchange = await exchangeService.createExchange(req.user.id, req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Exchange request submitted successfully',
    data: { exchange },
  });
});

// GET /api/v1/exchanges
const listMyExchanges = asyncHandler(async (req, res) => {
  const exchanges = await exchangeService.listMyExchanges(req.user.id, {
    bucket: req.query.bucket || 'all',
  });
  sendSuccess(res, {
    message: 'Exchanges fetched',
    data: { exchanges },
  });
});

// GET /api/v1/exchanges/stats
const getMyExchangeStats = asyncHandler(async (req, res) => {
  const stats = await exchangeService.getMyExchangeStats(req.user.id);
  sendSuccess(res, {
    message: 'Exchange statistics fetched',
    data: { stats },
  });
});

// GET /api/v1/exchanges/:id
const getExchangeById = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const exchange = await exchangeService.getExchangeById(id, req.user);
  sendSuccess(res, {
    message: 'Exchange details fetched',
    data: { exchange },
  });
});

// PATCH /api/v1/exchanges/:id/status
const updateExchangeStatus = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const exchange = await exchangeService.updateExchangeStatus(id, req.user.id, req.body.action);
  sendSuccess(res, {
    message: 'Exchange status updated',
    data: { exchange },
  });
});

module.exports = {
  createExchange,
  listMyExchanges,
  getMyExchangeStats,
  getExchangeById,
  updateExchangeStatus,
};
