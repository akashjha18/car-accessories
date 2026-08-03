import api from './axios';

export const adminUserApi = {
  list: () => api.get('/admin/users'),
  getById: (id) => api.get(`/admin/users/${id}`),
  toggleBlock: (id) => api.put(`/admin/users/${id}/block`),
};
