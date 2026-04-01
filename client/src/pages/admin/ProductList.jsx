import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadProducts = () => {
    setIsLoading(true);
    api.get('/admin/products')
      .then(({ data }) => setProducts(data.data || []))
      .catch((err) => toast.error('Failed to load products'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This action will hide the product from customers.`)) return;
    
    try {
      await api.delete(`/admin/products/${id}`);
      toast.success('Product deleted successfully');
      loadProducts(); // refresh
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  const handleToggleActive = async (product) => {
    try {
      await api.patch(`/admin/products/${product.id}`, { isActive: !product.isActive });
      toast.success(product.isActive ? 'Product deactivated' : 'Product activated');
      setProducts(products.map(p => p.id === product.id ? { ...p, isActive: !p.isActive } : p));
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Products</h1>
        <Link to="/admin/products/new" className="px-6 py-2 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm">
          + Add Product
        </Link>
      </div>

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto min-h-[400px]">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center text-eva-on-surface-variant font-sans">
             <p className="mb-2">No products found.</p>
             <Link to="/admin/products/new" className="text-eva-primary hover:underline">Create your first product</Link>
          </div>
        ) : (
          <table className="w-full text-left font-sans text-sm whitespace-nowrap">
            <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
              <tr>
                <th className="font-medium p-4 pl-6">Product Name</th>
                <th className="font-medium p-4">Category</th>
                <th className="font-medium p-4">Base Price</th>
                <th className="font-medium p-4">Stock</th>
                <th className="font-medium p-4 text-center">Active</th>
                <th className="font-medium p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-eva-outline-variant/20">
              {products.map(product => (
                <tr key={product.id} className="hover:bg-eva-surface-container-low/50 transition-colors">
                  <td className="p-4 pl-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-eva-surface-container-low mr-4 overflow-hidden border border-eva-outline-variant/30">
                        {product.primaryImage ? (
                          <img src={product.primaryImage} alt={product.name} className="w-full h-full object-cover mix-blend-multiply" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-eva-on-surface-variant/30 text-xs text-center">No Img</div>
                        )}
                      </div>
                      <div>
                        <span className="font-medium text-eva-on-surface block">{product.name}</span>
                        <span className="text-xs text-eva-on-surface-variant">{product.variantsCount} Variant{product.variantsCount !== 1 && 's'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">{product.category?.name || 'Uncategorized'}</td>
                  <td className="p-4 text-eva-on-surface font-medium">{fmt(product.basePrice)}</td>
                  <td className="p-4">
                    <span className={`${product.totalStock === 0 ? 'text-eva-error font-medium' : 'text-eva-on-surface'}`}>
                      {product.totalStock} units
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => handleToggleActive(product)}
                      className={`w-10 h-5 rounded-full relative transition-colors ${product.isActive ? 'bg-eva-primary' : 'bg-eva-outline-variant/50'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${product.isActive ? 'translate-x-5' : 'translate-x-0'}`}></span>
                    </button>
                  </td>
                  <td className="p-4 pr-6 text-right space-x-3">
                    <Link to={`/admin/products/${product.id}/edit`} className="text-eva-primary hover:text-eva-primary-container transition-colors">Edit</Link>
                    <button onClick={() => handleDelete(product.id, product.name)} className="text-eva-on-surface-variant hover:text-eva-error transition-colors">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ProductList;
