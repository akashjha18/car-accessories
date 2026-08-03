import api from './axios';

export const adminReviewApi = {
  list: (params) => api.get('/admin/reviews', { params }),
  remove: (id) => api.delete(`/admin/reviews/${id}`),
};
