import api from './axios';

export const adminOrderApi = {
  list: (params) => api.get('/admin/orders', { params }),
  getById: (id) => api.get(`/admin/orders/${id}`),
  updateStatus: (id, status, options = {}) => api.put(`/admin/orders/${id}/status`, { status, ...(options.trackingNumber !== undefined ? { trackingNumber: options.trackingNumber } : {}) }),
};
