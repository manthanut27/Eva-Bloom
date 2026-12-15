import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Plus, Search, Package, Pencil, Trash2 } from 'lucide-react';
import {
  AdminPageHeader,
  AdminTableSkeleton,
  AdminEmptyState,
} from './adminShared';
import { formatINR } from './adminUtils';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadProducts = () => {
    setIsLoading(true);
    api
      .get('/admin/products')
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => toast.error('Could not load products'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    api
      .get('/admin/products')
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => toast.error('Could not load products'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleDelete = async (id, name) => {
    if (
      !window.confirm(
        `Delete "${name}"? Customers will no longer see this product in the store.`
      )
    )
      return;

    try {
      await api.delete(`/admin/products/${id}`);
      toast.success('Product deleted');
      loadProducts();
    } catch {
      toast.error('Could not delete product');
    }
  };

  const handleToggleActive = async (product) => {
    try {
      await api.patch(`/admin/products/${product.id}`, {
        isActive: !product.isActive,
      });
      toast.success(product.isActive ? 'Product hidden' : 'Product published');
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, isActive: !p.isActive } : p
        )
      );
    } catch {
      toast.error('Could not update status');
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q)
    );
  }, [products, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        title="Products"
        subtitle="Manage catalog items, pricing, stock levels, and visibility."
        badge={
          !isLoading && (
            <span className="eva-badge eva-badge-neutral eva-tabular">
              {products.length} total
            </span>
          )
        }
        actions={
          <>
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 text-eva-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter by name or category"
                aria-label="Filter products"
                className="eva-input pl-9 py-2 text-sm"
              />
            </div>
            <Link
              to="/admin/products/new"
              className="eva-btn-primary text-xs uppercase tracking-wider px-4 py-2.5 inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </Link>
          </>
        }
      />

      <div className="eva-card overflow-hidden">
        {isLoading ? (
          <AdminTableSkeleton rows={6} />
        ) : products.length === 0 ? (
          <AdminEmptyState
            icon={Package}
            title="No products yet"
            description="Add your first product to start building the catalog."
            action={
              <Link
                to="/admin/products/new"
                className="eva-btn-primary text-xs uppercase tracking-wider px-5 py-2.5 inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Product
              </Link>
            }
          />
        ) : filteredProducts.length === 0 ? (
          <AdminEmptyState
            icon={Search}
            title="No matching products"
            description={`No products matched "${searchTerm}".`}
            action={
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="eva-btn-secondary text-xs uppercase tracking-wider px-4 py-2"
              >
                Clear filter
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm whitespace-nowrap">
              <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/60">
                <tr>
                  <th className="font-medium py-3.5 px-4 pl-6 text-xs uppercase tracking-wider">
                    Product
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider">
                    Category
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider">
                    Base Price
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider text-center">
                    Visible
                  </th>
                  <th className="font-medium py-3.5 px-4 pr-6 text-xs uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-eva-outline-variant/40">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-eva-surface-container-low/50 transition-colors"
                  >
                    <td className="py-3.5 px-4 pl-6">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded bg-eva-surface-container-low border border-eva-outline-variant/60 overflow-hidden shrink-0">
                          {product.primaryImage ? (
                            <img
                              src={product.primaryImage}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-eva-on-surface-variant/50 text-[10px]">
                              No img
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            className="font-medium text-eva-on-surface hover:text-eva-primary transition-colors block truncate max-w-[240px]"
                          >
                            {product.name}
                          </Link>
                          <span className="text-xs text-eva-on-surface-variant eva-tabular">
                            {product.variantsCount} variant
                            {product.variantsCount !== 1 && 's'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-eva-on-surface-variant">
                      {product.category?.name || 'Uncategorized'}
                    </td>

                    <td className="py-3.5 px-4 text-eva-on-surface font-medium eva-tabular">
                      {formatINR(product.basePrice)}
                    </td>

                    <td className="py-3.5 px-4 eva-tabular">
                      {product.totalStock === 0 ? (
                        <span className="eva-badge eva-badge-error">Out of stock</span>
                      ) : product.totalStock <= 5 ? (
                        <span className="eva-badge eva-badge-amber">
                          {product.totalStock} left
                        </span>
                      ) : (
                        <span className="text-eva-on-surface">
                          {product.totalStock} units
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={product.isActive}
                        aria-label={`Toggle visibility for ${product.name}`}
                        onClick={() => handleToggleActive(product)}
                        className={`w-10 h-5 rounded-full relative transition-colors inline-flex items-center cursor-pointer ${
                          product.isActive
                            ? 'bg-eva-primary'
                            : 'bg-eva-outline-variant'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 bg-white rounded-full shadow-xs transition-transform ${
                            product.isActive ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </td>

                    <td className="py-3.5 px-4 pr-6 text-right">
                      <div className="inline-flex items-center gap-3">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-eva-primary hover:text-eva-primary-hover transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id, product.name)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-eva-on-surface-variant hover:text-eva-error transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;
