import api from './api';

// GET /health - returns API and MySQL connection status
export const fetchHealth = async () => {
  const response = await api.get('/health');
  return response.data.data;
};
