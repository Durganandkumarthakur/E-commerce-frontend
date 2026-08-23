import { useEffect, useState } from 'react';
import { adminUpdateOrder } from '../../api';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const STATUS_STYLE = {
  pending:    'bg-yellow-100 text-yellow-700 border-yellow-200',
  processing: 'bg-blue-100 text-blue-700 border-blue-200',
  shipped:    'bg-purple-100 text-purple-700 border-purple-200',
  delivered:  'bg-green-100 text-green-700 border-green-200',
  cancelled:  'bg-red-100 text-red-600 border-red-200',
};

export default function OrdersSection({ orders: propOrders = [], onRefresh }) {
  const [orders, setOrders] = useState(propOrders);
  const [loading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => { setOrders(propOrders); }, [propOrders]);

  const handleStatus = async (id, status) => {
    await adminUpdateOrder(id, { order_status: status });
    setOrders(o => o.map(x => x.id === id ? { ...x, order_status: status } : x));
  };

  const filtered = orders.filter(o => {
    const matchFilter = filter === 'all' || o.order_status === filter;
    const matchSearch = !search || String(o.id).includes(search) || (o.user?.name || '').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const counts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: orders.filter(o => o.order_status === s).length }), {});

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Orders</h2>
        <p className="text-sm text-gray-400">{orders.length} total orders</p>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${filter === 'all' ? 'bg-[#b8860b] text-white border-[#b8860b]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#b8860b]'}`}>
          All ({orders.length})
        </button>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition capitalize ${filter === s ? 'bg-[#b8860b] text-white border-[#b8860b]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#b8860b]'}`}>
            {s} ({counts[s] || 0})
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Search */}
        <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-3">
          <span className="text-gray-400">🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order ID or customer..." className="flex-1 text-sm focus:outline-none text-gray-700 placeholder-gray-400" />
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-[#b8860b] border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Order', 'Customer', 'Total', 'Date', 'Status', 'Action'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(o => (
                  <>
                    <tr key={o.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                      <td className="px-5 py-3.5 font-bold text-gray-800">#{o.id}</td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-gray-800">{o.user?.name || o.name || '—'}</p>
                        <p className="text-xs text-gray-400">{o.user?.email || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#b8860b]">₹{o.total}</td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">{new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${STATUS_STYLE[o.order_status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                          {o.order_status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5" onClick={e => e.stopPropagation()}>
                        <select
                          value={o.order_status}
                          onChange={e => handleStatus(o.id, e.target.value)}
                          className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-[#b8860b] bg-white capitalize"
                        >
                          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                    {expanded === o.id && o.items?.length > 0 && (
                      <tr key={`${o.id}-detail`} className="bg-[#fdf6e3]/50">
                        <td colSpan={6} className="px-8 py-4">
                          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Order Items</p>
                          <div className="space-y-1.5">
                            {o.items.map(i => (
                              <div key={i.id} className="flex items-center justify-between text-sm">
                                <span className="text-gray-700">{i.product?.name} <span className="text-gray-400">× {i.quantity}</span></span>
                                <span className="font-semibold text-[#b8860b]">₹{i.price * i.quantity}</span>
                              </div>
                            ))}
                          </div>
                          {o.address && <p className="text-xs text-gray-400 mt-2">📍 {o.address}, {o.city} — {o.pincode}</p>}
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="text-center text-gray-400 py-10 text-sm">No orders found.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
