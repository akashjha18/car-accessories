import api from './axios';

// Backend mounts customer auth routes under `/api/customer/auth`
export const customerAuthApi = {
  register: (payload) => api.post('/customer/auth/register', payload),
  login: (payload) => api.post('/customer/auth/login', payload),
  forgotPassword: (email) => api.post('/customer/auth/forgot-password', { email }),
  resetPassword: (payload) => api.post('/customer/auth/reset-password', payload),
};
