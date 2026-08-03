import api from './axios';

export const reviewApi = {
  listForProduct: (productId) => api.get(`/reviews/product/${productId}`).then((res) => res.data),
  myReviewForProduct: (productId) => api.get(`/reviews/product/${productId}/mine`).then((res) => res.data),
  create: (payload) => api.post('/reviews', payload).then((res) => res.data),
};
