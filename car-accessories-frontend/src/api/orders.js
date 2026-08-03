import api from './axios';

export const orderApi = {
  create: (payload) => api.post('/orders', payload),
  // Backend exposes the authenticated customer's orders at /orders/mine
  list: () => api.get('/orders/mine'),
  getById: (id) => api.get(`/orders/${id}`),
};
