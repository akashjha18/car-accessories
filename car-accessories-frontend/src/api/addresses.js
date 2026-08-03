import api from './axios';

// Backend mounts customer addresses under /api/customer/addresses
export const addressApi = {
  list: () => api.get('/customer/addresses'),
  create: (payload) => api.post('/customer/addresses', payload),
  update: (id, payload) => api.put(`/customer/addresses/${id}`, payload),
  remove: (id) => api.delete(`/customer/addresses/${id}`),
};
