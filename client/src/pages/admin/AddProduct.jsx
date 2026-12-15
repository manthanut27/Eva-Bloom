import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, Plus, Trash2 } from 'lucide-react';
import { AdminPageHeader } from './adminShared';

const AddProduct = () => {
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [variants, setVariants] = useState([
    { size: '', metal: '', price: '', stockQty: '' },
  ]);

  const addVariantRow = () => {
    setVariants((prev) => [
      ...prev,
      { size: '', metal: '', price: '', stockQty: '' },
    ]);
  };

  const removeVariantRow = (index) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const updateVariant = (index, field, value) => {
    setVariants((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <AdminPageHeader
        title="Add Product"
        subtitle="Create a new catalog item, set pricing, and define variants."
        backTo="/admin/products"
        backLabel="Back to Products"
      />

      <form className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <section className="eva-card p-6 sm:p-8">
              <h2 className="text-lg font-serif font-medium text-eva-on-surface mb-5 pb-3 border-b border-eva-outline-variant/60">
                Basic Information
              </h2>
              <div className="space-y-5 font-sans">
                <div>
                  <label htmlFor="name" className="eva-label">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    className="eva-input"
                    placeholder="e.g. Lumina Gold Ring"
                  />
                </div>

                <div>
                  <label htmlFor="description" className="eva-label">
                    Description *
                  </label>
                  <textarea
                    id="description"
                    rows={4}
                    required
                    className="eva-input resize-none"
                    placeholder="Describe materials, dimensions, and care notes..."
                  />
                </div>
              </div>
            </section>

            {/* Media */}
            <section className="eva-card p-6 sm:p-8">
              <h2 className="text-lg font-serif font-medium text-eva-on-surface mb-5 pb-3 border-b border-eva-outline-variant/60">
                Media Gallery
              </h2>
              <div className="border-2 border-dashed border-eva-outline-variant rounded p-10 text-center hover:bg-eva-surface-container-low/60 transition-colors cursor-pointer group">
                <div className="w-11 h-11 mx-auto bg-eva-surface-container-low border border-eva-outline-variant/60 rounded-full flex items-center justify-center mb-3 group-hover:border-eva-primary/40 transition-colors">
                  <Upload className="w-5 h-5 text-eva-on-surface-variant group-hover:text-eva-primary transition-colors" />
                </div>
                <p className="text-eva-on-surface font-medium text-sm mb-1">
                  Click to upload or drag files here
                </p>
                <p className="text-eva-on-surface-variant text-xs">
                  JPG or WebP, up to 10 images
                </p>
              </div>
            </section>

            {/* Variants */}
            <section className="eva-card p-6 sm:p-8">
              <div className="flex justify-between items-center mb-5 pb-3 border-b border-eva-outline-variant/60">
                <h2 className="text-lg font-serif font-medium text-eva-on-surface">
                  Variants (SKUs)
                </h2>
                <button
                  type="button"
                  onClick={addVariantRow}
                  className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-eva-primary hover:text-eva-primary-hover cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Variant
                </button>
              </div>

              <div className="space-y-4">
                {variants.map((variant, idx) => (
                  <div
                    key={idx}
                    className="border border-eva-outline-variant/60 rounded p-4 bg-eva-surface-container-low/40"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="eva-eyebrow text-eva-on-surface-variant">
                        Variant {idx + 1}
                      </span>
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariantRow(idx)}
                          aria-label={`Remove variant ${idx + 1}`}
                          className="text-xs text-eva-on-surface-variant hover:text-eva-error inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-sans text-sm">
                      <div>
                        <label className="eva-label">Size</label>
                        <input
                          type="text"
                          value={variant.size}
                          onChange={(e) =>
                            updateVariant(idx, 'size', e.target.value)
                          }
                          placeholder="e.g. 6"
                          className="eva-input py-2"
                        />
                      </div>
                      <div>
                        <label className="eva-label">Metal</label>
                        <input
                          type="text"
                          value={variant.metal}
                          onChange={(e) =>
                            updateVariant(idx, 'metal', e.target.value)
                          }
                          placeholder="e.g. Gold"
                          className="eva-input py-2"
                        />
                      </div>
                      <div>
                        <label className="eva-label">Price (₹)</label>
                        <input
                          type="number"
                          value={variant.price}
                          onChange={(e) =>
                            updateVariant(idx, 'price', e.target.value)
                          }
                          placeholder="0"
                          className="eva-input py-2 eva-tabular"
                        />
                      </div>
                      <div>
                        <label className="eva-label">Stock Qty</label>
                        <input
                          type="number"
                          value={variant.stockQty}
                          onChange={(e) =>
                            updateVariant(idx, 'stockQty', e.target.value)
                          }
                          placeholder="0"
                          className="eva-input py-2 eva-tabular"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            <section className="eva-card p-6">
              <h2 className="text-lg font-serif font-medium text-eva-on-surface mb-5 pb-3 border-b border-eva-outline-variant/60">
                Organization
              </h2>
              <div className="space-y-5 font-sans">
                <div>
                  <label htmlFor="category" className="eva-label">
                    Category
                  </label>
                  <select id="category" defaultValue="" className="eva-select">
                    <option value="" disabled>
                      Select category
                    </option>
                    <option value="rings">Rings</option>
                    <option value="necklaces">Necklaces</option>
                    <option value="earrings">Earrings</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="material" className="eva-label">
                    Material *
                  </label>
                  <input
                    id="material"
                    type="text"
                    required
                    className="eva-input"
                    placeholder="e.g. 18k Gold"
                  />
                </div>
                <div>
                  <label htmlFor="weight" className="eva-label">
                    Weight (g) *
                  </label>
                  <input
                    id="weight"
                    type="number"
                    required
                    className="eva-input eva-tabular"
                    placeholder="0.0"
                  />
                </div>
              </div>
            </section>

            <section className="eva-card p-6">
              <h2 className="text-lg font-serif font-medium text-eva-on-surface mb-5 pb-3 border-b border-eva-outline-variant/60">
                Visibility
              </h2>
              <div className="space-y-4 font-sans text-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-eva-on-surface font-medium block">
                      Active in Store
                    </span>
                    <span className="text-xs text-eva-on-surface-variant">
                      Show product to customers
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isActive}
                    onClick={() => setIsActive((v) => !v)}
                    className={`w-10 h-5 rounded-full relative transition-colors inline-flex items-center cursor-pointer ${
                      isActive ? 'bg-eva-primary' : 'bg-eva-outline-variant'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 bg-white rounded-full shadow-xs transition-transform ${
                        isActive ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-eva-outline-variant/40">
                  <div>
                    <span className="text-eva-on-surface font-medium block">
                      Featured on Home
                    </span>
                    <span className="text-xs text-eva-on-surface-variant">
                      Highlight on storefront landing page
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isFeatured}
                    onClick={() => setIsFeatured((v) => !v)}
                    className={`w-10 h-5 rounded-full relative transition-colors inline-flex items-center cursor-pointer ${
                      isFeatured ? 'bg-eva-primary' : 'bg-eva-outline-variant'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 bg-white rounded-full shadow-xs transition-transform ${
                        isFeatured ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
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
            Discard
          </Link>
          <button
            type="submit"
            className="eva-btn-primary text-xs uppercase tracking-wider px-6 py-3"
          >
            Save Product
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
