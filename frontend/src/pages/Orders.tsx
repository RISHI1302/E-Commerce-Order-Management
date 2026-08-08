import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiGet } from '../api/axios';
import type { Order } from '../types';

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiGet('/orders');
      setOrders(res.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl">Orders</h1>
        <Link to="/orders/create" className="bg-green-600 text-white px-3 py-1 rounded">Create Order</Link>
      </div>

      <div className="bg-white p-4 rounded shadow">
        {loading ? (
          <div>Loading orders...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : orders.length === 0 ? (
          <div>No orders found</div>
        ) : (
          <table className="w-full table-auto">
            <thead>
              <tr>
                <th className="border p-2">Order ID</th>
                <th className="border p-2">Total</th>
                <th className="border p-2">Status</th>
                <th className="border p-2">Created</th>
                <th className="border p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="border p-2">{o.id}</td>
                  <td className="border p-2">{o.total}</td>
                  <td className="border p-2">{o.status}</td>
                  <td className="border p-2">{o.createdAt}</td>
                  <td className="border p-2"><Link to={`/orders/${o.id}`} className="bg-blue-600 text-white px-2 py-1 rounded text-sm">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Orders;