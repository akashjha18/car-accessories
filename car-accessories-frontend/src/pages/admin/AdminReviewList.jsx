import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { adminReviewApi } from '../../api/adminReviews';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminReviewList() {
  const { logout } = useAdminAuth();
  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => adminReviewApi.list({}),
  });

  const reviews = res?.data?.data || res?.data || [];

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="bg-brand-dark text-white px-6 py-4 flex justify-between items-center">
        <span className="font-bold">Admin Panel</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/admin/dashboard" className="hover:text-brand transition-colors">Dashboard</Link>
          <Link to="/admin/products" className="hover:text-brand transition-colors">Products</Link>
          <Link to="/admin/orders" className="hover:text-brand transition-colors">Orders</Link>
          <Link to="/admin/inventory" className="hover:text-brand transition-colors">Inventory</Link>
          <Link to="/admin/reviews" className="text-brand">Reviews</Link>
          <Link to="/admin/users" className="hover:text-brand transition-colors">Users</Link>
          <button onClick={logout} className="ml-4 text-gray-400 hover:text-white transition-colors">Logout</button>
        </nav>
      </header>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Reviews</h1>
        {isLoading ? <p>Loading...</p> : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl p-5 shadow-card">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className={`w-4 h-4 ${i < r.rating ? 'text-yellow-400' : 'text-gray-200'}`} viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{r.customerName || 'Customer'}</span>
                  <span className="text-xs text-gray-400 ml-auto">{r.product?.name || ''}</span>
                </div>
                {r.comment && <p className="text-gray-600 text-sm">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
