import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';
import { getCart, logout } from '../api';

const NAV_LINKS = [
  'NEW ARRIVALS', 'NECKLACES', 'EARRINGS', 'BRACELETS',
  'RINGS', 'BEST SELLER', 'COLLECTIONS'
];

export default function Header() {
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const user = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();

  useEffect(() => {
    const fetchCart = () => {
      if (localStorage.getItem('token')) {
        getCart().then(r => setCartCount(r.data.reduce((s, i) => s + i.quantity, 0))).catch(() => {});
      } else {
        setCartCount(0);
      }
    };
    fetchCart();
    window.addEventListener('cart-updated', fetchCart);
    return () => window.removeEventListener('cart-updated', fetchCart);
  }, [token]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    try { await logout(); } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    setDropOpen(false);
    navigate('/');
    window.location.reload();
  };

  const avatar = user?.name?.charAt(0).toUpperCase() || '?';

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-[#b8860b] text-white text-xs text-center py-1.5 tracking-widest font-medium">
        FREE SHIPPING ON ORDERS ABOVE ₹999
      </div>

      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="text-3xl font-bold tracking-widest text-[#b8860b] font-serif">
          Estele
        </Link>

        {/* Right actions */}
        <div className="flex items-center gap-4">
          {/* Currency */}
          <select className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none hidden sm:block">
            <option>🇮🇳 INR</option>
            <option>🇺🇸 USD</option>
          </select>

          {/* Cart */}
          <Link to="/cart" className="relative">
            <ShoppingBagIcon className="w-6 h-6 text-gray-700 hover:text-[#b8860b] transition-colors" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#b8860b] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Profile dropdown / Login button */}
          {token ? (
            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setDropOpen(p => !p)}
                className="flex items-center gap-2 hover:opacity-80 transition"
              >
                <div className="w-8 h-8 rounded-full bg-[#b8860b] text-white text-sm font-bold flex items-center justify-center shadow">
                  {avatar}
                </div>
                <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[100px] truncate">
                  {user?.name?.split(' ')[0] || 'Account'}
                </span>
                <svg className={`w-4 h-4 text-gray-400 transition-transform ${dropOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown */}
              {dropOpen && (
                <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  {/* User info */}
                  <div className="px-4 py-3 bg-gradient-to-r from-[#fdf6e3] to-[#fcebd5] border-b border-gray-100">
                    <p className="font-semibold text-gray-800 text-sm truncate">{user?.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${role === 'admin' ? 'bg-[#b8860b] text-white' : 'bg-gray-200 text-gray-600'}`}>
                      {role?.toUpperCase()}
                    </span>
                  </div>

                  <div className="py-1">
                    <Link to="/profile" onClick={() => setDropOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#fdf6e3] hover:text-[#b8860b] transition-colors">
                      <span>👤</span> My Profile
                    </Link>
                    <Link to="/profile" onClick={() => setDropOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#fdf6e3] hover:text-[#b8860b] transition-colors">
                      <span>📦</span> My Orders
                    </Link>
                    <Link to="/cart" onClick={() => setDropOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#fdf6e3] hover:text-[#b8860b] transition-colors">
                      <span>🛍️</span> My Cart
                    </Link>
                    {role === 'admin' && (
                      <Link to="/admin" onClick={() => setDropOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#b8860b] font-semibold hover:bg-[#fdf6e3] transition-colors">
                        <span>⚙️</span> Admin Panel
                      </Link>
                    )}
                    <div className="border-t border-gray-100 mt-1" />
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                      <span>🚪</span> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 bg-[#b8860b] hover:bg-[#9a7209] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors"
            >
              Sign In
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>
        </div>
      </div>

      {/* Nav links */}
      <nav className="hidden md:block border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-1">
          {NAV_LINKS.map(link => (
            <Link key={link} to="/"
              className="text-xs font-medium text-gray-600 hover:text-[#b8860b] whitespace-nowrap px-4 py-3 transition-colors relative group"
            >
              {link}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#b8860b] group-hover:w-full transition-all duration-200" />
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile nav */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-2 flex flex-col">
          {NAV_LINKS.map(link => (
            <Link key={link} to="/" onClick={() => setMenuOpen(false)}
              className="text-sm text-gray-700 hover:text-[#b8860b] py-2.5 border-b border-gray-50 last:border-0"
            >
              {link}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
