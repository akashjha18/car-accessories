import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { adminUserApi } from '../../api/adminUsers';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminUserDetail() {
  const { id } = useParams();
  const { logout } = useAdminAuth();
  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-user', id],
    queryFn: () => adminUserApi.getById(id),
    enabled: Boolean(id),
  });

  const user = res?.data?.data || res?.data;

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="bg-brand-dark text-white px-6 py-4 flex justify-between items-center">
        <span className="font-bold">Admin Panel</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/admin/dashboard" className="hover:text-brand transition-colors">Dashboard</Link>
          <Link to="/admin/products" className="hover:text-brand transition-colors">Products</Link>
          <Link to="/admin/orders" className="hover:text-brand transition-colors">Orders</Link>
          <Link to="/admin/inventory" className="hover:text-brand transition-colors">Inventory</Link>
          <Link to="/admin/reviews" className="hover:text-brand transition-colors">Reviews</Link>
          <Link to="/admin/users" className="text-brand">Users</Link>
          <button onClick={logout} className="ml-4 text-gray-400 hover:text-white transition-colors">Logout</button>
        </nav>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{user?.name || 'User detail'}</h1>
            <p className="text-gray-500">{user?.email}</p>
          </div>
          <Link to="/admin/users" className="text-brand hover:underline text-sm">← Back to Users</Link>
        </div>

        {isLoading ? <p>Loading...</p> : (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl shadow-card p-6">
              <h2 className="text-lg font-semibold mb-4">Account details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
                <div><span className="font-medium">Name:</span> {user?.name}</div>
                <div><span className="font-medium">Email:</span> {user?.email}</div>
                <div><span className="font-medium">Phone:</span> {user?.phone || 'N/A'}</div>
                <div><span className="font-medium">Status:</span> {user?.status || 'active'}</div>
                <div><span className="font-medium">Member since:</span> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : 'N/A'}</div>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-card p-6">
              <h2 className="text-lg font-semibold mb-4">Order history</h2>
              {user?.orders?.length ? (
                <div className="space-y-3">
                  {user.orders.map((order) => (
                    <div key={order.id} className="rounded-2xl border border-surface-200 p-4">
                      <div className="flex flex-wrap justify-between gap-3 text-sm text-gray-700">
                        <span><strong>Order #</strong> {order.orderNumber}</span>
                        <span><strong>Status:</strong> {order.orderStatus}</span>
                        <span><strong>Total:</strong> ₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-2">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No orders found for this user.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
