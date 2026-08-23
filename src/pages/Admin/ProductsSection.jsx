import { useEffect, useState, useRef } from 'react';
import { adminCreateProduct, adminUpdateProduct, adminDeleteProduct } from '../../api';
import api from '../../api';

const EMPTY = { name: '', discounted_price: '', original_price: '', image_url: '', description: '', stock_quantity: '' };

export default function ProductsSection({ products: propProducts = [], onRefresh }) {
  const [products, setProducts] = useState(propProducts);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [loading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const fileRef = useRef();

  // Sync when parent data updates
  useEffect(() => { setProducts(propProducts); }, [propProducts]);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleImageChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      let payload;
      if (imageFile) {
        payload = new FormData();
        Object.entries(form).forEach(([k, v]) => v !== '' && payload.append(k, v));
        payload.append('image', imageFile);
        if (editing) await api.post(`/products/${editing}?_method=PUT`, payload, { headers: { 'Content-Type': 'multipart/form-data' } });
        else await api.post('/products', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        if (editing) await adminUpdateProduct(editing, form);
        else await adminCreateProduct(form);
      }
      setForm(EMPTY); setEditing(null); setShowForm(false); setImageFile(null); setImagePreview('');
      onRefresh && onRefresh();
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.errors
        ? Object.values(data.errors).flat().join(' | ')
        : data?.message || 'Unknown error';
      alert('Error: ' + msg + '\n\nStatus: ' + err.response?.status);
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this product?')) return;
    await adminDeleteProduct(id);
    setProducts(p => p.filter(x => x.id !== id));
  };

  const startEdit = p => {
    setForm({ name: p.name, discounted_price: p.discounted_price, original_price: p.original_price || '', image_url: p.image_url || '', description: p.description || '', stock_quantity: p.stock_quantity || '' });
    setImageFile(null);
    setImagePreview(p.image_url || '');
    setEditing(p.id); setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Products</h2>
          <p className="text-sm text-gray-400">{products.length} items in catalogue</p>
        </div>
        <button
          onClick={() => { setForm(EMPTY); setEditing(null); setShowForm(p => !p); }}
          className="flex items-center gap-2 bg-[#b8860b] hover:bg-[#9a7209] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-[#b8860b]/20"
        >
          <span className="text-lg leading-none">+</span> {showForm && !editing ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-5">{editing ? '✏️ Edit Product' : '➕ New Product'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['name',            'Product Name',        'text',   true],
              ['discounted_price', 'Selling Price (₹)',   'number', true],
              ['original_price',   'Original Price (₹)', 'number', true],
              ['stock_quantity',   'Stock Quantity',      'number', false],
            ].map(([k, l, t, req]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{l}</label>
                <input
                  type={t} required={req} value={form[k]} onChange={set(k)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b8860b] focus:ring-2 focus:ring-[#b8860b]/10 transition"
                />
              </div>
            ))}

            {/* Image Upload */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Product Image</label>
              <div className="flex items-start gap-4">
                <div
                  onClick={() => fileRef.current.click()}
                  className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-200 hover:border-[#b8860b] flex items-center justify-center cursor-pointer overflow-hidden flex-shrink-0 bg-[#fdf6e3] transition"
                >
                  {imagePreview
                    ? <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                    : <span className="text-3xl">📷</span>
                  }
                </div>
                <div className="flex-1">
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  <button type="button" onClick={() => fileRef.current.click()} className="text-sm text-[#b8860b] font-semibold border border-[#b8860b]/30 px-4 py-2 rounded-xl hover:bg-[#b8860b]/5 transition">
                    {imageFile ? '✓ Image Selected' : 'Choose Image'}
                  </button>
                  {imageFile && <p className="text-xs text-gray-400 mt-1.5 truncate max-w-xs">{imageFile.name}</p>}
                  <p className="text-xs text-gray-400 mt-1">Or paste a URL below</p>
                  <input
                    type="text" value={form.image_url} onChange={set('image_url')}
                    placeholder="https://example.com/image.jpg"
                    className="mt-1.5 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#b8860b] transition"
                  />
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Description</label>
              <textarea
                rows={3} value={form.description} onChange={set('description')}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#b8860b] focus:ring-2 focus:ring-[#b8860b]/10 transition resize-none"
              />
            </div>
            <div className="sm:col-span-2 flex gap-3 pt-2">
              <button type="submit" className="bg-[#b8860b] hover:bg-[#9a7209] text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition">
                {editing ? 'Update Product' : 'Create Product'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); setForm(EMPTY); }} className="border border-gray-200 text-gray-600 hover:bg-gray-50 px-6 py-2.5 rounded-xl text-sm font-semibold transition">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-3">
          <span className="text-gray-400">🔍</span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
            className="flex-1 text-sm focus:outline-none text-gray-700 placeholder-gray-400"
          />
          <span className="text-xs text-gray-400">{filtered.length} results</span>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-[#b8860b] border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['#', 'Product', 'Price', 'Original', 'Stock', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 text-gray-400 text-xs">{p.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#fdf6e3] flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover" /> : <span>💎</span>}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{p.name}</p>
                          <p className="text-xs text-gray-400 truncate max-w-[180px]">{p.description || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#b8860b]">₹{p.discounted_price}</td>
                    <td className="px-5 py-3.5 text-gray-400 line-through text-xs">{p.original_price ? `₹${p.original_price}` : '—'}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${(p.stock_quantity ?? 0) > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {p.stock_quantity ?? 0}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button onClick={() => startEdit(p)} className="text-xs font-semibold text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition">Edit</button>
                        <button onClick={() => handleDelete(p.id)} className="text-xs font-semibold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="text-center text-gray-400 py-10 text-sm">No products found.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
