const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const sessionService = require('../services/sessionService');

const parseId = (raw) => {
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid session ID');
  return id;
};

// GET /api/v1/sessions
const listMySessions = asyncHandler(async (req, res) => {
  const exchangeId = req.query.exchangeId ? parseInt(req.query.exchangeId, 10) : undefined;
  const sessions = await sessionService.listMySessions(req.user.id, { exchangeId });
  sendSuccess(res, { message: 'Sessions fetched', data: { sessions } });
});

// POST /api/v1/sessions
const createSession = asyncHandler(async (req, res) => {
  const session = await sessionService.createSession(req.user.id, req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Learning session scheduled successfully',
    data: { session },
  });
});

// PATCH /api/v1/sessions/:id/status
const updateSessionStatus = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const session = await sessionService.updateSessionStatus(id, req.user.id, req.body.status);
  sendSuccess(res, { message: 'Session status updated', data: { session } });
});

module.exports = { listMySessions, createSession, updateSessionStatus };
