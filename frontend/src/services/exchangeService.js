import api from './api';

export const createExchangeRequest = async (payload) => {
  const response = await api.post('/exchanges', payload);
  return response.data.data.exchange;
};

export const fetchMyExchanges = async (bucket = 'all') => {
  const response = await api.get('/exchanges', { params: { bucket } });
  return response.data.data.exchanges;
};

export const fetchMyExchangeStats = async () => {
  const response = await api.get('/exchanges/stats');
  return response.data.data.stats;
};

export const fetchExchangeById = async (id) => {
  const response = await api.get(`/exchanges/${id}`);
  return response.data.data.exchange;
};

export const updateExchangeStatus = async (id, action) => {
  const response = await api.patch(`/exchanges/${id}/status`, { action });
  return response.data.data.exchange;
};
