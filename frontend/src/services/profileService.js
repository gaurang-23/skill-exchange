import api from './api';

export const fetchMyProfile = async () => {
  const response = await api.get('/profiles/me');
  return response.data.data.user;
};

export const updateMyProfile = async (payload) => {
  const response = await api.put('/profiles/me', payload);
  return response.data.data.user;
};

export const fetchPublicProfile = async (userId) => {
  const response = await api.get(`/profiles/${userId}`);
  return response.data.data.member;
};
