import { useQuery } from '@tanstack/react-query';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { wishlistApi } from '../api/wishlist';

export default function Wishlist() {
  const { data: wishlistRes, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => wishlistApi.list(),
  });

  const items = wishlistRes?.data?.data || wishlistRes?.data || [];

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Wishlist</h1>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-card animate-pulse">
                <div className="aspect-[4/3] bg-surface-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-surface-200 rounded-lg w-3/4" />
                  <div className="h-5 bg-surface-200 rounded-lg w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">💝</div>
            <p className="text-gray-500 text-lg">Your wishlist is empty.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {items.map((item) => {
              const product = item.product || item;
              return <ProductCard key={product.id} product={product} />;
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
