import api from './axios';

export const inventoryApi = {
  lowStock: (threshold) => api.get('/admin/inventory/low-stock', { params: { threshold } }).then((res) => res.data),
  allProducts: () => api.get('/admin/inventory/all-products').then((res) => res.data),
  activity: (params) => api.get('/admin/inventory/activity', { params }).then((res) => res.data),
  historyForProduct: (productId) => api.get(`/admin/inventory/product/${productId}/history`).then((res) => res.data),
  bulkUpdate: (updates) => api.post('/admin/inventory/bulk-update', { updates }).then((res) => res.data),
};
