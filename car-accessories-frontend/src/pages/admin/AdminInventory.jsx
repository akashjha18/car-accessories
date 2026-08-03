import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../../api/adminInventory';
import { useAdminAuth } from '../../context/AdminAuthContext';

const UPLOAD_URL = import.meta.env.VITE_UPLOAD_URL || 'http://localhost:5000/uploads';

const CHANGE_TYPE_COLORS = {
  restock: 'bg-green-50 text-green-700',
  sale: 'bg-blue-50 text-blue-700',
  adjustment: 'bg-yellow-50 text-yellow-700',
  return: 'bg-purple-50 text-purple-700',
};

export default function AdminInventory() {
  const { logout } = useAdminAuth();
  const queryClient = useQueryClient();

  const [threshold, setThreshold] = useState(5);
  const [edits, setEdits] = useState({}); // { productId: newStockString }
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [activityPage, setActivityPage] = useState(1);

  const { data: lowStockRes, isLoading: lowStockLoading } = useQuery({
    queryKey: ['admin-inventory-low-stock', threshold],
    queryFn: () => inventoryApi.lowStock(threshold),
  });

  const { data: allProductsRes, isLoading: productsLoading } = useQuery({
    queryKey: ['admin-inventory-all-products'],
    queryFn: () => inventoryApi.allProducts(),
  });

  const { data: activityRes, isLoading: activityLoading } = useQuery({
    queryKey: ['admin-inventory-activity', activityPage],
    queryFn: () => inventoryApi.activity({ page: activityPage }),
  });

  const lowStockProducts = lowStockRes?.data || [];
  const allProducts = allProductsRes?.data || [];
  const activity = activityRes?.data || [];
  const activityPagination = activityRes?.pagination || { totalPages: 1 };

  const changedCount = useMemo(
    () => Object.entries(edits).filter(([id, val]) => {
      const product = allProducts.find((p) => String(p.id) === id);
      return product && val !== '' && parseInt(val) !== product.stockQuantity;
    }).length,
    [edits, allProducts]
  );

  const handleEditChange = (productId, value) => {
    setEdits((prev) => ({ ...prev, [productId]: value }));
  };

  const handleSaveAll = async () => {
    const updates = Object.entries(edits)
      .map(([productId, val]) => {
        const product = allProducts.find((p) => String(p.id) === productId);
        if (!product || val === '' || parseInt(val) === product.stockQuantity) return null;
        return { productId: parseInt(productId), newStock: parseInt(val) };
      })
      .filter(Boolean);

    if (updates.length === 0) return;

    setSaving(true);
    setMessage(null);
    try {
      const res = await inventoryApi.bulkUpdate(updates);
      setMessage(res.message);
      setEdits({});
      queryClient.invalidateQueries({ queryKey: ['admin-inventory-all-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-inventory-low-stock'] });
      queryClient.invalidateQueries({ queryKey: ['admin-inventory-activity'] });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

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
          <button onClick={logout} className="ml-4 text-gray-400 hover:text-white transition-colors">Logout</button>
        </nav>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Inventory</h1>

        {message && (
          <div className="mb-4 text-sm font-medium text-green-700 bg-green-50 rounded-xl px-4 py-3">{message}</div>
        )}

        {/* Low stock alerts */}
        <div className="bg-white rounded-2xl shadow-card p-5 mb-6">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-gray-900">Low Stock Alerts</h2>
            <label className="text-sm text-gray-500 flex items-center gap-2">
              Threshold:
              <input
                type="number"
                min="0"
                value={threshold}
                onChange={(e) => setThreshold(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-16 border border-gray-200 rounded-lg px-2 py-1"
              />
            </label>
          </div>

          {lowStockLoading ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : lowStockProducts.length === 0 ? (
            <p className="text-sm text-gray-400">Nothing at or below {threshold} units.</p>
          ) : (
            <div className="space-y-2">
              {lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm py-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={p.image ? `${UPLOAD_URL}/${p.image}` : 'https://via.placeholder.com/32'}
                      alt=""
                      className="w-8 h-8 rounded-lg object-cover bg-surface-100 shrink-0"
                    />
                    <span className="truncate">{p.name}</span>
                    <span className="text-xs text-gray-400 shrink-0">{p.category?.name}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <span className={`font-semibold ${p.stockQuantity === 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                      {p.stockQuantity} left
                    </span>
                    <Link to={`/admin/inventory/product/${p.id}`} className="text-brand text-xs hover:underline">History</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bulk stock update */}
        <div className="bg-white rounded-2xl shadow-card p-5 mb-6">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-gray-900">Bulk Stock Update</h2>
            <button
              onClick={handleSaveAll}
              disabled={changedCount === 0 || saving}
              className="bg-brand text-white text-sm px-4 py-2 rounded-xl disabled:opacity-40 transition-opacity"
            >
              {saving ? 'Saving...' : `Save Changes${changedCount > 0 ? ` (${changedCount})` : ''}`}
            </button>
          </div>

          {productsLoading ? (
            <p className="text-sm text-gray-400">Loading products...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-2 pr-4">Product</th>
                    <th className="py-2 pr-4">SKU</th>
                    <th className="py-2 pr-4">Current Stock</th>
                    <th className="py-2 pr-4">New Stock</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {allProducts.map((p) => {
                    const editValue = edits[p.id] ?? '';
                    const isChanged = editValue !== '' && parseInt(editValue) !== p.stockQuantity;
                    return (
                      <tr key={p.id} className={isChanged ? 'bg-yellow-50/50' : ''}>
                        <td className="py-2 pr-4">
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={p.image ? `${UPLOAD_URL}/${p.image}` : 'https://via.placeholder.com/32'}
                              alt=""
                              className="w-8 h-8 rounded-lg object-cover bg-surface-100 shrink-0"
                            />
                            <span className="truncate">{p.name}</span>
                          </div>
                        </td>
                        <td className="py-2 pr-4 text-gray-500">{p.sku}</td>
                        <td className="py-2 pr-4">{p.stockQuantity}</td>
                        <td className="py-2 pr-4">
                          <input
                            type="number"
                            min="0"
                            placeholder={String(p.stockQuantity)}
                            value={editValue}
                            onChange={(e) => handleEditChange(p.id, e.target.value)}
                            className="w-20 border border-gray-200 rounded-lg px-2 py-1"
                          />
                        </td>
                        <td className="py-2">
                          <Link to={`/admin/inventory/product/${p.id}`} className="text-brand text-xs hover:underline">History</Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent activity feed */}
        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          <div className="px-5 py-4">
            <h2 className="font-semibold text-gray-900">Recent Inventory Activity</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-surface-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Product</th>
                <th className="text-left px-4 py-3 font-semibold">Type</th>
                <th className="text-left px-4 py-3 font-semibold">Change</th>
                <th className="text-left px-4 py-3 font-semibold">Resulting Stock</th>
                <th className="text-left px-4 py-3 font-semibold">By</th>
                <th className="text-left px-4 py-3 font-semibold">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {activityLoading && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Loading...</td></tr>
              )}
              {!activityLoading && activity.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No activity yet.</td></tr>
              )}
              {activity.map((log) => (
                <tr key={log.id} className="hover:bg-surface-50">
                  <td className="px-4 py-3">{log.productName}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${CHANGE_TYPE_COLORS[log.changeType] || 'bg-gray-100 text-gray-700'}`}>
                      {log.changeType}
                    </span>
                  </td>
                  <td className={`px-4 py-3 font-medium ${log.quantityChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {log.quantityChange > 0 ? '+' : ''}{log.quantityChange}
                  </td>
                  <td className="px-4 py-3">{log.quantityAfter}</td>
                  <td className="px-4 py-3 text-gray-500">{log.adminName}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {activityPagination.totalPages > 1 && (
            <div className="px-4 py-3 space-x-2">
              {Array.from({ length: activityPagination.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setActivityPage(p)}
                  className={p === activityPage ? 'font-bold underline text-sm' : 'text-sm text-gray-500'}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
