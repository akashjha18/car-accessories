import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { orderApi } from '../api/orders';
import { addressApi } from '../api/addresses';

export default function Account() {
  const { customer, logout } = useCustomerAuth();
  const navigate = useNavigate();

  const { data: ordersRes, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: orderApi.list,
  });

  const { data: addressesRes } = useQuery({
    queryKey: ['my-addresses'],
    queryFn: addressApi.list,
    enabled: true,
  });

  const orders = ordersRes?.data?.data || ordersRes?.data || [];
  const addresses = addressesRes?.data?.data || addressesRes?.data || [];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
            <p className="text-gray-500 mt-1">Welcome back, {customer?.name || 'Customer'}!</p>
          </div>
          <button onClick={handleLogout} className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Logout</button>
        </div>

        <h2 className="text-xl font-bold text-gray-900 mb-4">Saved Addresses</h2>
        {addresses.length === 0 ? (
          <div className="text-gray-500 mb-6">No saved addresses found.</div>
        ) : (
          <div className="space-y-3 mb-6">
            {addresses.map((addr) => (
              <div key={addr.id} className="bg-white rounded-2xl p-5 shadow-card">
                <p className="font-semibold text-gray-900">{addr.fullName} · {addr.phone}</p>
                <p className="text-sm text-gray-500">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city}, {addr.state} - {addr.pincode}</p>
              </div>
            ))}
          </div>
        )}

        <h2 className="text-xl font-bold text-gray-900 mb-4">Order History</h2>
        {isLoading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-surface-200 rounded-2xl animate-pulse" />)}</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-card">
            <div className="text-4xl mb-4">📋</div>
            <p className="text-gray-500">No orders yet.</p>
            <Link to="/shop" className="mt-4 inline-block text-brand font-semibold hover:underline">Start Shopping →</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link key={order.id} to={`/orders/${order.id}`} className="block">
                <div className="bg-white rounded-2xl p-5 shadow-card flex items-center justify-between hover:shadow-lg transition-shadow">
                  <div>
                    <p className="font-semibold text-gray-900">Order #{order.id}</p>
                    <p className="text-sm text-gray-500">{order.orderStatus || order.status || 'Processing'} · ₹{Number(order.totalAmount || order.total || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <span className="text-xs text-gray-400">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
