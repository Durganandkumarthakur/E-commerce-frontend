import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart } from '../api';
import api from '../api';

const SHIPPING_FEE = 99;

export default function Checkout() {
  const [cart, setCart] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    address: '', city: '', state: '', pincode: '',
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('form'); // 'form' | 'paying' | 'success'
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/login'); return; }
    // Pre-fill from stored user
    try {
      const u = JSON.parse(localStorage.getItem('user'));
      if (u) setForm(p => ({ ...p, name: u.name || '', email: u.email || '' }));
    } catch {}
    getCart()
      .then(r => setCart(r.data))
      .catch(() => {})
      .finally(() => setCartLoading(false));
  }, [navigate]);

  const subtotal = cart.reduce((s, i) => s + Number(i.product.discounted_price) * i.quantity, 0);
  const shipping = subtotal >= 999 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  const loadRazorpay = () => new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

  const handleSubmit = async e => {
    e.preventDefault();
    if (cart.length === 0) return;
    setLoading(true);
    setStep('paying');

    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error('Razorpay failed to load. Check your internet connection.');

      // Build shipping address string
      const shipping_address = `${form.name}, ${form.phone}, ${form.address}, ${form.city}, ${form.state} - ${form.pincode}`;

      // Step 1: Create order on backend (creates Razorpay order + DB order)
      const { data } = await api.post('/orders', { shipping_address });

      // Step 2: Open Razorpay checkout
      await new Promise((resolve, reject) => {
        const options = {
          key: data.razorpay_key || process.env.REACT_APP_RAZORPAY_KEY,
          amount: data.amount,
          currency: data.currency || 'INR',
          name: 'Estele Jewellery',
          description: `Order #${data.order.order_number}`,
          order_id: data.razorpay_order_id,
          prefill: { name: form.name, email: form.email, contact: form.phone },
          theme: { color: '#b8860b' },
          handler: async (response) => {
            try {
              // Step 3: Verify payment on backend
              await api.post('/verify-payment', {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_signature:  response.razorpay_signature,
                order_id:            data.order.id,
              });
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          modal: {
            ondismiss: () => reject(new Error('Payment cancelled.')),
          },
        };
        new window.Razorpay(options).open();
      });

      setStep('success');
      setTimeout(() => navigate('/profile'), 2500);

    } catch (err) {
      setStep('form');
      const msg = err.response?.data?.message || err.message || 'Something went wrong.';
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  if (step === 'success') return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#fafaf8]">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl">✓</div>
      <h2 className="text-2xl font-bold text-gray-800">Order Placed!</h2>
      <p className="text-gray-500">Thank you for your purchase. Redirecting to your orders...</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 min-h-screen">
      <h1 className="text-3xl font-serif font-bold text-[#7a5c00] mb-8">Checkout</h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Form */}
        <form onSubmit={handleSubmit} className="md:col-span-2 space-y-6">
          {/* Contact */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ['name',  'Full Name',     'text'],
                ['email', 'Email Address', 'email'],
                ['phone', 'Phone Number',  'tel'],
              ].map(([k, l, t]) => (
                <div key={k} className={k === 'email' ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{l}</label>
                  <input
                    type={t} required value={form[k]} onChange={set(k)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b8860b] focus:ring-2 focus:ring-[#b8860b]/10 transition"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Shipping */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 mb-4">Shipping Address</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Street Address</label>
                <textarea
                  required rows={2} value={form.address} onChange={set('address')}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b8860b] focus:ring-2 focus:ring-[#b8860b]/10 transition resize-none"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']].map(([k, l]) => (
                  <div key={k}>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{l}</label>
                    <input
                      type="text" required value={form[k]} onChange={set(k)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b8860b] focus:ring-2 focus:ring-[#b8860b]/10 transition"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || cart.length === 0 || cartLoading}
            className="w-full bg-[#b8860b] hover:bg-[#9a7209] disabled:opacity-50 text-white font-bold py-4 rounded-full transition-colors text-base flex items-center justify-center gap-2"
          >
            {loading ? (
              <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</>
            ) : (
              `Pay ₹${total.toLocaleString('en-IN')} with Razorpay 🔒`
            )}
          </button>
        </form>

        {/* Order Summary */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
            <h2 className="font-bold text-gray-800 mb-4">Order Summary</h2>
            {cartLoading ? (
              <div className="flex justify-center py-6"><div className="w-6 h-6 border-2 border-[#b8860b] border-t-transparent rounded-full animate-spin" /></div>
            ) : (
              <>
                <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                  {cart.map(i => (
                    <div key={i.id} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#fdf6e3] flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {i.product.image_url
                          ? <img src={i.product.image_url} alt="" className="w-full h-full object-cover" />
                          : <span>💎</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 truncate">{i.product.name}</p>
                        <p className="text-xs text-gray-400">× {i.quantity}</p>
                      </div>
                      <span className="text-sm font-semibold text-gray-800">
                        ₹{(Number(i.product.discounted_price) * i.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-100 pt-4 space-y-2">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#b8860b] text-lg pt-1 border-t border-gray-100">
                    <span>Total</span><span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
