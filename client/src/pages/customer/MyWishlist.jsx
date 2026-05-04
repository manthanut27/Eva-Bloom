import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import ProductCardSkeleton from '../../components/shared/ProductCardSkeleton';

const MyWishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get('/wishlists');
      setWishlistItems(data.data || []);
    } catch (error) {
      toast.error('Failed to load wishlist');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await api.delete(`/wishlists/${productId}`);
      setWishlistItems((prev) => prev.filter((item) => item.productId !== productId));
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error('Could not remove item');
    }
  };

  const handleShare = async () => {
    setIsSharing(true);
    try {
      const { data } = await api.post('/wishlists/share');
      const shareUrl = data.data.shareUrl;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Wishlist link copied to clipboard!');
    } catch (error) {
      if (error.response?.data?.error?.code === 'WISHLIST_EMPTY') {
        toast.error('Your wishlist is empty');
      } else {
        toast.error('Failed to generate share link');
      }
    } finally {
      setIsSharing(false);
    }
  };

  const fmt = (n) => (n ? '₹' + Number(n).toLocaleString('en-IN') : 'N/A');

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-eva-surface">
        <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
          <div>
            <div className="text-eva-on-surface-variant text-sm font-sans mb-2 inline-block">&larr; Back to Profile</div>
            <h1 className="text-4xl font-serif text-eva-on-surface">My Wishlist</h1>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-eva-surface">
      <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
        <div>
          <Link to="/account/profile" className="text-eva-on-surface-variant hover:text-eva-primary text-sm font-sans mb-2 inline-block transition-colors">
            &larr; Back to Profile
          </Link>
          <h1 className="text-4xl font-serif text-eva-on-surface">My Wishlist</h1>
        </div>
        <button 
          onClick={handleShare}
          disabled={isSharing || wishlistItems.length === 0}
          className="flex items-center text-sm font-sans font-medium text-eva-primary hover:text-eva-primary-container transition-colors disabled:opacity-50"
        >
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
          {isSharing ? 'Copying...' : 'Share Wishlist'}
        </button>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-20 bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15">
          <svg className="w-12 h-12 mx-auto text-eva-outline mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <h2 className="text-xl font-serif text-eva-on-surface mb-2">Your wishlist is empty</h2>
          <p className="text-eva-on-surface-variant font-sans text-sm mb-6">Save items you love and they'll show up here.</p>
          <Link to="/shop" className="inline-block px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container uppercase tracking-widest hover:opacity-90 transition-opacity">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {wishlistItems.map((item) => (
            <div key={item.productId} className="group relative bg-eva-surface-container-lowest p-4 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 hover:outline-eva-primary/30 transition-all duration-300">
              <button 
                onClick={() => handleRemove(item.productId)}
                className="absolute top-6 right-6 z-20 text-eva-on-surface-variant hover:text-eva-error transition-colors p-1 bg-eva-surface/90 rounded-full backdrop-blur-sm shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>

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

              <div className="space-y-4">
                <div>
                  <Link to={`/product/${item.productId}`}>
                    <h3 className="text-eva-on-surface font-serif text-lg tracking-wide group-hover:text-eva-primary transition-colors truncate">{item.name}</h3>
                  </Link>
                  <p className="text-eva-on-surface-variant font-sans text-sm mt-1">{fmt(item.price)}</p>
                </div>

                <div className="flex gap-2">
                  <button 
                     onClick={() => {
                        if (!item.inStock) {
                            navigate(`/product/${item.productId}`);
                        } else if (item.defaultVariantId) {
                            addToCart({
                                variantId: item.defaultVariantId,
                                name: item.name,
                                image: item.primaryImage,
                                priceNumber: item.price
                            });
                        } else {
                            navigate(`/product/${item.productId}`);
                        }
                     }}
                     disabled={!item.inStock}
                     className="flex-1 py-2 text-xs font-medium font-sans uppercase tracking-widest border border-eva-primary bg-eva-primary text-eva-on-primary hover:bg-[#3d5133] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                     {item.inStock ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                  <button 
                    onClick={() => navigate(`/product/${item.productId}`)}
                    className="py-2 px-3 text-xs font-medium font-sans border border-eva-outline-variant hover:border-eva-primary text-eva-on-surface-variant hover:text-eva-primary transition-colors flex items-center justify-center bg-transparent"
                    title="View Product Details"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyWishlist;
