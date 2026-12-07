const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const profileService = require('../services/profileService');

// GET /api/v1/profiles/me
const getMyProfile = asyncHandler(async (req, res) => {
  const user = await profileService.getMyProfile(req.user.id);
  sendSuccess(res, {
    message: 'Profile fetched',
    data: { user },
  });
});

// PUT /api/v1/profiles/me
const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await profileService.updateMyProfile(req.user.id, req.body);
  sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user },
  });
});

// GET /api/v1/profiles/:userId
const getPublicProfile = asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (!Number.isInteger(userId) || userId < 1) {
    throw ApiError.badRequest('Invalid user ID');
  }

  const member = await profileService.getPublicProfile(userId);
  sendSuccess(res, {
    message: 'Member profile fetched',
    data: { member },
  });
});

module.exports = { getMyProfile, updateMyProfile, getPublicProfile };
