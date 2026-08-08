import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiGet, apiDelete } from '../api/axios';
import type { Product, ProductListResponse } from '../types';

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
        const res = await apiGet('/products', { params: { page, limit, search, category } });
      setProducts(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page]);

  const applyFilters = () => {
    setPage(1);
    fetchProducts();
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setPage(1);
    fetchProducts();
  };

  const deleteProduct = async (id: number) => {
    if (!confirm('Delete product?')) return;
    try {
        await apiDelete(`/products/${id}`);
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl">Products</h1>
        <Link to="/products/create" className="bg-blue-600 text-white px-3 py-1 rounded">New Product</Link>
      </div>

      <div className="bg-white p-4 rounded shadow mb-4">
        <div className="flex gap-2">
          <input className="border p-2 flex-1" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          <input className="border p-2" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
          <button onClick={applyFilters} className="bg-green-600 text-white px-3 py-1 rounded">Apply</button>
          <button onClick={resetFilters} className="bg-gray-200 px-3 py-1 rounded">Reset</button>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        {loading ? (
          <div>Loading products...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : products.length === 0 ? (
          <div>No products found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr>
                  <th className="border p-2">ID</th>
                  <th className="border p-2">Name</th>
                  <th className="border p-2">Price</th>
                  <th className="border p-2">Stock</th>
                  <th className="border p-2">Category</th>
                  <th className="border p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="border p-2">{p.id}</td>
                    <td className="border p-2">{p.name}</td>
                    <td className="border p-2">{p.price}</td>
                    <td className="border p-2">{p.stock}</td>
                    <td className="border p-2">{p.category || '-'}</td>
                    <td className="border p-2 space-x-2">
                      <Link to={`/products/${p.id}`} className="bg-blue-600 text-white px-2 py-1 rounded text-sm">View</Link>
                      <Link to={`/products/edit/${p.id}`} className="bg-yellow-500 text-white px-2 py-1 rounded text-sm">Edit</Link>
                      <button onClick={() => deleteProduct(p.id)} className="bg-red-600 text-white px-2 py-1 rounded text-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between mt-4">
              <div>Page {page} of {totalPages}</div>
              <div className="space-x-2">
                <button onClick={() => setPage((s) => Math.max(1, s - 1))} disabled={page === 1} className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50">Previous</button>
                <button onClick={() => setPage((s) => Math.min(totalPages, s + 1))} disabled={page === totalPages} className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50">Next</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
