import api from './axios';

export const cartApi = {
  get: () => api.get('/cart'),
  add: (productId, quantity = 1, variantId = null) =>
    api.post('/cart', { productId, quantity, variantId }),
  update: (cartId, quantity) => api.put(`/cart/${cartId}`, { quantity }),
  remove: (cartId) => api.delete(`/cart/${cartId}`),
};
