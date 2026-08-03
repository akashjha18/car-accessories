import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { productApi } from '../../api/products';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminProductList() {
  const { logout } = useAdminAuth();
  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => productApi.adminList({}),
  });

  const products = res?.data || [];

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="bg-brand-dark text-white px-6 py-4 flex justify-between items-center">
        <span className="font-bold">Admin Panel</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/admin/dashboard" className="hover:text-brand transition-colors">Dashboard</Link>
          <Link to="/admin/products" className="text-brand">Products</Link>
          <Link to="/admin/orders" className="hover:text-brand transition-colors">Orders</Link>
          <Link to="/admin/inventory" className="hover:text-brand transition-colors">Inventory</Link>
          <Link to="/admin/reviews" className="hover:text-brand transition-colors">Reviews</Link>
          <Link to="/admin/users" className="hover:text-brand transition-colors">Users</Link>
          <button onClick={logout} className="ml-4 text-gray-400 hover:text-white transition-colors">Logout</button>
        </nav>
      </header>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Products</h1>
          <Link to="/admin/products/create" className="px-4 py-2 bg-brand text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">Add Product</Link>
        </div>
        {isLoading ? <p>Loading...</p> : (
          <div className="bg-white rounded-2xl shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-100"><tr><th className="text-left px-4 py-3 font-semibold">Name</th><th className="text-left px-4 py-3 font-semibold">Price</th><th className="text-left px-4 py-3 font-semibold">Stock</th><th className="px-4 py-3"></th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-50"><td className="px-4 py-3">{p.name}</td><td className="px-4 py-3">₹{Number(p.price).toLocaleString('en-IN')}</td><td className="px-4 py-3">{p.stockQuantity ?? 0}</td><td className="px-4 py-3 text-right"><Link to={`/admin/products/edit/${p.id}`} className="text-brand hover:underline text-xs">Edit</Link></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
