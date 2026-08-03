import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminDashboardApi } from '../../api/adminDashboard';
import { useAdminAuth } from '../../context/AdminAuthContext';

const UPLOAD_URL = import.meta.env.VITE_UPLOAD_URL || 'http://localhost:5000/uploads';

const STATUS_COLORS = {
  pending: 'bg-gray-100 text-gray-700',
  confirmed: 'bg-blue-50 text-blue-700',
  processing: 'bg-yellow-50 text-yellow-700',
  shipped: 'bg-purple-50 text-purple-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
  returned: 'bg-orange-50 text-orange-700',
};

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="bg-white rounded-2xl shadow-card p-5">
      <div className="text-sm text-gray-500">{label}</div>
      <div className={`text-2xl font-bold mt-1 ${accent || 'text-gray-900'}`}>{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  );
}

export default function AdminDashboard() {
  const { logout } = useAdminAuth();

  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-dashboard-summary'],
    queryFn: () => adminDashboardApi.getSummary(),
    refetchInterval: 60000, // keep the dashboard reasonably fresh without manual reloads
  });

  const data = res?.data?.data || res?.data || null;

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="bg-brand-dark text-white px-6 py-4 flex justify-between items-center">
        <span className="font-bold">Admin Panel</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/admin/dashboard" className="text-brand">Dashboard</Link>
          <Link to="/admin/products" className="hover:text-brand transition-colors">Products</Link>
          <Link to="/admin/orders" className="hover:text-brand transition-colors">Orders</Link>
          <Link to="/admin/inventory" className="hover:text-brand transition-colors">Inventory</Link>
          <Link to="/admin/reviews" className="hover:text-brand transition-colors">Reviews</Link>
          <Link to="/admin/users" className="hover:text-brand transition-colors">Users</Link>
          <button onClick={logout} className="ml-4 text-gray-400 hover:text-white transition-colors">Logout</button>
        </nav>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

        {isLoading || !data ? (
          <p>Loading...</p>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard label="Orders Today" value={data.ordersToday} sub={`${data.totalOrders} total`} />
              <StatCard
                label="Revenue Today"
                value={`₹${Number(data.revenueToday).toLocaleString('en-IN')}`}
                sub={`₹${Number(data.revenueThisMonth).toLocaleString('en-IN')} this month`}
                accent="text-green-600"
              />
              <StatCard
                label="Pending Orders"
                value={data.pendingOrders}
                accent={data.pendingOrders > 0 ? 'text-yellow-600' : 'text-gray-900'}
              />
              <StatCard label="Total Customers" value={data.totalCustomers} />
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Low stock alerts */}
              <div className="bg-white rounded-2xl shadow-card p-5">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-semibold text-gray-900">Low Stock Alerts</h2>
                  <Link to="/admin/products" className="text-xs text-brand hover:underline">Manage Products</Link>
                </div>
                {data.lowStockProducts.length === 0 ? (
                  <p className="text-sm text-gray-400">Nothing low on stock right now.</p>
                ) : (
                  <div className="space-y-2">
                    {data.lowStockProducts.map((p) => (
                      <div key={p.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={p.image ? `${UPLOAD_URL}/${p.image}` : 'https://via.placeholder.com/32'}
                            alt=""
                            className="w-8 h-8 rounded-lg object-cover bg-surface-100 shrink-0"
                          />
                          <span className="truncate">{p.name}</span>
                        </div>
                        <span className={`font-semibold shrink-0 ml-2 ${p.stockQuantity === 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                          {p.stockQuantity} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Top-selling products */}
              <div className="bg-white rounded-2xl shadow-card p-5">
                <h2 className="font-semibold text-gray-900 mb-3">Top Selling Products</h2>
                {data.topProducts.length === 0 ? (
                  <p className="text-sm text-gray-400">No sales yet.</p>
                ) : (
                  <div className="space-y-2">
                    {data.topProducts.map((p, i) => (
                      <div key={p.productId} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-gray-400 w-4 shrink-0">{i + 1}.</span>
                          <img
                            src={p.image ? `${UPLOAD_URL}/${p.image}` : 'https://via.placeholder.com/32'}
                            alt=""
                            className="w-8 h-8 rounded-lg object-cover bg-surface-100 shrink-0"
                          />
                          <span className="truncate">{p.name}</span>
                        </div>
                        <span className="text-gray-500 shrink-0 ml-2">{p.unitsSold} sold</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent orders */}
            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="flex justify-between items-center px-5 py-4">
                <h2 className="font-semibold text-gray-900">Recent Orders</h2>
                <Link to="/admin/orders" className="text-xs text-brand hover:underline">View All</Link>
          <Link to="/admin/inventory" className="hover:text-brand transition-colors">Inventory</Link>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-surface-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Order #</th>
                    <th className="text-left px-4 py-3 font-semibold">Customer</th>
                    <th className="text-left px-4 py-3 font-semibold">Status</th>
                    <th className="text-left px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.recentOrders.length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No orders yet.</td></tr>
                  )}
                  {data.recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-surface-50">
                      <td className="px-4 py-3 font-mono text-xs">{o.orderNumber}</td>
                      <td className="px-4 py-3">{o.customerName}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${STATUS_COLORS[o.orderStatus] || 'bg-gray-100 text-gray-700'}`}>
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">₹{Number(o.totalAmount).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 text-right">
                        <Link to={`/admin/orders/${o.id}`} className="text-brand hover:underline text-xs">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
