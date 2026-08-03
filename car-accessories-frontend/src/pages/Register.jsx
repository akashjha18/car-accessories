import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useCustomerAuth } from '../context/CustomerAuthContext';

export default function Register() {
  const { register } = useCustomerAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col">
      <Header />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
            <p className="mt-2 text-sm text-gray-500">Join us to start shopping for premium car accessories.</p>
          </div>
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-card space-y-4">
            {error && <p className="text-red-500 text-sm bg-red-50 px-4 py-2 rounded-lg">{error}</p>}
            {['name', 'email'].map(f => (
              <div key={f}><label className="text-sm font-medium text-gray-700 capitalize block mb-1">{f}</label>
              <input name={f} type={f === 'email' ? 'email' : 'text'} value={form[f]} onChange={(e) => setForm({...form, [f]: e.target.value})} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" /></div>
            ))}
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Password</label>
            <input name="password" type="password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Confirm Password</label>
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={(e) => setForm({...form, confirmPassword: e.target.value})} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" /></div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-brand text-white font-semibold rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50">{loading ? 'Creating...' : 'Create Account'}</button>
            <p className="text-center text-sm text-gray-500">Already have an account? <Link to="/login" className="text-brand font-semibold hover:underline">Login</Link></p>
          </form>
        </div>
      </div>
    </div>
  );
}
