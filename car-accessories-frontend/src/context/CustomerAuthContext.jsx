import { createContext, useContext, useState } from 'react';
import { customerAuthApi } from '../api/customerAuth';

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children, onAuthChange }) {
  const [customer, setCustomer] = useState(() => {
    const stored = localStorage.getItem('customer_info');
    return stored ? JSON.parse(stored) : null;
  });

  const persistSession = (data) => {
    localStorage.setItem('customer_token', data.token);
    localStorage.setItem('customer_info', JSON.stringify(data.user));
    setCustomer(data.user);
  };

  const register = async (payload) => {
    const res = await customerAuthApi.register(payload);
    // API responses are wrapped as { success: true, data: { token, user } }
    const payloadData = res.data?.data || res.data;
    persistSession(payloadData);
    onAuthChange?.();
    return payloadData.user;
  };

  const login = async (email, password) => {
    const res = await customerAuthApi.login({ email, password });
    const payloadData = res.data?.data || res.data;
    persistSession(payloadData);
    onAuthChange?.();
    return payloadData.user;
  };

  const logout = () => {
    localStorage.removeItem('customer_token');
    localStorage.removeItem('customer_info');
    setCustomer(null);
    onAuthChange?.();
  };

  return (
    <CustomerAuthContext.Provider value={{ customer, register, login, logout, isAuthenticated: !!customer }}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error('useCustomerAuth must be used within CustomerAuthProvider');
  return ctx;
}
