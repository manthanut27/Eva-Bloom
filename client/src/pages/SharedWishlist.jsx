import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import ProductCardSkeleton from '../components/shared/ProductCardSkeleton';

const SharedWishlist = () => {
  const { token } = useParams();

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchSharedWishlist = async () => {
      try {
        const { data } = await api.get(`/wishlists/public/${token}`);
        if (active) setItems(data.data || []);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 404) {
          setError('This wishlist link does not exist or has expired.');
        } else {
          setError('Could not load this wishlist right now.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchSharedWishlist();
    return () => {
      active = false;
    };
  }, [token]);

  const fmt = (n) => (n ? '₹' + Number(n).toLocaleString('en-IN') : '—');

  if (isLoading) {
    return (
      <div className="bg-eva-surface min-h-screen pt-24 sm:pt-28 pb-20">
        <div className="eva-container">
          <div className="max-w-xl mx-auto text-center mb-12 space-y-3">
            <div className="eva-skeleton h-3 w-28 mx-auto" />
            <div className="eva-skeleton h-9 w-64 mx-auto" />
            <div className="eva-skeleton h-4 w-80 mx-auto" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {[...Array(4)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-eva-surface min-h-[75vh] pt-28 pb-20 px-4 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-eva-error-soft text-eva-error flex items-center justify-center mb-5">
          <AlertCircle className="w-6 h-6" strokeWidth={1.6} />
        </div>
        <h1 className="eva-h1 mb-2">Wishlist not found</h1>
        <p className="text-eva-on-surface-variant text-sm sm:text-base max-w-md mb-7">
          {error}
        </p>
        <Link to="/shop" className="eva-btn-primary px-7 py-3">
          Return to shop
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-eva-surface min-h-screen pt-24 sm:pt-28 pb-16">
      <div className="eva-container">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="eva-eyebrow text-eva-primary mb-2">Shared List</p>
          <h1 className="eva-h1 mb-3">Saved pieces</h1>
          <p className="text-eva-on-surface-variant text-sm sm:text-base">
            Pieces saved and shared with you from Eva Bloom.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="eva-card text-center py-16 px-6 max-w-lg mx-auto">
            <p className="text-eva-on-surface-variant text-sm mb-5">
              This wishlist has no items yet.
            </p>
            <Link to="/shop" className="eva-btn-secondary">
              Browse all jewelry
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
            {items.map((item) => {
              const productHref = `/product/${item.slug || item.productId}`;
              return (
                <div key={item.productId} className="eva-card-interactive p-3.5 flex flex-col justify-between group">
                  <div>
                    <Link
                      to={productHref}
                      className="block relative aspect-[4/5] bg-eva-surface-low rounded-lg mb-4 overflow-hidden"
                    >
                      {item.primaryImage ? (
                        <img
                          src={item.primaryImage}
                          alt={item.name}
                          className="object-cover w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-eva-on-surface-variant text-xs">
                          No photo
                        </div>
                      )}

                      {!item.inStock && (
                        <span className="eva-badge eva-badge-neutral absolute bottom-3 left-3 backdrop-blur-sm">
                          Out of stock
                        </span>
                      )}
                    </Link>

                    <div className="px-1 mb-4">
                      <Link to={productHref}>
                        <h2
                          className="font-serif text-lg font-medium text-eva-on-surface hover:text-eva-primary transition-colors truncate"
                          title={item.name}
                        >
                          {item.name}
                        </h2>
                      </Link>
                      <p className="text-sm text-eva-on-surface-variant eva-tabular mt-0.5">
                        {fmt(item.price)}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={productHref}
                    className="eva-btn-secondary w-full py-2 text-xs uppercase tracking-[0.12em]"
                  >
                    View piece
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-14 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-eva-primary hover:text-eva-primary-hover transition-colors"
          >
            <span>Browse all jewelry</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SharedWishlist;
