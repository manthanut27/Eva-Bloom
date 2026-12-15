import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { AlertTriangle } from 'lucide-react';
import { AdminPageHeader, AdminTableSkeleton } from './adminShared';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  const [productData, setProductData] = useState({
    name: '',
    slug: '',
    description: '',
    categoryId: '',
    basePrice: '',
    material: '',
    weightGrams: '',
    isActive: true,
    isFeatured: false,
  });

  const [variants, setVariants] = useState([]);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => {});

    api
      .get(`/admin/products/${id}`)
      .then(({ data }) => {
        const p = data.data;
        setProductData({
          name: p.name || '',
          slug: p.slug || '',
          description: p.description || '',
          categoryId: p.categoryId || p.category?.id || '',
          basePrice: p.basePrice || '',
          material: p.material || '',
          weightGrams: p.weightGrams || '',
          isActive: p.isActive,
          isFeatured: p.isFeatured,
        });
        setVariants(p.variants || []);
      })
      .catch(() => {
        toast.error('Could not load product');
        navigate('/admin/products');
      })
      .finally(() => setIsLoading(false));
  }, [id, navigate]);

  const handleProductChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProductData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleVariantChange = (index, field, value) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      await api.patch(`/admin/products/${id}`, {
        ...productData,
        basePrice: Number(productData.basePrice),
        weightGrams: productData.weightGrams
          ? Number(productData.weightGrams)
          : undefined,
      });

      const variantPromises = variants.map((v) =>
        api.patch(`/admin/products/${id}/variants/${v.id}`, {
          price: Number(v.price),
          stockQty: Number(v.stockQty),
          isActive: v.isActive,
        })
      );

      await Promise.all(variantPromises);

      toast.success('Product updated');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update product');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto pb-12">
        <AdminPageHeader
          title="Edit Product"
          backTo="/admin/products"
          backLabel="Back to Products"
        />
        <div className="eva-card">
          <AdminTableSkeleton rows={5} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <AdminPageHeader
        title="Edit Product"
        subtitle={`Product ID: ${id}`}
        backTo="/admin/products"
        backLabel="Back to Products"
        badge={
          <span
            className={`eva-badge ${
              productData.isActive ? 'eva-badge-sage' : 'eva-badge-neutral'
            }`}
          >
            {productData.isActive ? 'Active' : 'Hidden'}
          </span>
        }
      />

      <form onSubmit={handleSaveProduct} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Core Details */}
            <section className="eva-card p-6 sm:p-8">
              <h2 className="text-lg font-serif font-medium text-eva-on-surface mb-5 pb-3 border-b border-eva-outline-variant/60">
                Core Details
              </h2>
              <div className="space-y-5 font-sans">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="edit-name" className="eva-label">
                      Product Name *
                    </label>
                    <input
                      id="edit-name"
                      type="text"
                      name="name"
                      required
                      value={productData.name}
                      onChange={handleProductChange}
                      className="eva-input"
                      placeholder="Lumina Gold Ring"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-slug" className="eva-label">
                      URL Slug *
                    </label>
                    <input
                      id="edit-slug"
                      type="text"
                      name="slug"
                      required
                      value={productData.slug}
                      onChange={handleProductChange}
                      className="eva-input"
                      placeholder="lumina-gold-ring"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-description" className="eva-label">
                    Description
                  </label>
                  <textarea
                    id="edit-description"
                    name="description"
                    rows={4}
                    value={productData.description}
                    onChange={handleProductChange}
                    className="eva-input resize-none"
                    placeholder="Product details..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="edit-basePrice" className="eva-label">
                      Base Price (₹) *
                    </label>
                    <input
                      id="edit-basePrice"
                      type="number"
                      name="basePrice"
                      required
                      value={productData.basePrice}
                      onChange={handleProductChange}
                      className="eva-input eva-tabular"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-material" className="eva-label">
                      Material
                    </label>
                    <input
                      id="edit-material"
                      type="text"
                      name="material"
                      value={productData.material}
                      onChange={handleProductChange}
                      className="eva-input"
                      placeholder="18k Gold"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-weight" className="eva-label">
                      Weight (g)
                    </label>
                    <input
                      id="edit-weight"
                      type="number"
                      name="weightGrams"
                      value={productData.weightGrams}
                      onChange={handleProductChange}
                      className="eva-input eva-tabular"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Variant Inventory */}
            <section className="eva-card p-6 sm:p-8">
              <div className="flex justify-between items-center mb-5 pb-3 border-b border-eva-outline-variant/60">
                <h2 className="text-lg font-serif font-medium text-eva-on-surface">
                  Variant Inventory
                </h2>
                <span className="text-xs text-eva-on-surface-variant eva-tabular">
                  {variants.length} SKU{variants.length !== 1 && 's'}
                </span>
              </div>

              {variants.length === 0 ? (
                <p className="text-sm text-eva-on-surface-variant font-sans">
                  No variants configured for this product.
                </p>
              ) : (
                <div className="space-y-4">
                  {variants.map((v, index) => (
                    <div
                      key={v.id}
                      className="border border-eva-outline-variant/60 rounded p-4 font-sans text-sm space-y-4 bg-eva-surface-container-low/40"
                    >
                      <div className="flex flex-wrap justify-between items-center gap-2 pb-2.5 border-b border-eva-outline-variant/50">
                        <div className="min-w-0">
                          <span className="font-medium text-eva-on-surface">
                            {v.sku}
                          </span>
                          {(v.metalColor || v.size) && (
                            <span className="text-eva-on-surface-variant text-xs ml-2">
                              {v.metalColor || ''}
                              {v.size ? ` · Size ${v.size}` : ''}
                            </span>
                          )}
                        </div>

                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <span className="text-xs uppercase tracking-wider text-eva-on-surface-variant">
                            Active
                          </span>
                          <input
                            type="checkbox"
                            checked={v.isActive}
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                'isActive',
                                e.target.checked
                              )
                            }
                            className="w-4 h-4 accent-eva-primary rounded cursor-pointer"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="eva-label">Price (₹)</label>
                          <input
                            type="number"
                            value={v.price || ''}
                            onChange={(e) =>
                              handleVariantChange(index, 'price', e.target.value)
                            }
                            className="eva-input py-2 eva-tabular"
                          />
                        </div>
                        <div>
                          <label className="eva-label">Stock Qty</label>
                          <input
                            type="number"
                            value={v.stockQty ?? 0}
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                'stockQty',
                                e.target.value
                              )
                            }
                            className="eva-input py-2 eva-tabular font-medium text-eva-primary"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            <section className="eva-card p-6">
              <h2 className="text-lg font-serif font-medium text-eva-on-surface mb-5 pb-3 border-b border-eva-outline-variant/60">
                Visibility
              </h2>
              <div className="space-y-5 font-sans text-sm">
                {categories.length > 0 && (
                  <div>
                    <label htmlFor="edit-category" className="eva-label">
                      Category
                    </label>
                    <select
                      id="edit-category"
                      name="categoryId"
                      value={productData.categoryId}
                      onChange={handleProductChange}
                      className="eva-select"
                    >
                      <option value="" disabled>
                        Select category
                      </option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <label className="flex items-center justify-between cursor-pointer pt-1">
                  <div>
                    <span className="text-eva-on-surface font-medium block">
                      Active (Visible)
                    </span>
                    <span className="text-xs text-eva-on-surface-variant">
                      Listed in storefront catalog
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={productData.isActive}
                    onChange={handleProductChange}
                    className="w-4 h-4 accent-eva-primary rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer pt-3 border-t border-eva-outline-variant/40">
                  <div>
                    <span className="text-eva-on-surface font-medium block">
                      Featured on Home
                    </span>
                    <span className="text-xs text-eva-on-surface-variant">
                      Show in homepage showcase
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={productData.isFeatured}
                    onChange={handleProductChange}
                    className="w-4 h-4 accent-eva-primary rounded cursor-pointer"
                  />
                </label>
              </div>
            </section>

            <section className="eva-card p-5 border-eva-error/25 bg-eva-error-soft/30">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-eva-error shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif text-base font-medium text-eva-on-surface mb-1">
                    Visibility Notice
                  </h3>
                  <p className="text-xs text-eva-on-surface-variant font-sans leading-relaxed">
                    Unchecking Active hides this product from the storefront immediately.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-eva-outline-variant/60 pt-6">
          <Link
            to="/admin/products"
            className="eva-btn-secondary text-xs uppercase tracking-wider px-6 py-3 text-center"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="eva-btn-primary text-xs uppercase tracking-wider px-6 py-3 disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
