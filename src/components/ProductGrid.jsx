import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts, addToCart } from '../api';

export default function ProductGrid() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    getProducts()
      .then(r => setProducts(r.data.slice(0, 3)))
      .catch(() => setProducts(FALLBACK))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (id) => {
    if (!localStorage.getItem('token')) {
      sessionStorage.setItem('pendingCartItem', id);
      navigate('/login?redirect=/cart');
      return;
    }
    try {
      await addToCart(id);
      setAdded(p => ({ ...p, [id]: true }));
      window.dispatchEvent(new Event('cart-updated'));
      setTimeout(() => setAdded(p => ({ ...p, [id]: false })), 1500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add to cart.';
      alert(msg);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-10 h-10 border-4 border-[#b8860b] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <section id="products" className="max-w-7xl mx-auto px-4 py-16">
      <h2 className="text-3xl font-serif font-bold text-center text-[#7a5c00] mb-2">Featured Products</h2>
      <p className="text-center text-gray-500 mb-10">Handpicked for you</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {products.map(p => {
          const discount = p.original_price
            ? Math.round(((p.original_price - p.discounted_price) / p.original_price) * 100)
            : 0;
          return (
            <div key={p.id} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow overflow-hidden group">
              <div className="relative overflow-hidden bg-[#fdf6e3] h-64 flex items-center justify-center">
                {p.image_url ? (
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-7xl">💎</span>
                )}
                {discount > 0 && (
                  <span className="absolute top-3 left-3 bg-[#b8860b] text-white text-xs font-bold px-2 py-1 rounded-full">
                    -{discount}%
                  </span>
                )}
              </div>

              <div className="p-5">
                <h3 className="font-semibold text-gray-800 text-sm mb-1 truncate">{p.name}</h3>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[#b8860b] font-bold text-lg">₹{p.discounted_price}</span>
                  {p.original_price && (
                    <span className="text-gray-400 text-sm line-through">₹{p.original_price}</span>
                  )}
                </div>
                <button
                  onClick={() => handleAdd(p.id)}
                  disabled={added[p.id]}
                  className={`w-full py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                    added[p.id]
                      ? 'bg-green-500 text-white scale-95'
                      : 'bg-[#b8860b] hover:bg-[#9a7209] text-white'
                  }`}
                >
                  <span className={`inline-flex items-center justify-center gap-1.5 transition-all duration-300`}>
                    {added[p.id] ? (
                      <><span className="text-base leading-none">✓</span> Added to Cart</>
                    ) : 'Add to Cart'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const FALLBACK = [
  { id: 1, name: 'Gold Hasli Necklace', discounted_price: 2499, original_price: 3499, image_url: null },
  { id: 2, name: 'Crystal Bloom Earrings', discounted_price: 899, original_price: 1299, image_url: null },
  { id: 3, name: 'Sitara Bracelet', discounted_price: 1299, original_price: 1799, image_url: null },
];
