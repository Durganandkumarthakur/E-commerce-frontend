import { useEffect, useState } from 'react';

export function CustomersSection({ customers: propCustomers = [] }) {
  const [customers, setCustomers] = useState(propCustomers);
  const [loading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => { setCustomers(propCustomers); }, [propCustomers]);

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Customers</h2>
        <p className="text-sm text-gray-400">{customers.length} registered users</p>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Search */}
        <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-3">
          <span className="text-gray-400">🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="flex-1 text-sm focus:outline-none text-gray-700 placeholder-gray-400" />
          <span className="text-xs text-gray-400">{filtered.length} results</span>
        </div>
        {loading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-[#b8860b] border-t-transparent rounded-full animate-spin" /></div>
        ) : customers.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">👥</p>
            <p className="text-gray-500 font-medium">No customers yet</p>
            <p className="text-gray-400 text-sm">Customers will appear here after they register</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['#', 'Name', 'Email', 'Role', 'Joined'].map(h => <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50/50">
                  <td className="px-5 py-3.5 text-gray-400 text-xs">{c.id}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#b8860b]/20 flex items-center justify-center text-[#b8860b] font-bold text-xs">{c.name?.charAt(0).toUpperCase()}</div>
                      <span className="font-medium text-gray-800">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500">{c.email}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${c.role === 'admin' ? 'bg-[#b8860b]/10 text-[#b8860b]' : 'bg-gray-100 text-gray-600'}`}>{c.role}</span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-400 text-xs">{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function SettingsSection() {
  const user = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Settings</h2>
        <p className="text-sm text-gray-400">Manage your admin account</p>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 max-w-lg">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <div className="w-16 h-16 rounded-2xl bg-[#b8860b] flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div>
            <p className="font-bold text-gray-800 text-lg">{user?.name}</p>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <span className="inline-block mt-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#b8860b]/10 text-[#b8860b]">ADMIN</span>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { label: 'Store Name', value: 'Estele Jewellery' },
            { label: 'Currency', value: 'INR (₹)' },
            { label: 'Backend URL', value: 'http://127.0.0.1:8000' },
            { label: 'Frontend URL', value: 'http://localhost:3000' },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between py-2.5 border-b border-gray-50">
              <span className="text-sm text-gray-500">{s.label}</span>
              <span className="text-sm font-semibold text-gray-800">{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
