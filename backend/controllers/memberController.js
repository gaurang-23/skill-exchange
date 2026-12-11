const asyncHandler = require('../utils/asyncHandler');
const { sendPaginated, sendSuccess } = require('../utils/apiResponse');
const memberService = require('../services/memberService');
const matchService = require('../services/matchService');

// GET /api/v1/users/members
const listMembers = asyncHandler(async (req, res) => {
  const result = await memberService.listMembers(req.query, req.user ? req.user.id : null);
  sendPaginated(res, { message: 'Members fetched', ...result });
});

// GET /api/v1/users/me/matches
const getMyMatches = asyncHandler(async (req, res) => {
  const result = await matchService.getMatchesForUser(req.user.id, {
    city: req.query.city,
    limit: req.query.limit,
  });
  sendSuccess(res, { message: 'Suggested matches fetched', data: result });
});

module.exports = { listMembers, getMyMatches };
