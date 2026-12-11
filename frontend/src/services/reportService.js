import api from './api';

export const submitReport = async (payload) => {
  const response = await api.post('/reports', payload);
  return response.data.data.report;
};
