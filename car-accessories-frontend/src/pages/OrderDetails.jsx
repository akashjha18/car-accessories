import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { orderApi } from '../api/orders';

export default function OrderDetails() {
  const { id } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.getById(id),
  });

  const order = data?.data?.data || data?.data || null;

  if (isLoading) return <div className="min-h-screen"><Header /><div className="max-w-3xl mx-auto p-8">Loading...</div><Footer /></div>;
  if (error || !order) return <div className="min-h-screen"><Header /><div className="max-w-3xl mx-auto p-8">Order not found or you don't have access.</div><Footer /></div>;

  return (
    <div className="min-h-screen bg-surface-50">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold mb-4">Order #{order.id}</h1>
        <div className="bg-white rounded-2xl p-6 shadow-card mb-6">
          <div className="flex justify-between mb-4">
            <div>
              <p className="font-semibold">Status: {order.orderStatus || order.status || 'Processing'}</p>
              <p className="text-sm text-gray-500">Placed: {order.createdAt ? new Date(order.createdAt).toLocaleString() : ''}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">Total</p>
              <p className="text-lg">₹{Number(order.totalAmount || order.total || 0).toLocaleString('en-IN')}</p>
            </div>
          </div>

          <h3 className="font-semibold mb-2">Shipping Address</h3>
          {order.address ? (
            <div className="text-sm text-gray-700 mb-4">
              <div>{order.address.fullName} · {order.address.phone}</div>
              <div>{order.address.addressLine1}{order.address.addressLine2 ? `, ${order.address.addressLine2}` : ''}, {order.address.city}, {order.address.state} - {order.address.pincode}</div>
            </div>
          ) : (
            <div className="text-sm text-gray-500 mb-4">No shipping address recorded (guest order).</div>
          )}

          <h3 className="font-semibold mb-2">Items</h3>
          <div className="space-y-3">
            {order.items?.map((it) => (
              <div key={it.id} className="flex items-center gap-4 border rounded-lg p-3">
                <div className="flex-1">
                  <div className="font-semibold">{it.productName}</div>
                  <div className="text-sm text-gray-500">Qty: {it.quantity} · ₹{Number(it.unitPrice).toLocaleString('en-IN')}</div>
                </div>
                <div className="font-medium">₹{Number(it.totalPrice).toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-right">
            <Link to="/account" className="px-4 py-2 border rounded-lg">Back to Orders</Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
