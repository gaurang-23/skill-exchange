import api from './api';

export const registerUser = async ({ name, email, password }) => {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data.data; // { user, token }
};

export const loginUser = async ({ email, password }) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data.data; // { user, token }
};

export const logoutUser = async () => {
  await api.post('/auth/logout');
};

export const fetchCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data.data.user;
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const response = await api.patch('/auth/password', { currentPassword, newPassword });
  return response.data;
};
