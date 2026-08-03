import { useState } from 'react';
import Header from '../components/Header';
import { customerAuthApi } from '../api/customerAuth';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await customerAuthApi.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col">
      <Header />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Forgot Password</h1>
            <p className="mt-2 text-sm text-gray-500">Enter your email to receive a password reset link.</p>
          </div>
          {sent ? (
            <div className="bg-white rounded-2xl p-6 shadow-card text-center">
              <div className="text-4xl mb-4">📧</div>
              <p className="text-gray-700 font-medium">Check your email!</p>
              <p className="text-sm text-gray-500 mt-2">We&apos;ve sent a password reset link to <strong>{email}</strong></p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-card space-y-4">
              {error && <p className="text-red-500 text-sm bg-red-50 px-4 py-2 rounded-lg">{error}</p>}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 bg-brand text-white font-semibold rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50">{loading ? 'Sending...' : 'Send Reset Link'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
