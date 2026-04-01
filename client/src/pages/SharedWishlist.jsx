import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../lib/api';

const SharedWishlist = () => {
  const { token } = useParams();
  
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSharedWishlist = async () => {
      try {
        const { data } = await api.get(`/wishlists/public/${token}`);
        setItems(data.data || []);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('This wishlist does not exist or the link has expired.');
        } else {
          setError('Failed to load this wishlist.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchSharedWishlist();
  }, [token]);

  const fmt = (n) => (n ? '₹' + Number(n).toLocaleString('en-IN') : 'N/A');

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 flex items-center justify-center bg-eva-surface">
        <div className="w-10 h-10 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto text-center bg-eva-surface cursor-default">
        <svg className="w-16 h-16 mx-auto text-eva-error mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h1 className="text-4xl font-serif text-eva-on-surface mb-4">Unavailable</h1>
        <p className="text-eva-on-surface-variant font-sans mb-8">{error}</p>
        <Link to="/shop" className="inline-block px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container uppercase tracking-widest hover:opacity-90 transition-opacity">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-eva-surface">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-serif text-eva-on-surface mb-4">Curated Wishlist</h1>
        <p className="text-eva-on-surface-variant font-serif italic text-lg opacity-80 max-w-2xl mx-auto">
          Someone has shared their selected collection of fine jewelry with you. Explore their exquisite taste below.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15 max-w-3xl mx-auto">
          <p className="text-eva-on-surface-variant font-sans">This wishlist is currently empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {items.map((item) => (
            <div key={item.productId} className="group relative bg-eva-surface-container-lowest p-4 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 transition-all duration-300 hover:outline-eva-primary/30">
              <Link to={`/product/${item.productId}`} className="block relative aspect-[4/5] bg-eva-surface-container-low mb-4 overflow-hidden">
                {item.primaryImage ? (
                  <img src={item.primaryImage} alt={item.name} className="object-cover w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-out" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-eva-on-surface-variant font-serif text-sm">No Image</div>
                )}
                
                {!item.inStock && (
                  <div className="absolute inset-x-0 bottom-0 bg-eva-surface-container-high/90 backdrop-blur-sm text-center py-2 text-xs font-sans font-medium text-eva-on-surface uppercase tracking-widest border-t border-eva-outline-variant">
                    Out of Stock
                  </div>
                )}
              </Link>

              <div className="space-y-4 pb-2 text-center">
                <div>
                  <Link to={`/product/${item.productId}`}>
                    <h3 className="text-eva-on-surface font-serif text-lg tracking-wide hover:text-eva-primary transition-colors truncate px-2" title={item.name}>{item.name}</h3>
                  </Link>
                  <p className="text-eva-on-surface-variant font-sans text-sm mt-1">{fmt(item.price)}</p>
                </div>

                <Link 
                  to={`/product/${item.productId}`}
                  className="inline-block w-full py-2.5 text-xs font-medium font-sans uppercase tracking-widest border border-eva-primary text-eva-primary hover:bg-eva-primary hover:text-eva-on-primary transition-colors text-center"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-20 text-center">
        <Link to="/shop" className="inline-block border-b border-eva-primary text-eva-primary hover:text-eva-primary-container pb-1 transition-colors uppercase tracking-widest text-sm font-medium font-sans">
          Explore the Collection
        </Link>
      </div>
    </div>
  );
};

export default SharedWishlist;
