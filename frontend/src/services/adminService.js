import api from './api';

export const fetchAdminStats = async () => {
  const response = await api.get('/admin/stats');
  return response.data.data;
};

export const fetchAdminUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data.data.users;
};

export const updateAdminUserStatus = async (userId, status) => {
  const response = await api.patch(`/admin/users/${userId}/status`, { status });
  return response.data.data.user;
};

export const fetchAdminCategories = async () => {
  const response = await api.get('/admin/categories');
  return response.data.data.categories;
};

export const createAdminCategory = async (payload) => {
  const response = await api.post('/admin/categories', payload);
  return response.data.data.category;
};

export const updateAdminCategory = async (id, payload) => {
  const response = await api.put(`/admin/categories/${id}`, payload);
  return response.data.data.category;
};

export const toggleAdminCategoryStatus = async (id, isActive) => {
  const response = await api.patch(`/admin/categories/${id}/status`, { isActive });
  return response.data.data.category;
};

export const fetchAdminSkills = async (params = {}) => {
  const response = await api.get('/admin/skills', { params });
  return response.data.data.skills;
};

export const moderateAdminSkill = async (id, status) => {
  const response = await api.patch(`/admin/skills/${id}/status`, { status });
  return response.data.data.skill;
};

export const fetchAdminExchanges = async (params = {}) => {
  const response = await api.get('/admin/exchanges', { params });
  return response.data.data.exchanges;
};

export const fetchAdminReports = async (params = {}) => {
  const response = await api.get('/admin/reports', { params });
  return response.data.data.reports;
};

export const resolveAdminReport = async (id, payload) => {
  const response = await api.patch(`/admin/reports/${id}`, payload);
  return response.data.data.report;
};

export const fetchAdminReviews = async (params = {}) => {
  const response = await api.get('/admin/reviews', { params });
  return response.data.data.reviews;
};

export const moderateAdminReview = async (id, status) => {
  const response = await api.patch(`/admin/reviews/${id}/status`, { status });
  return response.data.data.review;
};
