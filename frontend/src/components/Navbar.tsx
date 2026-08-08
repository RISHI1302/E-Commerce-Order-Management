import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar: React.FC = () => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('mock');
    // notify app about auth change so navbar disappears immediately
    window.dispatchEvent(new Event('authChange'));
    navigate('/login');
  };

  return (
    <nav className="bg-black text-white p-4">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/products" className="font-semibold">
            Products
          </Link>
          <Link to="/products/create" className="bg-blue-600 px-3 py-1 rounded text-white text-sm">
            Create Product
          </Link>
          <Link to="/orders" className="font-semibold">
            Orders
          </Link>
          <Link to="/orders/create" className="bg-green-600 px-3 py-1 rounded text-white text-sm">
            Create Order
          </Link>
        </div>
        <div>
          <button onClick={logout} className="bg-red-600 px-3 py-1 rounded text-white text-sm">Logout</button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
