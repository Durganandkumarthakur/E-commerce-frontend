import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import DashboardHome from './DashboardHome';
import ProductsSection from './ProductsSection';
import OrdersSection from './OrdersSection';
import { CustomersSection, SettingsSection } from './OtherSections';
import { adminGetStats, adminGetProducts, adminGetOrders, adminGetCustomers } from '../../api';

export default function AdminDashboard() {
  const [active, setActive] = useState('dashboard');
  const [data, setData] = useState({ stats: {}, products: [], orders: [], customers: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchAll = useCallback(() => {
    // Load stats + products first (visible immediately)
    const first = Promise.all([
      adminGetStats().catch(() => ({ data: {} })),
      adminGetProducts().catch(() => ({ data: [] })),
    ]).then(([stats, products]) => {
      setData(d => ({
        ...d,
        stats:    stats.data    || {},
        products: Array.isArray(products.data) ? products.data : [],
      }));
      setLoading(false);
    });

    // Load orders + customers in background
    Promise.all([
      adminGetOrders().catch(() => ({ data: [] })),
      adminGetCustomers().catch(() => ({ data: [] })),
    ]).then(([orders, customers]) => {
      setData(d => ({
        ...d,
        orders:    Array.isArray(orders.data)    ? orders.data    : [],
        customers: Array.isArray(customers.data) ? customers.data : [],
      }));
    });

    return first;
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('role');
    if (!token || role !== 'admin') { navigate('/login'); return; }
    fetchAll();
  }, [navigate, fetchAll]);

  const refresh = useCallback((key, fetcher) => {
    fetcher()
      .then(r => setData(d => ({ ...d, [key]: Array.isArray(r.data) ? r.data : r.data || {} })))
      .catch(() => {});
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-[#f4f6f9]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-[#b8860b] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-500 font-medium">Loading admin panel...</p>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (active) {
      case 'dashboard': return <DashboardHome stats={data.stats} orders={data.orders} products={data.products} />;
      case 'products':  return <ProductsSection products={data.products} onRefresh={() => refresh('products', adminGetProducts)} />;
      case 'orders':    return <OrdersSection orders={data.orders} onRefresh={() => refresh('orders', adminGetOrders)} />;
      case 'customers': return <CustomersSection customers={data.customers} />;
      case 'settings':  return <SettingsSection />;
      default:          return <DashboardHome stats={data.stats} orders={data.orders} products={data.products} />;
    }
  };

  return (
    <AdminLayout active={active} onNav={setActive}>
      {renderContent()}
    </AdminLayout>
  );
}
