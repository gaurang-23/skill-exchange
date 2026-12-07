const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

// 404 for any /api route that does not exist
const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

// Central error handler. Every error ends up here and is returned in the
// standard { success: false, message, errors } format.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let errors = err.errors || [];

  // Sequelize unique constraint (e.g. duplicate email)
  if (err instanceof UniqueConstraintError) {
    statusCode = 409;
    message = 'A record with these details already exists';
    errors = err.errors.map((e) => ({ field: e.path, message: e.message }));
  } else if (err instanceof ValidationError) {
    statusCode = 400;
    message = 'Validation failed';
    errors = err.errors.map((e) => ({ field: e.path, message: e.message }));
  } else if (err instanceof ForeignKeyConstraintError) {
    statusCode = 400;
    message = 'Referenced record does not exist or is still in use';
    errors = [];
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
    errors = [];
  }

  if (statusCode >= 500) {
    console.error('[error]', err);
    // Do not leak internal error details outside development
    if (env.nodeEnv !== 'development') message = 'Internal server error';
  }

  res.status(statusCode).json({ success: false, message, errors });
};

module.exports = { notFound, errorHandler };
