import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminOrderApi } from '../../api/adminOrders';
import { useState } from 'react';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-order', id],
    queryFn: () => adminOrderApi.getById(id),
  });

  const order = res?.data?.data || res?.data || null;
  const queryClient = useQueryClient();
  const [status, setStatus] = useState(order?.orderStatus || order?.status || 'pending');
  const [trackingNumber, setTrackingNumber] = useState(order?.trackingNumber || '');
  const [updating, setUpdating] = useState(false);

  const handleUpdate = async () => {
    try {
      setUpdating(true);
      await adminOrderApi.updateStatus(id, status, { trackingNumber });
      queryClient.invalidateQueries(['admin-orders']);
      queryClient.invalidateQueries(['admin-order', id]);
        queryClient.invalidateQueries(['my-orders']);
    } catch (err) {
      console.error('Failed to update order status', err);
      alert(err.response?.data?.message || 'Failed to update order.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="bg-brand-dark text-white px-6 py-4">
        <Link to="/admin/orders" className="font-bold">← Back to Orders</Link>
      </header>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">Order #{id}</h1>
        {(() => {
          const customerId = order?.userId ?? order?.user?.id ?? order?.customerId ?? null;
          const customerName = order?.user?.name || order?.customer?.name || order?.customerName || null;
          const customerEmail = order?.user?.email || order?.customer?.email || order?.customerEmail || null;
          return (
            <div>
              <p className="text-sm text-gray-600 mb-1">Customer ID: {customerId ? <Link to={`/admin/customers/${customerId}`} className="text-brand font-medium">#{customerId}</Link> : 'Guest'}</p>
              {(customerName || customerEmail) && (
                <p className="text-sm text-gray-600 mb-4">{customerName ? customerName : ''}{customerEmail ? ` · ${customerEmail}` : ''}</p>
              )}
            </div>
          );
        })()}
        {isLoading ? <p>Loading...</p> : !order ? <p>Order not found.</p> : (
          <div className="bg-white rounded-2xl p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p><strong>Status:</strong></p>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-2 border rounded p-2">
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="processing">processing</option>
                  <option value="shipped">shipped</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                  <option value="returned">returned</option>
                </select>
              </div>
              <div className="text-right">
                <p><strong>Total:</strong></p>
                <p className="text-lg">₹{Number(order.totalAmount || order.total || 0).toLocaleString('en-IN')}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Shipping Address</h3>
              {order.address ? (
                <div className="text-sm text-gray-700 mb-4">
                  <div>{order.address.fullName} · {order.address.phone}</div>
                  <div>{order.address.addressLine1}{order.address.addressLine2 ? `, ${order.address.addressLine2}` : ''}, {order.address.city}, {order.address.state} - {order.address.pincode}</div>
                </div>
              ) : (
                <div className="text-sm text-gray-500 mb-4">No shipping address recorded (guest order).</div>
              )}
            </div>

            {order.items?.length > 0 && (
              <div>
                <h2 className="font-semibold mb-2">Items</h2>
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-gray-100 text-sm">
                    <span>{item.productName || item.product?.name || 'Product'} × {item.quantity}</span>
                    <span>₹{Number(item.totalPrice || item.price || item.unitPrice || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4">
              <label className="block text-sm mb-1">Tracking number (optional)</label>
              <input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} className="w-full border rounded p-2" />
            </div>

            <div className="mt-4 text-right">
              <button onClick={handleUpdate} disabled={updating} className="px-4 py-2 bg-brand text-white rounded-lg">{updating ? 'Updating…' : 'Update Status'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
