import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCart, updateCart, removeFromCart, addToCart } from '../api';

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  const load = useCallback(() => {
    return getCart()
      .then(r => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    // Add any pending item from guest session
    const pending = sessionStorage.getItem('pendingCartItem');
    if (pending) {
      sessionStorage.removeItem('pendingCartItem');
      addToCart(Number(pending)).catch(() => {}).finally(() => {
        load();
        window.dispatchEvent(new Event('cart-updated'));
      });
    } else {
      load();
    }
  }, [token, load]);

  const update = async (id, qty) => {
    if (qty < 1) return remove(id);
    setUpdating(p => ({ ...p, [id]: true }));
    try {
      await updateCart(id, qty);
      setItems(prev => prev.map(i => i.id === id ? { ...i, quantity: qty } : i));
      window.dispatchEvent(new Event('cart-updated'));
    } catch (err) {
      const msg = err.response?.data?.message;
      if (msg) alert(msg);
    } finally {
      setUpdating(p => ({ ...p, [id]: false }));
    }
  };

  const remove = async (id) => {
    setUpdating(p => ({ ...p, [id]: true }));
    try {
      await removeFromCart(id);
      setItems(prev => prev.filter(i => i.id !== id));
      window.dispatchEvent(new Event('cart-updated'));
    } finally {
      setUpdating(p => ({ ...p, [id]: false }));
    }
  };

  const total = items.reduce((s, i) => s + Number(i.product.discounted_price) * i.quantity, 0);
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);

  if (!token) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#fafaf8]">
      <span className="text-5xl">🛍️</span>
      <p className="text-gray-600 font-medium">Please login to view your cart.</p>
      <Link to="/login" className="bg-[#b8860b] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[#9a7209] transition">
        Sign In
      </Link>
    </div>
  );

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-10 h-10 border-4 border-[#b8860b] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#7a5c00]">Your Cart</h1>
          {items.length > 0 && <p className="text-sm text-gray-400 mt-1">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>}
        </div>
        <Link to="/" className="text-sm text-[#b8860b] hover:underline">← Continue Shopping</Link>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl shadow-sm">
          <span className="text-6xl">🛒</span>
          <p className="text-gray-500 mt-4 mb-6 font-medium">Your cart is empty.</p>
          <Link to="/" className="bg-[#b8860b] text-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-[#9a7209] transition">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map(item => {
              const price = Number(item.product.discounted_price);
              const original = Number(item.product.original_price);
              const isUpdating = updating[item.id];
              return (
                <div key={item.id} className={`flex items-center gap-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 transition-opacity ${isUpdating ? 'opacity-60' : ''}`}>
                  {/* Image */}
                  <div className="w-20 h-20 bg-[#fdf6e3] rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {item.product.image_url
                      ? <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                      : <span className="text-3xl">💎</span>}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{item.product.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[#b8860b] font-bold">₹{price.toLocaleString('en-IN')}</span>
                      {original > price && (
                        <span className="text-gray-400 text-xs line-through">₹{original.toLocaleString('en-IN')}</span>
                      )}
                    </div>
                    {item.product.stock_quantity <= 5 && item.product.stock_quantity > 0 && (
                      <p className="text-xs text-orange-500 mt-0.5">Only {item.product.stock_quantity} left!</p>
                    )}
                  </div>

                  {/* Qty controls */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => update(item.id, item.quantity - 1)}
                      disabled={isUpdating}
                      className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 text-lg font-medium transition"
                    >−</button>
                    <span className="w-8 text-center font-bold text-gray-800">{item.quantity}</span>
                    <button
                      onClick={() => update(item.id, item.quantity + 1)}
                      disabled={isUpdating || item.quantity >= item.product.stock_quantity}
                      className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 text-lg font-medium transition"
                    >+</button>
                  </div>

                  {/* Line total */}
                  <p className="font-bold text-gray-800 w-24 text-right flex-shrink-0">
                    ₹{(price * item.quantity).toLocaleString('en-IN')}
                  </p>

                  {/* Remove */}
                  <button
                    onClick={() => remove(item.id)}
                    disabled={isUpdating}
                    className="text-gray-300 hover:text-red-500 transition ml-1 flex-shrink-0"
                    title="Remove"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="font-bold text-gray-800 text-lg mb-4">Order Summary</h2>

              <div className="space-y-2 mb-4">
                {items.map(i => (
                  <div key={i.id} className="flex justify-between text-sm text-gray-600">
                    <span className="truncate max-w-[140px]">{i.product.name} × {i.quantity}</span>
                    <span>₹{(Number(i.product.discounted_price) * i.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 mb-2">
                <div className="flex justify-between text-sm text-gray-500 mb-1">
                  <span>Subtotal</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm text-green-600 mb-3">
                  <span>Shipping</span>
                  <span>{total >= 999 ? 'FREE' : '₹99'}</span>
                </div>
                <div className="flex justify-between font-bold text-[#b8860b] text-lg">
                  <span>Total</span>
                  <span>₹{(total >= 999 ? total : total + 99).toLocaleString('en-IN')}</span>
                </div>
              </div>

              {total < 999 && (
                <p className="text-xs text-gray-400 mb-4">Add ₹{(999 - total).toLocaleString('en-IN')} more for free shipping!</p>
              )}

              <button
                onClick={() => {
                  if (!localStorage.getItem('token')) {
                    navigate('/login?redirect=/checkout');
                    return;
                  }
                  navigate('/checkout');
                }}
                className="w-full bg-[#b8860b] hover:bg-[#9a7209] text-white font-semibold py-3 rounded-full transition-colors mt-2"
              >
                Proceed to Checkout →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
