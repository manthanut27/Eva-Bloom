import { Link } from 'react-router-dom';


const products = [
  { id: '101', name: 'Lumina Gold Ring', category: 'Rings', price: '₹ 45,000', variants: 3, totalStock: 15, active: true },
  { id: '102', name: 'Eternity Diamond Necklace', category: 'Necklaces', price: '₹ 1,20,000', variants: 2, totalStock: 8, active: true },
  { id: '103', name: 'Aura Pearl Earrings', category: 'Earrings', price: '₹ 32,500', variants: 1, totalStock: 0, active: false },
];

const ProductList = () => {
  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Products</h1>
        <Link to="/admin/products/new" className="px-6 py-2 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm">
          + Add Product
        </Link>
      </div>

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto">
        <table className="w-full text-left font-sans text-sm whitespace-nowrap">
          <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
            <tr>
              <th className="font-medium p-4 pl-6 cursor-pointer hover:text-eva-primary transition-colors">Product Name &darr;</th>
              <th className="font-medium p-4 cursor-pointer hover:text-eva-primary transition-colors">Category</th>
              <th className="font-medium p-4 cursor-pointer hover:text-eva-primary transition-colors">Price</th>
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
                    <div className="w-10 h-10 bg-eva-surface-container-low mr-4"></div>
                    <div>
                      <span className="font-medium text-eva-on-surface block">{product.name}</span>
                      <span className="text-xs text-eva-on-surface-variant">{product.variants} Variants</span>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-eva-on-surface-variant">{product.category}</td>
                <td className="p-4 text-eva-on-surface">{product.price}</td>
                <td className="p-4">
                  <span className={`${product.totalStock === 0 ? 'text-eva-error font-medium' : 'text-eva-on-surface'}`}>
                    {product.totalStock} units
                  </span>
                </td>
                <td className="p-4 text-center">
                  <button className={`w-10 h-5 rounded-full relative transition-colors ${product.active ? 'bg-eva-primary' : 'bg-eva-outline-variant/50'}`}>
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${product.active ? 'translate-x-5' : 'translate-x-0'}`}></span>
                  </button>
                </td>
                <td className="p-4 pr-6 text-right space-x-3">
                  <Link to={`/admin/products/${product.id}/edit`} className="text-eva-primary hover:text-eva-primary-container transition-colors">Edit</Link>
                  <button className="text-eva-on-surface-variant hover:text-eva-error transition-colors">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductList;
