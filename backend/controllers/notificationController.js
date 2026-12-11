const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const notificationService = require('../services/notificationService');

const parseId = (raw) => {
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest('Invalid notification ID');
  return id;
};

// GET /api/v1/notifications
const listMyNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.listMyNotifications(req.user.id, { limit: req.query.limit });
  sendSuccess(res, { message: 'Notifications fetched', data: result });
});

// PATCH /api/v1/notifications/read-all
const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user.id);
  sendSuccess(res, { message: 'All notifications marked as read', data: null });
});

// PATCH /api/v1/notifications/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const notification = await notificationService.markAsRead(id, req.user.id);
  sendSuccess(res, { message: 'Notification marked as read', data: { notification } });
});

// DELETE /api/v1/notifications/:id
const deleteNotification = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  await notificationService.deleteNotification(id, req.user.id);
  sendSuccess(res, { message: 'Notification deleted', data: null });
});

module.exports = { listMyNotifications, markAllAsRead, markAsRead, deleteNotification };
