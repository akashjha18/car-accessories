import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reviewApi } from '../api/reviews';
import { useCustomerAuth } from '../context/CustomerAuthContext';

function Stars({ rating }) {
  return (
    <span className="text-yellow-500">
      {'★'.repeat(Math.round(rating))}
      <span className="text-gray-300">{'★'.repeat(5 - Math.round(rating))}</span>
    </span>
  );
}

export default function ProductReviews({ productId }) {
  const { isAuthenticated } = useCustomerAuth();
  const [data, setData] = useState(null);
  const [myReview, setMyReview] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: '', comment: '' });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    reviewApi.listForProduct(productId).then((res) => setData(res.data));
    if (isAuthenticated) {
      reviewApi.myReviewForProduct(productId).then((res) => setMyReview(res.data));
    }
  };

  useEffect(() => { load(); }, [productId, isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await reviewApi.create({ productId, ...form });
      setSuccess(res.message);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!data) return null;

  const { reviews, summary } = data;

  return (
    <section className="p-8 border-t">
      <h2 className="text-xl font-semibold mb-4">Customer Reviews</h2>

      <div className="flex items-center gap-4 mb-6">
        <div className="text-3xl font-bold">{summary.averageRating || '—'}</div>
        <div>
          <Stars rating={summary.averageRating} />
          <div className="text-sm text-gray-500">{summary.totalReviews} review{summary.totalReviews !== 1 ? 's' : ''}</div>
        </div>
      </div>

      {success && <div className="text-green-600 text-sm mb-4">{success}</div>}

      {isAuthenticated ? (
        myReview ? (
          <div className="border rounded p-3 mb-6 text-sm bg-gray-50">
            You reviewed this product — status: <span className="font-medium">{myReview.status}</span>
          </div>
        ) : !showForm ? (
          <button onClick={() => setShowForm(true)} className="text-brand underline text-sm mb-6">
            Write a Review
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="border rounded p-4 mb-6 space-y-2">
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <label className="block text-sm font-medium">Rating</label>
            <select
              value={form.rating}
              onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
              className="border px-3 py-2 rounded"
            >
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n !== 1 ? 's' : ''}</option>)}
            </select>
            <input
              placeholder="Title (optional)"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full border px-3 py-2 rounded"
            />
            <textarea
              placeholder="Your review (optional)"
              value={form.comment}
              onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
              rows={3}
              className="w-full border px-3 py-2 rounded"
            />
            <div className="flex gap-2">
              <button type="submit" disabled={submitting} className="bg-brand text-white px-4 py-2 rounded disabled:opacity-50">
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="border px-4 py-2 rounded">Cancel</button>
            </div>
          </form>
        )
      ) : (
        <p className="text-sm text-gray-500 mb-6">
          <Link to="/login" className="text-brand underline">Log in</Link> to write a review (purchase required).
        </p>
      )}

      <div className="space-y-4">
        {reviews.length === 0 && <p className="text-gray-500">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="border-b pb-3">
            <div className="flex items-center gap-2">
              <Stars rating={r.rating} />
              {r.isVerifiedPurchase && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Verified Purchase</span>
              )}
            </div>
            {r.title && <div className="font-medium mt-1">{r.title}</div>}
            {r.comment && <p className="text-sm text-gray-700 mt-1">{r.comment}</p>}
            <div className="text-xs text-gray-400 mt-1">{r.customerName} — {new Date(r.createdAt).toLocaleDateString()}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
