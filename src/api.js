import axios from 'axios';

const api = axios.create({ baseURL: 'http://127.0.0.1:8000/api' });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) localStorage.removeItem('token');
    return Promise.reject(err);
  }
);

export const register = data => api.post('/register', data);
export const login = data => api.post('/login', data);
export const logout = () => api.post('/logout');
export const getGoogleAuthUrl = () => 'http://localhost:8000/auth/google';

export const getProducts = () => api.get('/products');
export const getProduct = id => api.get(`/products/${id}`);

export const getCart = () => api.get('/cart');
export const addToCart = (product_id, quantity = 1) => api.post('/cart', { product_id, quantity });
export const updateCart = (id, quantity) => api.put(`/cart/${id}`, { quantity });
export const removeFromCart = id => api.delete(`/cart/${id}`);

export const placeOrder = data => api.post('/orders', data);
export const getOrders = () => api.get('/orders');
export const getOrder = id => api.get(`/orders/${id}`);

export const getProfile = () => api.get('/user');
export const updateProfile = data => api.put('/user', data);

// Admin
export const adminGetProducts = () => api.get('/products');
export const adminCreateProduct = data => api.post('/products', data);
export const adminUpdateProduct = (id, data) => api.put(`/products/${id}`, data);
export const adminDeleteProduct = id => api.delete(`/products/${id}`);
export const adminGetOrders = () => api.get('/admin/orders');
export const adminUpdateOrder = (id, data) => api.put(`/orders/${id}/status`, data);
export const adminGetStats = () => api.get('/dashboard/stats');
export const adminGetCustomers = () => api.get('/admin/customers');

export default api;
