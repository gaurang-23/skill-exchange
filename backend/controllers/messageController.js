const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const messageService = require('../services/messageService');

const parseExchangeId = (raw) => {
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid exchange ID');
  return id;
};

// GET /api/v1/messages/conversations
const listConversations = asyncHandler(async (req, res) => {
  const conversations = await messageService.listConversations(req.user.id);
  sendSuccess(res, { message: 'Conversations fetched', data: { conversations } });
});

// GET /api/v1/messages/exchange/:exchangeId
const getExchangeMessages = asyncHandler(async (req, res) => {
  const exchangeId = parseExchangeId(req.params.exchangeId);
  const result = await messageService.getExchangeMessages(exchangeId, req.user.id);
  sendSuccess(res, { message: 'Messages fetched', data: result });
});

// POST /api/v1/messages/exchange/:exchangeId
const sendMessage = asyncHandler(async (req, res) => {
  const exchangeId = parseExchangeId(req.params.exchangeId);
  const message = await messageService.sendMessage(exchangeId, req.user.id, req.body.body);
  sendSuccess(res, { statusCode: 201, message: 'Message sent', data: { message } });
});

module.exports = { listConversations, getExchangeMessages, sendMessage };
