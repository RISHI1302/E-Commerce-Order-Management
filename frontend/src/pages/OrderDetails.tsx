import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { apiGet, apiPost } from '../api/axios';
import type { Order } from '../types';

const OrderDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiGet(`/orders/${id}`);
      setOrder(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrder(); }, [id]);

  const cancelOrder = async () => {
    if (!order) return;
    if (!confirm('Cancel this order?')) return;
    try {
      // Backend uses POST /api/orders/:id/cancel
      await apiPost(`/orders/${order.id}/cancel`);
      fetchOrder();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Cancel failed');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!order) return <div>No order found</div>;

  return (
    <div className="bg-white p-6 rounded shadow max-w-3xl mx-auto">
      <h2 className="text-2xl mb-2">Order #{order.id}</h2>
      <div className="mb-2">User: {order.user?.email}</div>
      <div className="mb-2">Total: {order.total}</div>
      <div className="mb-2">Status: {order.status}</div>
      <div className="mb-4">Created: {order.createdAt}</div>

      <h3 className="text-lg mb-2">Items</h3>
      <table className="w-full table-auto mb-4">
        <thead>
          <tr>
            <th className="border p-2">Product</th>
            <th className="border p-2">Quantity</th>
            <th className="border p-2">Price</th>
            <th className="border p-2">Line Total</th>
          </tr>
        </thead>
        <tbody>
          {order.items?.map((it) => (
            <tr key={it.id}>
              <td className="border p-2">{it.product?.name}</td>
              <td className="border p-2">{it.quantity}</td>
              <td className="border p-2">{it.priceAtPurchase}</td>
              <td className="border p-2">{it.quantity * it.priceAtPurchase}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex gap-2">
        <button onClick={() => navigate('/orders')} className="bg-gray-200 px-3 py-1 rounded">Back to Orders</button>
        {order.status !== 'CANCELLED' && <button onClick={cancelOrder} className="bg-red-600 text-white px-3 py-1 rounded">Cancel Order</button>}
      </div>
    </div>
  );
};

export default OrderDetails;