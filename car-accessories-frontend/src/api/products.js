import api from './axios';

export const productApi = {
  list: (params) => api.get('/products', { params }).then((res) => res.data),
  getBySlug: (slug) => api.get(`/products/slug/${slug}`).then((res) => res.data),
  getFeatured: (limit = 8) => api.get('/products/featured', { params: { limit } }).then((res) => res.data),
  adminList: (params) => api.get('/products/admin', { params }).then((res) => res.data),
  adminGetById: (id) => api.get(`/products/admin/${id}`).then((res) => res.data),
  adminCreate: (formData) => api.post('/products/admin', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((res) => res.data),
  adminUpdate: (id, formData) => api.put(`/products/admin/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((res) => res.data),
  adminDelete: (id) => api.delete(`/products/admin/${id}`).then((res) => res.data),
};
