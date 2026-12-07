import axios from 'axios';
import { API_BASE_URL, TOKEN_STORAGE_KEY } from '../utils/constants';

// One Axios instance for every backend call.
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach the JWT (added in Phase 2) to every request if the user is logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn any failed request into a simple, readable error message
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond.';
  if (error.request) return 'Could not reach the server. Is the backend running?';
  return error.message || 'Something went wrong.';
};

export default api;
