import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productApi } from '../../api/products';
import { categoryApi } from '../../api/categories';

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: categoriesRes } = useQuery({ queryKey: ['categories'], queryFn: categoryApi.list });
  const categories = categoriesRes?.data || [];

  const { data: existingProduct } = useQuery({
    queryKey: ['admin-product', id],
    queryFn: () => productApi.adminGetById(id),
    enabled: isEdit,
  });

  const [form, setForm] = useState({ name: '', sku: '', price: '', discountPrice: '', stockQuantity: '0', description: '', categoryId: '', isFeatured: false });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingProduct?.data) {
      const p = existingProduct.data;
      setForm({
        name: p.name || '',
        sku: p.sku || '',
        price: p.price || '',
        discountPrice: p.discountPrice || '',
        stockQuantity: p.stockQuantity?.toString() || '0',
        description: p.description || '',
        categoryId: p.categoryId || '',
        isFeatured: p.isFeatured ?? p.featured ?? false,
      });
    }
  }, [existingProduct]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);
    try {
      if (isEdit) await productApi.adminUpdate(id, fd);
      else await productApi.adminCreate(fd);
      navigate('/admin/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="bg-brand-dark text-white px-6 py-4 flex justify-between items-center">
        <Link to="/admin/products" className="font-bold">← Back to Products</Link>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit' : 'Create'} Product</h1>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-card space-y-4">
          {error && <p className="text-red-500 text-sm bg-red-50 px-4 py-2 rounded-lg">{error}</p>}
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Name</label>
          <input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" /></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">SKU</label>
          <input value={form.sku} onChange={(e) => setForm({...form, sku: e.target.value})} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Price (₹)</label>
            <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} required className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Discount Price</label>
            <input type="number" step="0.01" value={form.discountPrice} onChange={(e) => setForm({...form, discountPrice: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" /></div>
          </div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Stock Quantity</label>
          <input type="number" min="0" value={form.stockQuantity} onChange={(e) => setForm({...form, stockQuantity: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand" /></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Category</label>
          <select value={form.categoryId} onChange={(e) => setForm({...form, categoryId: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand bg-white">
            <option value="">Select category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
          <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} rows={4} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand resize-none" /></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Image</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="text-sm" /></div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({...form, isFeatured: e.target.checked})} className="rounded" /><span className="text-sm">Featured product</span></label>
          <button type="submit" disabled={loading} className="w-full py-3 bg-brand text-white font-semibold rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50">{loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}</button>
        </form>
      </div>
    </div>
  );
}
