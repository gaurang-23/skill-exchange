import api from './api';

export const fetchCities = async () => {
  const response = await api.get('/locations/cities');
  return response.data.data.cities;
};
