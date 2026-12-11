import api from './api';

export const fetchMyNotifications = async (limit = 40) => {
  const response = await api.get('/notifications', { params: { limit } });
  return response.data.data; // { notifications, unreadCount }
};

export const markNotificationRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data.data.notification;
};

export const markAllNotificationsRead = async () => {
  await api.patch('/notifications/read-all');
};

export const deleteNotification = async (id) => {
  await api.delete(`/notifications/${id}`);
};
