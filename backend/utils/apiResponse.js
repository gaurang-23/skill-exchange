// Helpers that keep every API response in the same shape:
// { success, message, data }            for success
// { success, message, data, pagination } for paginated lists
// Errors are formatted by middleware/errorHandler.js

const sendSuccess = (res, { statusCode = 200, message = 'Success', data = null } = {}) => {
  return res.status(statusCode).json({ success: true, message, data });
};

const sendPaginated = (res, { message = 'Success', rows, count, page, limit }) => {
  return res.status(200).json({
    success: true,
    message,
    data: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit) || 1,
    },
  });
};

module.exports = { sendSuccess, sendPaginated };
