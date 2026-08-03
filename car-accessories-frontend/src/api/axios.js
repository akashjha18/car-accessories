import axios from 'axios';
import { getGuestSessionId } from '../utils/guestSession';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the correct JWT depending on which API namespace is being called,
// plus the guest session ID (required by the backend for cart/checkout
// from anyone not logged in as a customer).
api.interceptors.request.use((config) => {
  const isAdminRequest = config.url?.startsWith('/admin') || config.url?.startsWith('/products/admin');
  const tokenKey = isAdminRequest ? 'admin_token' : 'customer_token';
  const token = localStorage.getItem(tokenKey);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers['X-Guest-Session'] = getGuestSessionId();
  return config;
});

// If a token expires/is invalid, bounce back to the relevant login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (window.location.pathname.startsWith('/admin')) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_info');
        window.location.href = '/admin/login';
      } else if (window.location.pathname.startsWith('/account')) {
        localStorage.removeItem('customer_token');
        localStorage.removeItem('customer_info');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
