import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProfile, getOrders } from '../api';

const STATUS_COLOR = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function Profile() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/'); return; }
    getProfile().then(r => setUser(r.data)).catch(() => {});
    getOrders().then(r => setOrders(r.data)).catch(() => {});
  }, [navigate]);

  if (!user) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-[#b8860b] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 min-h-screen">
      {/* User card */}
      <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-6 mb-8">
        <div className="w-16 h-16 rounded-full bg-[#b8860b]/20 flex items-center justify-center text-3xl">
          {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : '👤'}
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800">{user.name}</h1>
          <p className="text-gray-500 text-sm">{user.email}</p>
        </div>
      </div>

      {/* Orders */}
      <h2 className="text-xl font-serif font-bold text-[#7a5c00] mb-4">Order History</h2>
      {orders.length === 0 ? (
        <p className="text-gray-500 text-center py-10">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-800">Order #{order.id}</p>
                  <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${STATUS_COLOR[order.order_status] || 'bg-gray-100 text-gray-600'}`}>
                    {order.order_status}
                  </span>
                  <span className="font-bold text-[#b8860b]">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
                </div>
              </div>
              {order.orderItems?.length > 0 && (
                <div className="border-t pt-3 space-y-1">
                  {order.orderItems.map(i => (
                    <div key={i.id} className="flex justify-between text-sm text-gray-600">
                      <span>{i.product?.name} × {i.quantity}</span>
                      <span>₹{(Number(i.price) * i.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
