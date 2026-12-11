import api from './api';

export const fetchMySessions = async (exchangeId = null) => {
  const params = exchangeId ? { exchangeId } : {};
  const response = await api.get('/sessions', { params });
  return response.data.data.sessions;
};

export const createSession = async (payload) => {
  const response = await api.post('/sessions', payload);
  return response.data.data.session;
};

export const updateSessionStatus = async (id, status) => {
  const response = await api.patch(`/sessions/${id}/status`, { status });
  return response.data.data.session;
};
