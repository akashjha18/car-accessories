import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WishlistButton from '../components/WishlistButton';
import { productApi } from '../api/products';
import { reviewApi } from '../api/reviews';
import { useCart } from '../context/CartContext';
import { useCustomerAuth } from '../context/CustomerAuthContext';

const UPLOAD_URL = import.meta.env.VITE_UPLOAD_URL || 'http://localhost:5000/uploads';

function Stars({ rating, size = 'w-4 h-4' }) {
  return (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <svg key={i} className={`${size} ${i < Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`} viewBox="0 0 24 24" fill="currentColor">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function ProductDetails() {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated } = useCustomerAuth();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedMsg, setAddedMsg] = useState('');

  const [myReview, setMyReview] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [reviewError, setReviewError] = useState(null);
  const [reviewSuccess, setReviewSuccess] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const { data: productRes, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productApi.getBySlug(slug),
  });

  // Backend returns { data: { product, related } } — pull out the actual product, not the wrapper
  const product = productRes?.data?.product;

  const { data: reviewsRes, refetch: refetchReviews } = useQuery({
    queryKey: ['reviews', product?.id],
    queryFn: () => reviewApi.listForProduct(product.id),
    enabled: !!product?.id,
  });

  const reviews = reviewsRes?.data?.reviews || [];
  const averageRating = reviewsRes?.data?.averageRating || 0;
  const totalReviews = reviewsRes?.data?.totalReviews || 0;

  useEffect(() => {
    if (product?.id && isAuthenticated) {
      reviewApi.myReviewForProduct(product.id).then((res) => setMyReview(res.data));
    } else {
      setMyReview(null);
    }
  }, [product?.id, isAuthenticated]);

  const handleAdd = async () => {
    if (adding) return;
    setAdding(true);
    const result = await addToCart(product.id, quantity);
    setAdding(false);
    if (result.success) {
      setAddedMsg('Added to cart!');
      setTimeout(() => setAddedMsg(''), 2000);
    } else {
      setAddedMsg(result.message || 'Error');
      setTimeout(() => setAddedMsg(''), 3000);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError(null);
    setSubmittingReview(true);
    try {
      const res = await reviewApi.create({ productId: product.id, ...reviewForm });
      setReviewSuccess(res.message);
      setShowReviewForm(false);
      refetchReviews();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse">
          <div className="grid md:grid-cols-2 gap-10">
            <div className="aspect-square bg-surface-200 rounded-2xl" />
            <div className="space-y-4 py-4">
              <div className="h-8 bg-surface-200 rounded-lg w-3/4" />
              <div className="h-6 bg-surface-200 rounded-lg w-1/4" />
              <div className="h-20 bg-surface-200 rounded-lg w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-surface-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="text-5xl mb-4">😕</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h1>
          <Link to="/shop" className="text-brand font-semibold hover:underline">Back to Shop</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const imageSrc = product.image ? `${UPLOAD_URL}/${product.image}` : 'https://via.placeholder.com/600x600?text=No+Image';
  const hasDiscount = product.discountPrice && Number(product.discountPrice) < Number(product.price);

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-brand transition-colors">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-brand transition-colors">Shop</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          {/* Image */}
          <div className="relative">
            <div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-card">
              <img src={imageSrc} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <WishlistButton
              productId={product.id}
              className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-xl w-11 h-11 flex items-center justify-center shadow-md hover:shadow-lg transition-all"
            />
            {hasDiscount && (
              <div className="absolute top-4 left-4 bg-brand text-white text-sm font-bold px-3 py-1.5 rounded-xl shadow-md">
                SALE
              </div>
            )}
          </div>

          {/* Info */}
          <div className="py-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{product.name}</h1>

            {totalReviews > 0 && (
              <div className="mt-2 flex items-center gap-2">
                <Stars rating={averageRating} />
                <span className="text-sm text-gray-500">{averageRating.toFixed(1)} ({totalReviews} review{totalReviews !== 1 ? 's' : ''})</span>
              </div>
            )}

            <div className="mt-4 flex items-baseline gap-3">
              {hasDiscount ? (
                <>
                  <span className="text-3xl font-bold text-gray-900">₹{Number(product.discountPrice).toLocaleString('en-IN')}</span>
                  <span className="text-lg text-gray-400 line-through">₹{Number(product.price).toLocaleString('en-IN')}</span>
                  <span className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-lg">
                    Save ₹{(Number(product.price) - Number(product.discountPrice)).toLocaleString('en-IN')}
                  </span>
                </>
              ) : (
                <span className="text-3xl font-bold text-gray-900">₹{Number(product.price).toLocaleString('en-IN')}</span>
              )}
            </div>

            {product.description && (
              <p className="mt-6 text-gray-600 leading-relaxed">{product.description}</p>
            )}

            {/* Quantity + Add to Cart */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-11 h-11 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors text-lg">−</button>
                <span className="w-12 text-center font-semibold text-gray-900">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-11 h-11 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors text-lg">+</button>
              </div>
              <button
                onClick={handleAdd}
                disabled={adding}
                className="flex-1 sm:flex-none px-8 py-3 bg-brand hover:bg-brand-700 text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-brand/25 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {adding ? 'Adding...' : 'Add to Cart'}
              </button>
            </div>
            {addedMsg && <p className="mt-3 text-sm font-medium text-green-600">{addedMsg}</p>}
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Customer Reviews</h2>
            {totalReviews > 0 && (
              <div className="flex items-center gap-2">
                <Stars rating={averageRating} />
                <span className="text-sm text-gray-500">{averageRating.toFixed(1)} out of 5</span>
              </div>
            )}
          </div>

          {reviewSuccess && (
            <div className="mb-4 text-sm font-medium text-green-600 bg-green-50 rounded-xl px-4 py-3">{reviewSuccess}</div>
          )}

          {isAuthenticated ? (
            myReview ? (
              <div className="bg-white rounded-2xl p-4 shadow-card mb-6 text-sm text-gray-600">
                You reviewed this product — status: <span className="font-semibold text-gray-900">{myReview.status}</span>
              </div>
            ) : !showReviewForm ? (
              <button
                onClick={() => setShowReviewForm(true)}
                className="mb-6 px-5 py-2.5 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Write a Review
              </button>
            ) : (
              <form onSubmit={handleSubmitReview} className="bg-white rounded-2xl p-5 shadow-card mb-6 space-y-3">
                {reviewError && <div className="text-red-600 text-sm">{reviewError}</div>}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm((f) => ({ ...f, rating: e.target.value }))}
                    className="border border-gray-200 rounded-xl px-3 py-2"
                  >
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n !== 1 ? 's' : ''}</option>)}
                  </select>
                </div>

                <input
                  placeholder="Title (optional)"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2"
                />
                <textarea
                  placeholder="Your review (optional)"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2"
                />

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-6 py-2.5 bg-brand hover:bg-brand-700 text-white font-semibold rounded-xl transition-all disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="px-6 py-2.5 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )
          ) : (
            <p className="text-sm text-gray-500 mb-6">
              <Link to="/login" className="text-brand font-medium hover:underline">Log in</Link> to write a review (purchase required).
            </p>
          )}

          {reviews.length === 0 ? (
            <p className="text-gray-500">No reviews yet.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl p-5 shadow-card">
                  <div className="flex items-center gap-2 mb-2">
                    <Stars rating={r.rating} />
                    {r.isVerifiedPurchase && (
                      <span className="text-xs font-medium bg-green-50 text-green-700 px-2 py-0.5 rounded-lg">Verified Purchase</span>
                    )}
                  </div>
                  {r.title && <div className="font-semibold text-gray-900 mt-1">{r.title}</div>}
                  {r.comment && <p className="text-gray-600 text-sm mt-1">{r.comment}</p>}
                  <div className="text-xs text-gray-400 mt-2">{r.customerName} — {new Date(r.createdAt).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
