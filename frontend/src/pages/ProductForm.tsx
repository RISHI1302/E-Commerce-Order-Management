import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { apiGet, apiPost, apiPut } from '../api/axios';
import type { Product } from '../types';

const ProductForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({ name: '', description: '', price: 0, stock: 0, category: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      (async () => {
        setLoading(true);
        try {
            const res = await apiGet(`/products/${id}`);
          const p = res.data;
          setForm({ name: p.name, description: p.description || '', price: p.price, stock: p.stock, category: p.category || '' });
        } catch (err: any) {
          setError(err.response?.data?.message || 'Failed to load product');
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'price' || name === 'stock' ? Number(value) : value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name) return setError('Name is required');
    if (form.price < 0) return setError('Price must be >= 0');
    if (form.stock < 0) return setError('Stock must be >= 0');

    try {
      if (isEdit) {
            await apiPut(`/products/${id}`, form);
      } else {
            await apiPost('/products', form);
      }
      navigate('/products');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl mb-4">{isEdit ? 'Edit Product' : 'Create Product'}</h2>
      {error && <div className="bg-red-100 text-red-800 p-2 mb-4">{error}</div>}
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <input name="name" value={form.name} onChange={handleChange} className="border p-2" placeholder="Name" />
        <textarea name="description" value={form.description} onChange={handleChange} className="border p-2" placeholder="Description" />
        <input name="price" type="number" value={form.price} onChange={handleChange} className="border p-2" placeholder="Price" />
        <input name="stock" type="number" value={form.stock} onChange={handleChange} className="border p-2" placeholder="Stock" />
        <input name="category" value={form.category} onChange={handleChange} className="border p-2" placeholder="Category" />
        <div className="flex gap-2">
          <button type="submit" className="bg-black text-white px-4 py-2 rounded">Save</button>
          <button type="button" onClick={() => navigate('/products')} className="bg-gray-200 px-4 py-2 rounded">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;