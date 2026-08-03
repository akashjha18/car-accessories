import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function OrderConfirmation() {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
        <p className="text-gray-500 mb-1">Thank you for your purchase.</p>
        <p className="text-sm text-gray-400 mb-8">Order ID: <span className="font-mono text-gray-600">#{id}</span></p>
        <div className="flex justify-center gap-4">
          <Link to="/account" className="px-6 py-3 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">View Orders</Link>
          <Link to="/shop" className="px-6 py-3 bg-brand text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">Continue Shopping</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
