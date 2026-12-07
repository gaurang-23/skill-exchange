import api from './api';

export const fetchSkills = async (params = {}) => {
  // Drop empty params so the query string stays clean
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
  const response = await api.get('/skills', { params: cleanParams });
  return {
    skills: response.data.data,
    pagination: response.data.pagination,
  };
};

export const fetchSkillById = async (id) => {
  const response = await api.get(`/skills/${id}`);
  return response.data.data.skill;
};

// Offered skills (authenticated user)
export const fetchMyOfferedSkills = async () => {
  const response = await api.get('/skills/me/offered');
  return response.data.data.skills;
};

export const createOfferedSkill = async (payload) => {
  const response = await api.post('/skills', payload);
  return response.data.data.skill;
};

export const updateOfferedSkill = async (id, payload) => {
  const response = await api.put(`/skills/${id}`, payload);
  return response.data.data.skill;
};

export const updateOfferedSkillStatus = async (id, status) => {
  const response = await api.patch(`/skills/${id}/status`, { status });
  return response.data.data.skill;
};

export const deleteOfferedSkill = async (id) => {
  const response = await api.delete(`/skills/${id}`);
  return response.data;
};

// Wanted skills (authenticated user)
export const fetchMyWantedSkills = async () => {
  const response = await api.get('/skills/me/wanted');
  return response.data.data.wantedSkills;
};

export const createWantedSkill = async (payload) => {
  const response = await api.post('/skills/wanted', payload);
  return response.data.data.wantedSkill;
};

export const updateWantedSkill = async (id, payload) => {
  const response = await api.put(`/skills/wanted/${id}`, payload);
  return response.data.data.wantedSkill;
};

export const deleteWantedSkill = async (id) => {
  const response = await api.delete(`/skills/wanted/${id}`);
  return response.data;
};
