import api from './axios';

export const adminAuthApi = {
  login: (payload) => api.post('/admin/auth/login', payload),
};
