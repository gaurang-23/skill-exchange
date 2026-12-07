const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const authService = require('../services/authService');

// POST /api/v1/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const result = await authService.register({ name, email, password });

  sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully',
    data: result,
  });
});

// POST /api/v1/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password });

  sendSuccess(res, {
    message: 'Logged in successfully',
    data: result,
  });
});

// POST /api/v1/auth/logout
// JWT is stateless, so logout confirms the request and the client removes the stored token.
const logout = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Logged out successfully',
    data: null,
  });
});

// GET /api/v1/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  sendSuccess(res, {
    message: 'Current user fetched',
    data: { user },
  });
});

// PATCH /api/v1/auth/password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(req.user.id, { currentPassword, newPassword });

  sendSuccess(res, {
    message: 'Password updated successfully',
    data: null,
  });
});

module.exports = { register, login, logout, getMe, changePassword };
