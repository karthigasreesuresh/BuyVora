'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Edit2, Trash2, Plus, X, Loader2, Link as LinkIcon, RotateCcw } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  rating: number;
  stock: number;
}

interface ProductsClientProps {
  initialProducts: Product[];
}

export default function ProductsClient({ initialProducts }: ProductsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useApp();
  
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [modalMode, setModalMode] = useState<'NONE' | 'ADD' | 'EDIT'>('NONE');
  
  // Selected product for edit
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form States
  const [formFields, setFormFields] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Watches',
    image_url: '',
    stock: ''
  });

  // Suggest pre-filled Unsplash image template links based on category
  const imageTemplates: Record<string, string> = {
    Watches: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
    Audio: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    Bags: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    Eyewear: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80',
    Electronics: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
    Accessories: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80',
    Footwear: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800&auto=format&fit=crop&q=80',
    'Home Office': 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80'
  };

  // Open modal if action=new query param is present
  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openAddModal();
      // Remove query param to prevent modal reopening on refresh
      router.replace('/admin/products');
    }
  }, [searchParams]);

  const openAddModal = () => {
    setFormFields({
      name: '',
      description: '',
      price: '',
      category: 'Watches',
      image_url: imageTemplates.Watches,
      stock: ''
    });
    setModalMode('ADD');
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    setFormFields({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      image_url: product.image_url,
      stock: product.stock.toString()
    });
    setModalMode('EDIT');
  };

  const closeModal = () => {
    setModalMode('NONE');
    setSelectedProduct(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Auto-fill template image URL if category changes and the URL is empty/using a template
    if (name === 'category') {
      const template = imageTemplates[value] || '';
      setFormFields((prev) => ({
        ...prev,
        category: value,
        image_url: template
      }));
    } else {
      setFormFields((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Submit Handler for Add / Edit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, description, price, category, image_url, stock } = formFields;

    if (!name || !description || price === undefined || !category || !image_url || stock === undefined) {
      showToast('Please fill in all product fields.', 'error');
      return;
    }

    setLoading(true);

    try {
      if (modalMode === 'ADD') {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description, price, category, image_url, stock })
        });
        const data = await res.json();
        
        if (res.ok && data.product) {
          setProducts([data.product, ...products]);
          showToast('Product added successfully!', 'success');
          closeModal();
        } else {
          showToast(data.error || 'Failed to add product.', 'error');
        }
      } else if (modalMode === 'EDIT' && selectedProduct) {
        const res = await fetch(`/api/products/${selectedProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description, price, category, image_url, stock })
        });
        const data = await res.json();

        if (res.ok && data.product) {
          const updated = products.map((p) => (p.id === selectedProduct.id ? data.product : p));
          setProducts(updated);
          showToast('Product updated successfully!', 'success');
          closeModal();
        } else {
          showToast(data.error || 'Failed to update product.', 'error');
        }
      }
    } catch (e) {
      showToast('Connection error. Failed to save product.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Delete product handler
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product? This action is permanent.')) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
        showToast('Product deleted successfully.', 'success');
      } else {
        showToast(data.error || 'Failed to delete product.', 'error');
      }
    } catch (e) {
      showToast('Connection error. Failed to delete product.', 'error');
    }
  };

  return (
    <div className="space-y-10">
      
      {/* Title & Add CTA */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
            Catalog Management
          </h1>
          <p className="text-sm text-stone-500 font-light mt-2">
            Add, update, or remove luxury items from the store directory.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-5 py-3 bg-[#c5a880] text-stone-950 font-semibold text-xs tracking-wider uppercase rounded-xl hover:bg-stone-900 hover:text-white transition-all flex items-center gap-2 focus:outline-none"
        >
          <Plus className="w-4 h-4" />
          ADD PRODUCT
        </button>
      </div>

      {/* Products Table Card */}
      <div className="bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {products.length > 0 ? (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-stone-50/50 dark:bg-stone-900/10 text-[10px] font-bold uppercase text-stone-400 tracking-wider border-b border-stone-100 dark:border-stone-800/40">
                  <th className="py-4 px-6 w-20">Image</th>
                  <th className="py-4 px-6">Product Details</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6">Stock</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs font-light divide-y divide-stone-100 dark:divide-stone-800/35 text-stone-700 dark:text-stone-300">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-stone-50/30 dark:hover:bg-stone-800/10 transition-colors">
                    <td className="py-4 px-6">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover bg-stone-50 dark:bg-stone-900 border border-stone-100 dark:border-stone-800 shrink-0"
                      />
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-stone-800 dark:text-stone-200">{product.name}</p>
                      <p className="text-[10px] text-stone-400 font-mono mt-0.5">{product.id}</p>
                    </td>
                    <td className="py-4 px-6 font-semibold uppercase tracking-wider text-[10px] text-[#c5a880]">
                      {product.category}
                    </td>
                    <td className="py-4 px-6 font-bold text-stone-800 dark:text-stone-100">
                      ${product.price.toFixed(2)}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`font-semibold ${
                        product.stock === 0 
                          ? 'text-red-500 font-bold' 
                          : product.stock <= 5 
                          ? 'text-amber-500 font-semibold' 
                          : 'text-stone-600 dark:text-stone-400'
                      }`}>
                        {product.stock} left
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right shrink-0">
                      <div className="flex gap-2.5 justify-end">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-stone-400 hover:text-[#c5a880] rounded-lg hover:bg-stone-50 dark:hover:bg-stone-800/30 transition-all focus:outline-none"
                          title="Edit Product"
                        >
                          <Edit2 className="w-4.5 h-4.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-stone-400 hover:text-red-500 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-800/30 transition-all focus:outline-none"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-20 text-stone-400 font-light">
              No products found in database catalog.
            </div>
          )}
        </div>
      </div>

      {/* CRUD Modal (Add / Edit) */}
      {modalMode !== 'NONE' && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs animate-fade-in" onClick={closeModal}></div>

          {/* Modal Content */}
          <div className="relative bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 max-w-lg w-full p-6 sm:p-8 shadow-2xl animate-fade-in z-10 space-y-6">
            
            {/* Header */}
            <div className="flex justify-between items-center pb-4 border-b border-stone-100 dark:border-stone-800/40">
              <h3 className="text-base font-semibold text-stone-850 dark:text-stone-100 uppercase tracking-wider">
                {modalMode === 'ADD' ? 'Add Catalog Item' : 'Edit Catalog Item'}
              </h3>
              <button onClick={closeModal} className="p-1 hover:text-red-500 focus:outline-none">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold uppercase text-stone-450">Product Name</label>
                <input
                  type="text"
                  name="name"
                  value={formFields.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Vora Executive Chrono"
                  className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800/80 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
                />
              </div>

              {/* Grid 2 col (Price, Stock, Category) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Price */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-stone-450">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    value={formFields.price}
                    onChange={handleInputChange}
                    required
                    placeholder="299.99"
                    className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800/80 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
                  />
                </div>

                {/* Stock */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-stone-450">Inventory Stock</label>
                  <input
                    type="number"
                    name="stock"
                    value={formFields.stock}
                    onChange={handleInputChange}
                    required
                    placeholder="15"
                    className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800/80 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-stone-450">Category</label>
                  <select
                    name="category"
                    value={formFields.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800/80 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
                  >
                    <option value="Watches">Watches</option>
                    <option value="Audio">Audio</option>
                    <option value="Bags">Bags</option>
                    <option value="Eyewear">Eyewear</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Home Office">Home Office</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold uppercase text-stone-450">Description</label>
                <textarea
                  name="description"
                  rows={3}
                  value={formFields.description}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter detailed luxury description..."
                  className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800/80 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
                ></textarea>
              </div>

              {/* Image URL with auto-fill option */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-baseline">
                  <label className="text-[10px] font-semibold uppercase text-stone-450 flex items-center gap-1">
                    <LinkIcon className="w-3 h-3 text-[#c5a880]" />
                    Product Image URL
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const temp = imageTemplates[formFields.category] || '';
                      setFormFields({ ...formFields, image_url: temp });
                    }}
                    className="text-[9px] font-bold text-[#c5a880] hover:underline flex items-center gap-1 focus:outline-none"
                    title="Auto-fill sample image for category"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    FILL SAMPLE
                  </button>
                </div>
                <input
                  type="url"
                  name="image_url"
                  value={formFields.image_url}
                  onChange={handleInputChange}
                  required
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2.5 text-xs bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800/80 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] font-mono focus:outline-none focus:border-[#c5a880]"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-6 flex gap-4 border-t border-stone-100 dark:border-stone-800/40">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full py-3 border border-stone-200 dark:border-stone-850 hover:bg-stone-50 text-stone-600 dark:text-stone-450 text-xs font-semibold tracking-wider uppercase rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#1c1917] hover:bg-[#c5a880] text-white dark:bg-[#f5f5f4] dark:hover:bg-[#c5a880] dark:text-[#1c1917] dark:hover:text-white font-medium text-xs tracking-widest uppercase rounded-xl flex items-center justify-center gap-2 transition-all focus:outline-none disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      SAVING...
                    </>
                  ) : (
                    'SAVE CHANGES'
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
