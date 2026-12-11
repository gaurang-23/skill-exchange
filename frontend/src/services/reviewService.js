import api from './api';

export const fetchMyReviews = async () => {
  const response = await api.get('/reviews/me');
  return response.data.data; // { received, written, pendingReviewExchanges }
};

export const fetchUserReviews = async (userId) => {
  const response = await api.get(`/reviews/user/${userId}`);
  return response.data.data.reviews;
};

export const submitReview = async (payload) => {
  const response = await api.post('/reviews', payload);
  return response.data.data.review;
};
