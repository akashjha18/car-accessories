import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { inventoryApi } from '../../api/adminInventory';

const CHANGE_TYPE_COLORS = {
  restock: 'bg-green-50 text-green-700',
  sale: 'bg-blue-50 text-blue-700',
  adjustment: 'bg-yellow-50 text-yellow-700',
  return: 'bg-purple-50 text-purple-700',
};

export default function AdminInventoryHistory() {
  const { productId } = useParams();

  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-inventory-history', productId],
    queryFn: () => inventoryApi.historyForProduct(productId),
  });

  const data = res?.data;

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="bg-brand-dark text-white px-6 py-4 flex justify-between items-center">
        <span className="font-bold">Admin Panel</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/admin/dashboard" className="hover:text-brand transition-colors">Dashboard</Link>
          <Link to="/admin/products" className="hover:text-brand transition-colors">Products</Link>
          <Link to="/admin/orders" className="hover:text-brand transition-colors">Orders</Link>
          <Link to="/admin/inventory" className="text-brand">Inventory</Link>
          <Link to="/admin/reviews" className="hover:text-brand transition-colors">Reviews</Link>
          <Link to="/admin/users" className="hover:text-brand transition-colors">Users</Link>
        </nav>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/admin/inventory" className="text-brand text-sm hover:underline">← Back to Inventory</Link>

        {isLoading || !data ? (
          <p className="mt-4">Loading...</p>
        ) : (
          <>
            <div className="flex items-center justify-between mt-2 mb-6">
              <div>
                <h1 className="text-2xl font-bold">{data.product.name}</h1>
                <p className="text-sm text-gray-500">SKU: {data.product.sku}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Current Stock</div>
                <div className="text-2xl font-bold">{data.product.stockQuantity}</div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-surface-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Type</th>
                    <th className="text-left px-4 py-3 font-semibold">Change</th>
                    <th className="text-left px-4 py-3 font-semibold">Stock After</th>
                    <th className="text-left px-4 py-3 font-semibold">Note</th>
                    <th className="text-left px-4 py-3 font-semibold">By</th>
                    <th className="text-left px-4 py-3 font-semibold">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.logs.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No stock changes recorded yet.</td></tr>
                  )}
                  {data.logs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-50">
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${CHANGE_TYPE_COLORS[log.changeType] || 'bg-gray-100 text-gray-700'}`}>
                          {log.changeType}
                        </span>
                        {log.variant && <div className="text-xs text-gray-400 mt-1">{log.variant}</div>}
                      </td>
                      <td className={`px-4 py-3 font-medium ${log.quantityChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {log.quantityChange > 0 ? '+' : ''}{log.quantityChange}
                      </td>
                      <td className="px-4 py-3">{log.quantityAfter}</td>
                      <td className="px-4 py-3 text-gray-500">{log.note || '—'}</td>
                      <td className="px-4 py-3 text-gray-500">{log.adminName}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{new Date(log.createdAt).toLocaleString()}</td>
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
