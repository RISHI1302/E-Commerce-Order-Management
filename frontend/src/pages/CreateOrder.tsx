import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { apiGet, apiPost } from '../api/axios';
import type { Product } from '../types';

const CreateOrder: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [total, setTotal] = useState<number>(0);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await apiGet('/products', { params: { page: 1, limit: 100 } });
        setProducts(res.data.items || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load products');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    // recalc total whenever quantities or products change
    let t = 0;
    for (const [k, v] of Object.entries(quantities)) {
      const id = Number(k);
      const qty = Number(v) || 0;
      const p = products.find((x) => x.id === id);
      if (p && qty > 0) t += p.price * qty;
    }
    setTotal(t);
  }, [quantities, products]);

  const setQty = (id: number, value: number) => {
    if (value < 0) value = 0;
    setQuantities((q) => ({ ...q, [id]: value }));
  };

  const hasInsufficient = () => {
    for (const [k, v] of Object.entries(quantities)) {
      const id = Number(k);
      const qty = Number(v) || 0;
      if (qty <= 0) continue;
      const p = products.find((x) => x.id === id);
      if (!p) return true; // missing product
      if (qty > p.stock) return true;
    }
    return false;
  };

  const submit = async () => {
    setError('');
    const items = Object.entries(quantities)
      .map(([k, v]) => ({ productId: Number(k), quantity: Number(v) }))
      .filter((it) => it.quantity > 0);
    if (items.length === 0) return setError('Add quantities for at least one product');

    if (hasInsufficient()) return setError('One or more quantities exceed available stock or product missing');

    try {
      await apiPost('/orders', { items });
      navigate('/orders');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Order creation failed');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl">Create Order</h1>
        <button onClick={() => navigate('/orders')} className="bg-gray-200 px-3 py-1 rounded">Back to Orders</button>
      </div>

      {error && <div className="bg-red-100 text-red-800 p-2 mb-4">{error}</div>}

      {loading ? (
        <div>Loading products...</div>
      ) : (
        <div className="bg-white p-4 rounded shadow">
          <table className="w-full table-auto">
            <thead>
              <tr>
                <th className="border p-2">Product</th>
                <th className="border p-2">Price</th>
                <th className="border p-2">Stock</th>
                <th className="border p-2">Quantity</th>
                <th className="border p-2">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const qty = quantities[p.id] || 0;
                return (
                  <tr key={p.id}>
                    <td className="border p-2">{p.name}</td>
                    <td className="border p-2">{p.price}</td>
                    <td className="border p-2">{p.stock}</td>
                    <td className="border p-2">
                      <input type="number" min={0} max={p.stock} value={qty} onChange={(e) => setQty(p.id, Number(e.target.value))} className="border p-1 w-24" />
                    </td>
                    <td className="border p-2">{(qty * p.price).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <strong>Total: </strong> {total.toFixed(2)}
              {hasInsufficient() && <div className="text-red-600"> One or more quantities exceed stock or product missing</div>}
            </div>
            <div>
              <button onClick={submit} disabled={total <= 0 || hasInsufficient()} className="bg-black text-white px-4 py-2 rounded mr-2 disabled:opacity-50">Place Order</button>
              <button onClick={() => navigate('/orders')} className="bg-gray-200 px-4 py-2 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateOrder;
