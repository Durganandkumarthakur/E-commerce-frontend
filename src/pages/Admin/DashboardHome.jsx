const STATUS_STYLE = {
  pending:    'bg-amber-50 text-amber-700 border border-amber-200',
  processing: 'bg-blue-50 text-blue-700 border border-blue-200',
  shipped:    'bg-violet-50 text-violet-700 border border-violet-200',
  delivered:  'bg-emerald-50 text-emerald-700 border border-emerald-200',
  cancelled:  'bg-red-50 text-red-600 border border-red-200',
};

function StatCard({ label, value, sub, icon, gradient, trend }) {
  return (
    <div className={`relative rounded-2xl p-5 text-white overflow-hidden shadow-lg ${gradient}`}>
      <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10" />
      <div className="absolute -right-2 -bottom-6 w-32 h-32 rounded-full bg-white/5" />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">
            {icon}
          </div>
          {trend !== undefined && (
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-medium">
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
        </div>
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        <p className="text-sm text-white/70 mt-0.5">{label}</p>
        <p className="text-[10px] text-white/50 mt-1 uppercase tracking-wide">{sub}</p>
      </div>
    </div>
  );
}

export default function DashboardHome({ stats = {}, orders = [], products = [] }) {
  const revenue     = stats.revenue ?? stats.total_revenue ?? 0;
  const ordCount    = stats.total_orders ?? orders.length;
  const prodCount   = stats.total_products ?? products.length;
  const custCount   = stats.total_customers ?? 0;

  const CARDS = [
    { label: 'Total Revenue',  value: `₹${Number(revenue).toLocaleString('en-IN')}`, sub: 'All time earnings',   icon: '💰', gradient: 'bg-gradient-to-br from-[#b8860b] to-[#e6a817]', trend: 12 },
    { label: 'Total Orders',   value: ordCount,   sub: 'Orders placed',        icon: '📦', gradient: 'bg-gradient-to-br from-violet-600 to-violet-400', trend: 8  },
    { label: 'Products',       value: prodCount,  sub: 'Items in catalogue',   icon: '💎', gradient: 'bg-gradient-to-br from-blue-600 to-blue-400',   trend: 3  },
    { label: 'Customers',      value: custCount,  sub: 'Registered users',     icon: '👥', gradient: 'bg-gradient-to-br from-emerald-600 to-emerald-400', trend: 5 },
  ];

  return (
    <div className="space-y-6">

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {CARDS.map(c => <StatCard key={c.label} {...c} />)}
      </div>

      <div className="grid xl:grid-cols-5 gap-6">

        {/* Recent Orders — 3 cols */}
        <div className="xl:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-800">Recent Orders</h3>
              <p className="text-xs text-gray-400 mt-0.5">{orders.length} total orders</p>
            </div>
            <span className="text-xs bg-[#b8860b]/10 text-[#b8860b] font-semibold px-3 py-1 rounded-full">Live</span>
          </div>
          <div className="divide-y divide-gray-50">
            {orders.slice(0, 6).map(o => (
              <div key={o.id} className="px-6 py-3.5 flex items-center gap-4 hover:bg-gray-50/50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-[#b8860b]/10 flex items-center justify-center text-[#b8860b] font-bold text-xs flex-shrink-0">
                  #{o.id}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{o.user?.name || '—'}</p>
                  <p className="text-xs text-gray-400">{new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize flex-shrink-0 ${STATUS_STYLE[o.order_status] || 'bg-gray-100 text-gray-600'}`}>
                  {o.order_status}
                </span>
                <span className="text-sm font-bold text-[#b8860b] flex-shrink-0">
                  ₹{Number(o.total_amount).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
            {orders.length === 0 && (
              <div className="text-center py-12">
                <p className="text-3xl mb-2">📦</p>
                <p className="text-sm text-gray-400">No orders yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Products — 2 cols */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-bold text-gray-800">Products</h3>
            <p className="text-xs text-gray-400 mt-0.5">{products.length} in catalogue</p>
          </div>
          <div className="divide-y divide-gray-50">
            {products.slice(0, 6).map((p, i) => (
              <div key={p.id} className="px-6 py-3.5 flex items-center gap-3 hover:bg-gray-50/50 transition-colors">
                <span className="text-xs font-bold text-gray-300 w-4 flex-shrink-0">{i + 1}</span>
                <div className="w-9 h-9 rounded-xl bg-[#fdf6e3] flex items-center justify-center flex-shrink-0 overflow-hidden border border-[#b8860b]/10">
                  {p.image_url
                    ? <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                    : <span className="text-base">💎</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                  <p className="text-xs text-gray-400">Stock: {p.stock_quantity ?? 0}</p>
                </div>
                <span className="text-sm font-bold text-[#b8860b] flex-shrink-0">
                  ₹{Number(p.discounted_price).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
            {products.length === 0 && (
              <div className="text-center py-12">
                <p className="text-3xl mb-2">💎</p>
                <p className="text-sm text-gray-400">No products yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Pending Orders',   value: orders.filter(o => o.order_status === 'pending').length,   color: 'text-amber-600',   bg: 'bg-amber-50'   },
          { label: 'Processing',       value: orders.filter(o => o.order_status === 'processing').length, color: 'text-blue-600',    bg: 'bg-blue-50'    },
          { label: 'Shipped',          value: orders.filter(o => o.order_status === 'shipped').length,    color: 'text-violet-600',  bg: 'bg-violet-50'  },
          { label: 'Delivered',        value: orders.filter(o => o.order_status === 'delivered').length,  color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 flex items-center gap-3`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 font-medium">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
