const { Notification } = require('../models');
const ApiError = require('../utils/ApiError');

const listMyNotifications = async (userId, { limit = 40 } = {}) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: Math.min(Number(limit) || 40, 100),
    }),
    Notification.count({ where: { userId, isRead: false } }),
  ]);

  return { notifications, unreadCount };
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findByPk(notificationId);
  if (!notification) {
    throw ApiError.notFound('Notification not found');
  }
  if (notification.userId !== userId) {
    throw ApiError.forbidden('You can only update your own notifications');
  }

  if (!notification.isRead) {
    await notification.update({ isRead: true });
  }
  return notification;
};

const markAllAsRead = async (userId) => {
  await Notification.update({ isRead: true }, { where: { userId, isRead: false } });
};

const deleteNotification = async (notificationId, userId) => {
  const notification = await Notification.findByPk(notificationId);
  if (!notification) {
    throw ApiError.notFound('Notification not found');
  }
  if (notification.userId !== userId) {
    throw ApiError.forbidden('You can only delete your own notifications');
  }
  await notification.destroy();
};

module.exports = {
  listMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
