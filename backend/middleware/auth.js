const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');

// Verifies the Bearer JWT and loads the current user from MySQL.
// Role and account status always come from the database, never from the client.
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(ApiError.unauthorized('Authentication token is required'));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(ApiError.unauthorized('Authentication token is required'));
    }

    if (!env.jwt.secret) {
      return next(new ApiError(500, 'JWT_SECRET is not configured on the server'));
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwt.secret);
    } catch {
      return next(ApiError.unauthorized('Invalid or expired authentication token'));
    }

    const user = await User.findByPk(payload.sub);
    if (!user) {
      return next(ApiError.unauthorized('User account no longer exists'));
    }

    if (user.status !== 'ACTIVE') {
      return next(ApiError.forbidden('Your account is suspended. Please contact an administrator.'));
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

// Restricts a route to specific roles, e.g. authorize('ADMIN').
// Must be used after authenticate.
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have permission to access this resource'));
  }

  return next();
};

// Like authenticate, but never blocks the request. Public endpoints use it
// to personalise results (e.g. hide yourself from Discover Members).
const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ') || !env.jwt.secret) return next();

  try {
    const payload = jwt.verify(authHeader.slice(7).trim(), env.jwt.secret);
    const user = await User.findByPk(payload.sub);
    if (user && user.status === 'ACTIVE') req.user = user;
  } catch {
    // Invalid token on a public route: continue as a guest
  }
  return next();
};

module.exports = { authenticate, authorize, optionalAuthenticate };
