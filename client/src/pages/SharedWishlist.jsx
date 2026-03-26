import React from 'react';
import { Link, useParams } from 'react-router-dom';

const wishlistItems = [
  { id: 1, name: 'Lumina Gold Ring', price: '₹ 45,000', image: 'https://images.unsplash.com/photo-1605100804763-247f67b254a4?auto=format&fit=crop&q=80&w=400', inStock: true },
  { id: 2, name: 'Eternity Diamond Necklace', price: '₹ 1,20,000', image: 'https://images.unsplash.com/photo-1599643478512-32b0dd821422?auto=format&fit=crop&q=80&w=400', inStock: false },
];

const SharedWishlist = () => {
  const { token } = useParams();

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-eva-surface">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-serif text-eva-on-surface mb-4">Jane's Wishlist</h1>
        <p className="text-eva-on-surface-variant font-serif italic">A curated collection of fine jewelry.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {wishlistItems.map((item) => (
          <div key={item.id} className="group relative bg-eva-surface-container-lowest p-4 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <Link to={`/product/${item.id}`} className="block relative aspect-[4/5] bg-eva-surface-container-low mb-4 overflow-hidden">
              <img src={item.image} alt={item.name} className="object-cover w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-out" />
              
              {!item.inStock && (
                <div className="absolute inset-x-0 bottom-0 bg-eva-surface-container-high/90 backdrop-blur-sm text-center py-2 text-xs font-sans font-medium text-eva-on-surface uppercase tracking-widest border-t border-eva-outline-variant">
                  Out of Stock
                </div>
              )}
            </Link>

            <div className="space-y-2 text-center pb-2">
              <Link to={`/product/\${item.id}`}>
                <h3 className="text-eva-on-surface font-serif text-lg tracking-wide hover:text-eva-primary transition-colors">{item.name}</h3>
              </Link>
              <p className="text-eva-on-surface-variant font-sans text-sm">{item.price}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-20 text-center">
         <Link to="/shop" className="inline-block border-b border-eva-primary text-eva-primary hover:text-eva-primary-container pb-1 transition-colors uppercase tracking-widest text-sm font-medium font-sans">
            Explore the Collection
          </Link>
      </div>
    </div>
  );
};

export default SharedWishlist;
