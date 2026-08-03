import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { adminOrderApi } from '../../api/adminOrders';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminOrderList() {
  const { logout } = useAdminAuth();
  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => adminOrderApi.list({}),
  });

  const orders = res?.data?.data || res?.data || [];

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="bg-brand-dark text-white px-6 py-4 flex justify-between items-center">
        <span className="font-bold">Admin Panel</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/admin/dashboard" className="hover:text-brand transition-colors">Dashboard</Link>
          <Link to="/admin/products" className="hover:text-brand transition-colors">Products</Link>
          <Link to="/admin/orders" className="text-brand">Orders</Link>
          <Link to="/admin/inventory" className="hover:text-brand transition-colors">Inventory</Link>
          <Link to="/admin/reviews" className="hover:text-brand transition-colors">Reviews</Link>
          <Link to="/admin/users" className="hover:text-brand transition-colors">Users</Link>
          <button onClick={logout} className="ml-4 text-gray-400 hover:text-white transition-colors">Logout</button>
        </nav>
      </header>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Orders</h1>
        {isLoading ? <p>Loading...</p> : (
          <div className="bg-white rounded-2xl shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-100"><tr><th className="text-left px-4 py-3 font-semibold">Order #</th><th className="text-left px-4 py-3 font-semibold">Status</th><th className="text-left px-4 py-3 font-semibold">Total</th><th className="px-4 py-3"></th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-surface-50">
                    <td className="px-4 py-3">#{o.id}</td>
                    <td className="px-4 py-3">{o.orderStatus || o.status || 'Pending'}</td>
                    <td className="px-4 py-3">₹{Number(o.totalAmount || o.total || 0).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-right"><Link to={`/admin/orders/${o.id}`} className="text-brand hover:underline text-xs">View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
