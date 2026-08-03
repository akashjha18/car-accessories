import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';

const UPLOAD_URL = import.meta.env.VITE_UPLOAD_URL || 'http://localhost:5000/uploads';

export default function Cart() {
  const { cart, updateQuantity, removeItem, loading } = useCart();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center text-gray-500">Loading cart...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

        {cart.items.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🛒</div>
            <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
            <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 bg-brand text-white font-semibold rounded-xl hover:bg-brand-700 transition-colors">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {cart.items.map((item) => {
              const imgSrc = item.product?.image ? `${UPLOAD_URL}/${item.product.image}` : 'https://via.placeholder.com/100x100?text=No+Image';
              return (
                <div key={item.id} className="bg-white rounded-2xl p-4 shadow-card flex items-center gap-4">
                  <img src={imgSrc} alt={item.product?.name} className="w-20 h-20 rounded-xl object-cover bg-surface-100 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{item.product?.name}</h3>
                    <p className="text-brand font-bold mt-1">₹{Number(item.unitPrice).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden shrink-0">
                    <button onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))} className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-50 text-sm">−</button>
                    <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-50 text-sm">+</button>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors p-2 shrink-0" aria-label="Remove item">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              );
            })}

            <div className="bg-white rounded-2xl p-6 shadow-card mt-6">
              <div className="flex justify-between items-center text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>₹{Number(cart.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <Link to="/checkout" className="mt-4 block w-full text-center px-6 py-3 bg-brand text-white font-semibold rounded-xl hover:bg-brand-700 transition-colors">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
