import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { apiPost } from '../api/axios';


const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiPost('/auth/login', { email, password });
      const token = res.data?.token;
      if (token) {
        localStorage.setItem('token', token);
        // If mock mode is used, also set mock flag
        if (res.data?.token === 'mock-token') localStorage.setItem('mock', 'true');
        // notify app of auth change so navbar updates immediately
        window.dispatchEvent(new Event('authChange'));
        navigate('/products');
      } else {
        setError('Invalid response from server');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 bg-white p-6 rounded shadow">
      <h2 className="text-2xl mb-4">Admin Login</h2>
      {error && <div className="bg-red-100 text-red-800 p-2 mb-4">{error}</div>}
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="border p-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="border p-2" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="bg-black text-white p-2 mt-2" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <div className="mt-4">
        <div className="text-sm text-gray-600 mb-2">If backend is down you can use mock mode to try the UI:</div>
              <button onClick={() => { localStorage.setItem('mock','true'); localStorage.setItem('token','mock-token'); window.dispatchEvent(new Event('authChange')); navigate('/orders'); }} className="bg-blue-600 text-white px-3 py-1 rounded">Use Mock Mode (demo)</button>
      </div>
    </div>
  );
};

export default Login;
