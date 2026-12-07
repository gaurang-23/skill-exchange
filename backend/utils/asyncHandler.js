// Wraps an async route handler so rejected promises go to the error middleware
// instead of crashing the server. Express 4 does not do this automatically.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
