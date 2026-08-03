import api from './axios';

export const adminDashboardApi = {
  getSummary: () => api.get('/admin/dashboard/summary'),
};
