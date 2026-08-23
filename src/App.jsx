import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import Footer from './components/Footer';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import LoginPage from './pages/Login';
import AdminDashboard from './pages/Admin/Dashboard';
import { getProfile } from './api';

function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const role = params.get('role');
    if (token) {
      localStorage.setItem('token', token);
      if (role) localStorage.setItem('role', role);
      // Fetch full user object and store it
      getProfile().then(r => {
        localStorage.setItem('user', JSON.stringify(r.data));
        navigate(role === 'admin' ? '/admin' : '/', { replace: true });
      }).catch(() => navigate('/', { replace: true }));
    } else {
      navigate('/', { replace: true });
    }
  }, [location, navigate]);
  return (
    <div className="flex flex-col justify-center items-center min-h-screen gap-3">
      <div className="w-10 h-10 border-4 border-[#b8860b] border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-gray-500">Signing you in...</p>
    </div>
  );
}

function ProtectedAdmin({ children }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  return (token && role === 'admin') ? children : <Navigate to="/" replace />;
}

function Home() {
  return <><Hero /><ProductGrid /></>;
}

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf8]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<ProtectedAdmin><AdminDashboard /></ProtectedAdmin>} />
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/cart" element={<Layout><Cart /></Layout>} />
        <Route path="/checkout" element={<Layout><Checkout /></Layout>} />
        <Route path="/profile" element={<Layout><Profile /></Layout>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
