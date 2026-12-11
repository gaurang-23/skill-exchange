import api from './api';

export const fetchConversations = async () => {
  const response = await api.get('/messages/conversations');
  return response.data.data.conversations;
};

export const fetchExchangeMessages = async (exchangeId) => {
  const response = await api.get(`/messages/exchange/${exchangeId}`);
  return response.data.data; // { exchange, messages }
};

export const sendExchangeMessage = async (exchangeId, body) => {
  const response = await api.post(`/messages/exchange/${exchangeId}`, { body });
  return response.data.data.message;
};
