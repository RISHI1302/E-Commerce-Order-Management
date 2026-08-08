import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import ProductDetails from './pages/ProductDetails';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import CreateOrder from './pages/CreateOrder';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

const App: React.FC = () => {
  const [token, setToken] = React.useState<string | null>(() => localStorage.getItem('token'));

  React.useEffect(() => {
    const onAuth = () => setToken(localStorage.getItem('token'));
    // custom event fired in code when login/logout/mock toggles
    window.addEventListener('authChange', onAuth);
    // storage event for cross-tab changes
    window.addEventListener('storage', onAuth);
    return () => {
      window.removeEventListener('authChange', onAuth);
      window.removeEventListener('storage', onAuth);
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        {/* Show Navbar only when token present */}
        {token && <Navbar />}
        <div className="container mx-auto p-4">
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/products"
              element={<ProtectedRoute><Products /></ProtectedRoute>}
            />
            <Route
              path="/products/create"
              element={<ProtectedRoute><ProductForm /></ProtectedRoute>}
            />
            <Route
              path="/products/edit/:id"
              element={<ProtectedRoute><ProductForm /></ProtectedRoute>}
            />
            <Route
              path="/products/:id"
              element={<ProtectedRoute><ProductDetails /></ProtectedRoute>}
            />

            <Route
              path="/orders"
              element={<ProtectedRoute><Orders /></ProtectedRoute>}
            />
            <Route
              path="/orders/create"
              element={<ProtectedRoute><CreateOrder /></ProtectedRoute>}
            />
            <Route
              path="/orders/:id"
              element={<ProtectedRoute><OrderDetails /></ProtectedRoute>}
            />

            <Route
              path="/"
              element={token ? <Navigate to="/products" replace /> : <Navigate to="/login" replace />}
            />

            <Route path="*" element={<div>Not Found</div>} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;

