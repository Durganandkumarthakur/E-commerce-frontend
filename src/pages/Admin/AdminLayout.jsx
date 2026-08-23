import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MENU = [
  {
    key: 'dashboard', label: 'Dashboard',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    key: 'products', label: 'Products',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
  },
  {
    key: 'orders', label: 'Orders',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    key: 'customers', label: 'Customers',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    key: 'settings', label: 'Settings',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

const PAGE_TITLES = {
  dashboard: { title: 'Dashboard', sub: 'Welcome back, here\'s what\'s happening' },
  products:  { title: 'Products',  sub: 'Manage your product catalogue' },
  orders:    { title: 'Orders',    sub: 'Track and manage customer orders' },
  customers: { title: 'Customers', sub: 'View all registered customers' },
  settings:  { title: 'Settings',  sub: 'Manage your store settings' },
};

export default function AdminLayout({ active, onNav, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const user = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();
  const now = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const handleLogout = () => { localStorage.clear(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-[#f0f2f5] overflow-hidden font-sans">

      {/* ── Sidebar ── */}
      <aside className={`relative flex flex-col bg-[#0f0a04] transition-all duration-300 ease-in-out flex-shrink-0 ${collapsed ? 'w-[70px]' : 'w-[240px]'}`}>

        {/* Gold top accent line */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#b8860b] via-[#f0c040] to-[#b8860b]" />

        {/* Logo */}
        <div className={`flex items-center h-16 border-b border-white/5 px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed && (
            <div>
              <span className="text-xl font-serif font-bold text-[#f0c040] tracking-widest">Estele</span>
              <span className="block text-[9px] text-gray-500 tracking-[0.2em] uppercase">Admin Panel</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(p => !p)}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={collapsed ? 'M13 5l7 7-7 7M5 5l7 7-7 7' : 'M11 19l-7-7 7-7m8 14l-7-7 7-7'} />
            </svg>
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-5 px-2.5 space-y-0.5 overflow-y-auto">
          {!collapsed && (
            <p className="text-[9px] font-bold text-gray-600 uppercase tracking-[0.15em] px-3 mb-3">Main Menu</p>
          )}
          {MENU.map(m => {
            const isActive = active === m.key;
            return (
              <button
                key={m.key}
                onClick={() => onNav(m.key)}
                title={collapsed ? m.label : ''}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative ${
                  isActive
                    ? 'bg-[#b8860b] text-white shadow-lg shadow-[#b8860b]/20'
                    : 'text-gray-500 hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                {/* Active left bar */}
                {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[#f0c040] rounded-r-full" />}
                <span className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-200'}`}>
                  {m.icon}
                </span>
                {!collapsed && <span className="truncate">{m.label}</span>}
                {!collapsed && isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#f0c040]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom user card */}
        <div className="border-t border-white/5 p-3">
          {!collapsed ? (
            <div className="bg-white/5 rounded-xl p-3 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#b8860b] to-[#f0c040] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className="overflow-hidden flex-1">
                  <p className="text-white text-xs font-semibold truncate">{user?.name || 'Admin'}</p>
                  <p className="text-gray-500 text-[10px] truncate">{user?.email}</p>
                </div>
                <span className="text-[9px] bg-[#b8860b]/20 text-[#f0c040] px-1.5 py-0.5 rounded font-bold">ADMIN</span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center mb-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#b8860b] to-[#f0c040] flex items-center justify-center text-white text-xs font-bold">
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title={collapsed ? 'Logout' : ''}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300 transition ${collapsed ? 'justify-center' : ''}`}
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {!collapsed && 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-6 h-16 flex items-center justify-between flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Breadcrumb */}
            <div>
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <span>Admin</span>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                <span className="text-[#b8860b] font-semibold capitalize">{active}</span>
              </div>
              <h1 className="text-base font-bold text-gray-800">{PAGE_TITLES[active]?.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:block text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
              📅 {now}
            </span>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-[#b8860b] border border-gray-200 hover:border-[#b8860b]/30 px-3 py-1.5 rounded-lg transition bg-white"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
              View Store
            </button>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#b8860b] to-[#f0c040] flex items-center justify-center text-white text-[10px] font-bold">
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <span className="text-xs font-semibold text-gray-700 hidden sm:block">{user?.name?.split(' ')[0]}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
