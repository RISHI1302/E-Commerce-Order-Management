import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api, { apiGet } from '../api/axios';
import type { Product } from '../types';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await apiGet(`/products/${id}`);
        setProduct(res.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <div>Loading...</div>;

  if (error) return <div className="text-red-600">{error}</div>;

  if (!product) return <div>No product found</div>;

  return (
    <div className="bg-white p-6 rounded shadow max-w-lg mx-auto">
      <h2 className="text-2xl mb-2">{product.name}</h2>
      <p className="mb-2">{product.description}</p>
      <div className="mb-2">Price: <strong>{product.price}</strong></div>
      <div className="mb-2">Stock: <strong>{product.stock}</strong></div>
      <div className="mb-2">Category: <strong>{product.category || '-'}</strong></div>
      <div className="mb-2">Created: {product.createdAt}</div>
      <div className="mb-4">Updated: {product.updatedAt}</div>

      <div className="flex gap-2">
        <button onClick={() => navigate('/products')} className="bg-gray-200 px-3 py-1 rounded">Back to Products</button>
        <Link to={`/products/edit/${product.id}`} className="bg-yellow-500 px-3 py-1 rounded text-white">Edit Product</Link>
      </div>
    </div>
  );
};

export default ProductDetails;