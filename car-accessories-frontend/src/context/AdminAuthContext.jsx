import { createContext, useContext, useState } from 'react';
import { adminAuthApi } from '../api/adminAuth';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    const stored = localStorage.getItem('admin_info');
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (email, password) => {
    const res = await adminAuthApi.login({ email, password });
    // API responses are wrapped as { success: true, data: { token, admin } }
    const payload = res.data?.data || res.data;
    const token = payload?.token;
    const adminUser = payload?.admin || payload?.user;
    if (token) localStorage.setItem('admin_token', token);
    if (adminUser) localStorage.setItem('admin_info', JSON.stringify(adminUser));
    setAdmin(adminUser || null);
    return adminUser;
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_info');
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, login, logout, isAuthenticated: !!admin }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
