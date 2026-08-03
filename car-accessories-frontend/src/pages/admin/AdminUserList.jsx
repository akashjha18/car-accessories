import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { adminUserApi } from '../../api/adminUsers';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminUserList() {
  const { logout } = useAdminAuth();
  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => adminUserApi.list(),
  });

  const users = res?.data?.data || res?.data || [];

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

      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Users</h1>

        {isLoading ? <p>Loading...</p> : (
          <div className="bg-white rounded-2xl shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-100"><tr>
                <th className="text-left px-4 py-3 font-semibold">Name</th>
                <th className="text-left px-4 py-3 font-semibold">Email</th>
                <th className="text-left px-4 py-3 font-semibold">Status</th>
                <th className="text-left px-4 py-3 font-semibold">Recent Orders</th>
                <th className="px-4 py-3"></th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-surface-50">
                    <td className="px-4 py-3">{user.name}</td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3 capitalize">{user.status || 'active'}</td>
                    <td className="px-4 py-3">
                      {user.orders?.length ? (
                        <div className="space-y-1 text-xs text-gray-600">
                          {user.orders.map((order) => (
                            <div key={order.id} className="flex items-center gap-2">
                              <span>#{order.orderNumber}</span>
                              <span className="px-2 py-1 rounded-full bg-surface-100 text-[10px] uppercase">{order.orderStatus}</span>
                            </div>
                          ))}
                        </div>
                      ) : <span className="text-gray-400">No orders</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/admin/users/${user.id}`} className="text-brand hover:underline text-xs">View</Link>
                    </td>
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
