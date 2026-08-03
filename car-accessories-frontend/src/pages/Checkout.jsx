import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import { orderApi } from '../api/orders';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { addressApi } from '../api/addresses';
import { useQuery } from '@tanstack/react-query';

export default function Checkout() {
  const { cart, refreshCart } = useCart();
  const navigate = useNavigate();
  const { customer } = useCustomerAuth();
  const [form, setForm] = useState({ name: customer?.name || '', email: customer?.email || '', phone: customer?.phone || '', address: '', city: '', state: '', pincode: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [saveAddress, setSaveAddress] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const { data: addressesRes } = useQuery({
    queryKey: ['my-addresses'],
    queryFn: () => addressApi.list(),
    enabled: !!customer,
  });
  const addresses = addressesRes?.data?.data || addressesRes?.data || [];

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      // Build payload according to whether user selected an existing address
      const payload = { paymentMethod: 'cod' };

      if (selectedAddressId) {
        payload.addressId = selectedAddressId;
      } else {
        payload.shippingAddress = {
          fullName: form.name,
          phone: form.phone,
          addressLine1: form.address,
          addressLine2: '',
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        };
        if (customer) payload.saveAddress = !!saveAddress;
      }

      const res = await orderApi.create(payload);
      await refreshCart();
      const orderId = res.data?.data?.id || res.data?.id || res.id;
      navigate(`/order-confirmation/${orderId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {cart.items.length === 0 ? (
          <p className="text-gray-500">Your cart is empty.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-card space-y-4">
              <h2 className="font-bold text-lg text-gray-900">Shipping Address</h2>
              {customer && addresses.length > 0 && (
                <div className="mb-4">
                  <div className="text-sm font-medium text-gray-700 mb-2">Choose an address</div>
                  <div className="space-y-2">
                    {addresses.map((addr) => (
                      <label key={addr.id} className="flex items-start gap-3 p-3 border rounded-lg">
                        <input type="radio" name="selectedAddress" checked={selectedAddressId === addr.id} onChange={() => setSelectedAddressId(addr.id)} />
                        <div>
                          <div className="font-semibold">{addr.fullName} · {addr.phone}</div>
                          <div className="text-sm text-gray-500">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city}, {addr.state} - {addr.pincode}</div>
                        </div>
                      </label>
                    ))}
                    <label className="flex items-center gap-2 text-sm">
                      <input type="radio" name="selectedAddress" checked={selectedAddressId === null} onChange={() => setSelectedAddressId(null)} />
                      <span>Add a new address</span>
                    </label>
                  </div>
                </div>
              )}

              {(!customer || selectedAddressId === null) && (
                ['name', 'email', 'phone', 'address', 'city', 'state', 'pincode'].map((field) => (
                  <div key={field}>
                    <label className="text-sm font-medium text-gray-700 capitalize block mb-1">{field}</label>
                    <input
                      name={field}
                      value={form[field]}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                    />
                  </div>
                ))
              )}

              {customer && selectedAddressId === null && (
                <label className="flex items-center gap-2 mt-2 text-sm">
                  <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
                  <span>Save this address to my account</span>
                </label>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-card">
              <div className="flex justify-between text-lg font-bold text-gray-900 mb-4">
                <span>Order Total</span>
                <span>₹{Number(cart.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-brand text-white font-semibold rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50"
              >
                {submitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
}
