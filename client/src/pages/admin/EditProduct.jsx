import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  // Main product form data
  const [productData, setProductData] = useState({
    name: '',
    slug: '',
    description: '',
    categoryId: '',
    basePrice: '',
    material: '',
    weightGrams: '',
    isActive: true,
    isFeatured: false
  });

  // Variants array
  const [variants, setVariants] = useState([]);
  
  useEffect(() => {
    // We try to fetch categories, but gracefully degrade if endpoint isn't wired.
    api.get('/categories').then(({ data }) => setCategories(data.data || [])).catch(() => {});

    api.get(`/admin/products/${id}`)
      .then(({ data }) => {
        const p = data.data;
        setProductData({
          name: p.name || '',
          slug: p.slug || '',
          description: p.description || '',
          categoryId: p.categoryId || (p.category?.id) || '',
          basePrice: p.basePrice || '',
          material: p.material || '',
          weightGrams: p.weightGrams || '',
          isActive: p.isActive,
          isFeatured: p.isFeatured
        });
        setVariants(p.variants || []);
      })
      .catch((err) => {
        toast.error('Failed to load product for editing');
        navigate('/admin/products');
      })
      .finally(() => setIsLoading(false));
  }, [id, navigate]);

  const handleProductChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProductData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // 1. Update core product details
      await api.patch(`/admin/products/${id}`, {
        ...productData,
        basePrice: Number(productData.basePrice),
        weightGrams: productData.weightGrams ? Number(productData.weightGrams) : undefined,
      });

      // 2. Fire individual updates for variants (managing inventory)
      const variantPromises = variants.map(v => 
        api.patch(`/admin/products/${id}/variants/${v.id}`, {
          price: Number(v.price),
          stockQty: Number(v.stockQty),
          isActive: v.isActive
        })
      );
      
      await Promise.all(variantPromises);
      
      toast.success('Product updated successfully');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update product');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex items-center mb-8 border-b border-eva-outline-variant/30 pb-4">
        <Link to="/admin/products" className="text-eva-on-surface-variant hover:text-eva-primary transition-colors mr-4">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" /></svg>
        </Link>
        <h1 className="text-3xl font-serif text-eva-on-surface">Edit Product</h1>
      </div>

      <div className="bg-eva-surface-container-low p-4 text-sm font-sans text-eva-on-surface-variant border-l-4 border-eva-primary mb-8 tracking-wide">
        Editing Product ID: <span className="font-medium text-eva-on-surface">{id}</span>
      </div>

      <form onSubmit={handleSaveProduct} className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            
            {/* Core Details */}
            <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
              <h2 className="text-xl font-serif text-eva-on-surface mb-6">Core Details</h2>
              <div className="space-y-6 font-sans">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-eva-on-surface-variant mb-2">Product Name</label>
                    <input type="text" name="name" required value={productData.name} onChange={handleProductChange} className="w-full bg-transparent border-b border-eva-outline py-2 text-eva-on-surface focus:border-eva-primary outline-none" placeholder="Lumina Gold Ring" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-eva-on-surface-variant mb-2">Slug Component</label>
                    <input type="text" name="slug" required value={productData.slug} onChange={handleProductChange} className="w-full bg-transparent border-b border-eva-outline py-2 text-eva-on-surface focus:border-eva-primary outline-none" placeholder="lumina-gold-ring" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-eva-on-surface-variant mb-2">Description</label>
                  <textarea name="description" rows={4} value={productData.description} onChange={handleProductChange} className="w-full bg-transparent border border-eva-outline p-4 text-eva-on-surface focus:border-eva-primary outline-none resize-none" placeholder="Product details..." />
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-eva-on-surface-variant mb-2">Base Price (₹)</label>
                    <input type="number" name="basePrice" required value={productData.basePrice} onChange={handleProductChange} className="w-full bg-transparent border-b border-eva-outline py-2 text-eva-on-surface focus:border-eva-primary outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-eva-on-surface-variant mb-2">Material</label>
                    <input type="text" name="material" value={productData.material} onChange={handleProductChange} className="w-full bg-transparent border-b border-eva-outline py-2 text-eva-on-surface focus:border-eva-primary outline-none" placeholder="18k Gold" />
                  </div>
                  <div>
                     <label className="block text-xs uppercase tracking-widest text-eva-on-surface-variant mb-2">Weight (g)</label>
                    <input type="number" name="weightGrams" value={productData.weightGrams} onChange={handleProductChange} className="w-full bg-transparent border-b border-eva-outline py-2 text-eva-on-surface focus:border-eva-primary outline-none" />
                  </div>
                </div>

              </div>
            </section>

            {/* Inventory Management */}
            <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-xl font-serif text-eva-on-surface text-eva-error">Variant Inventory</h2>
              </div>
              
              {variants.length === 0 ? (
                <p className="text-sm text-eva-on-surface-variant font-sans italic">No variants available for this product.</p>
              ) : (
                <div className="space-y-4">
                  {variants.map((v, index) => (
                    <div key={v.id} className="border border-eva-outline-variant/30 p-4 font-sans text-sm space-y-4 bg-eva-surface-container-low/30">
                      <div className="flex justify-between items-end border-b border-eva-outline/20 pb-2 mb-2">
                        <span className="font-medium text-eva-on-surface font-serif">
                          {v.sku} <span className="text-eva-on-surface-variant font-sans text-xs ml-2">({v.metalColor || ''} {v.size ? `Size ${v.size}` : ''})</span>
                        </span>
                        
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <span className="text-xs uppercase tracking-widest text-eva-on-surface-variant">Active</span>
                          <input type="checkbox" checked={v.isActive} onChange={(e) => handleVariantChange(index, 'isActive', e.target.checked)} className="form-checkbox text-eva-primary border-eva-outline rounded-sm" />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-xs text-eva-on-surface-variant mb-1">Price (₹)</label>
                          <input type="number" value={v.price || ''} onChange={(e) => handleVariantChange(index, 'price', e.target.value)} className="w-full bg-transparent border-b border-eva-outline py-2 text-eva-on-surface focus:border-eva-primary outline-none" />
                        </div>
                        <div>
                           <label className="block text-xs text-eva-on-surface-variant mb-1">Stock Qty</label>
                          <input type="number" value={v.stockQty || 0} onChange={(e) => handleVariantChange(index, 'stockQty', e.target.value)} className="w-full bg-transparent border-b border-eva-outline py-2 text-eva-on-surface focus:border-eva-primary outline-none font-medium text-eva-primary" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            {/* Status */}
            <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
              <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Visibility</h2>
              <div className="space-y-6 font-sans text-sm">
                
                {categories.length > 0 && (
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-eva-on-surface-variant mb-2">Category Mapping</label>
                    <select name="categoryId" value={productData.categoryId} onChange={handleProductChange} className="w-full bg-transparent border-b border-eva-outline py-2 text-eva-on-surface focus:border-eva-primary outline-none">
                      <option value="" disabled>Select Category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="pt-2">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-eva-on-surface font-medium">Active (Visible)</span>
                    <input type="checkbox" name="isActive" checked={productData.isActive} onChange={handleProductChange} className="w-4 h-4 text-eva-primary border-eva-outline rounded" />
                  </label>
                </div>
                
                <div>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-eva-on-surface">Featured on Home</span>
                    <input type="checkbox" name="isFeatured" checked={productData.isFeatured} onChange={handleProductChange} className="w-4 h-4 text-eva-primary border-eva-outline rounded" />
                  </label>
                </div>
              </div>
            </section>
            
            <section className="bg-eva-surface-container-lowest p-6 shadow-sm border border-eva-error/20 flex flex-col items-center justify-center text-center">
               <svg className="w-8 h-8 text-eva-error mb-2 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
               <h3 className="font-serif text-lg text-eva-on-surface mb-1">Danger Zone</h3>
               <p className="text-xs text-eva-on-surface-variant mb-4 font-sans">Temporarily disabling a product hides it from the storefront instantly.</p>
            </section>
          </div>
        </div>

        <div className="flex justify-end gap-4 border-t border-eva-outline-variant/30 pt-6">
           <Link to="/admin/products" className="px-8 py-3 text-sm font-medium text-eva-on-surface border border-eva-outline/30 hover:bg-eva-surface-container-low transition-colors uppercase tracking-widest font-sans">
              Cancel
           </Link>
           <button type="submit" disabled={isSaving} className="px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm font-sans flex items-center">
              {isSaving ? 'Saving...' : 'Save Product & Inventory'}
           </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
