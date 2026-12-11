import api from './api';

// GET /users/members - public member discovery
export const fetchMembers = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
  const response = await api.get('/users/members', { params: cleanParams });
  return { members: response.data.data, pagination: response.data.pagination };
};

// GET /users/me/matches - rule-based matches for the logged-in user
export const fetchMyMatches = async (params = {}) => {
  const response = await api.get('/users/me/matches', { params });
  return response.data.data; // { matches, reason }
};
