import { Navigate } from 'react-router-dom';
import { useCustomerAuth } from '../context/CustomerAuthContext';

export default function CustomerProtectedRoute({ children }) {
  const { isAuthenticated } = useCustomerAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}
