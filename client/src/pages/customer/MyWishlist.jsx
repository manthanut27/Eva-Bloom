import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Heart, Loader2, Share2, ShoppingBag, X } from 'lucide-react';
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
    } catch {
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
    } catch {
      toast.error('Could not remove item');
    }
  };

  const handleShare = async () => {
    setIsSharing(true);
    try {
      const { data } = await api.post('/wishlists/share');
      const shareUrl = data.data.shareUrl;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Wishlist link copied to clipboard');
    } catch (error) {
      if (error.response?.data?.error?.code === 'WISHLIST_EMPTY') {
        toast.error('Your wishlist is empty');
      } else {
        toast.error('Failed to create share link');
      }
    } finally {
      setIsSharing(false);
    }
  };

  const fmt = (n) => (n ? '₹' + Number(n).toLocaleString('en-IN') : 'N/A');

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
        <div className="eva-container">
          <div className="mb-8 pb-5 border-b border-eva-outline-variant/60">
            <span className="text-xs text-eva-on-surface-variant inline-block mb-2">
              &larr; Back to account
            </span>
            <h1 className="eva-h1">Wishlist</h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
      <div className="eva-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-eva-outline-variant/60">
          <div>
            <Link
              to="/account/profile"
              className="text-xs font-medium text-eva-on-surface-variant hover:text-eva-primary transition-colors inline-block mb-2"
            >
              &larr; Back to account
            </Link>
            <h1 className="eva-h1">Wishlist</h1>
            <p className="text-sm text-eva-on-surface-variant mt-1 eva-tabular">
              {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
            </p>
          </div>

          <button
            type="button"
            onClick={handleShare}
            disabled={isSharing || wishlistItems.length === 0}
            className="eva-btn-secondary py-2 px-4 text-xs self-start sm:self-auto"
          >
            {isSharing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
            {isSharing ? 'Copying link…' : 'Share wishlist'}
          </button>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="eva-card p-12 sm:p-16 text-center max-w-xl mx-auto">
            <Heart className="w-10 h-10 mx-auto text-eva-outline/60 mb-4" strokeWidth={1.25} />
            <h2 className="eva-h3 mb-2">Your wishlist is empty</h2>
            <p className="text-sm text-eva-on-surface-variant mb-6">
              Save items you want to revisit and they will appear here.
            </p>
            <Link to="/shop" className="eva-btn-primary">
              <ShoppingBag className="w-4 h-4" />
              Browse the shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistItems.map((item) => (
              <div key={item.productId} className="eva-card-interactive group relative p-4 flex flex-col">
                <button
                  type="button"
                  onClick={() => handleRemove(item.productId)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  className="absolute top-6 right-6 z-20 p-1.5 rounded-full bg-eva-surface-lowest/90 text-eva-on-surface-variant hover:text-eva-error border border-eva-outline-variant/50 shadow-xs transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                <Link
                  to={`/product/${item.productId}`}
                  className="block relative aspect-[4/5] rounded-lg bg-eva-surface-low mb-4 overflow-hidden"
                >
                  {item.primaryImage ? (
                    <img
                      src={item.primaryImage}
                      alt={item.name}
                      className="object-cover w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-eva-on-surface-variant font-serif text-sm">
                      No image
                    </div>
                  )}

                  {!item.inStock && (
                    <div className="absolute inset-x-0 bottom-0 bg-eva-surface-lowest/90 backdrop-blur-xs text-center py-2 text-xs font-medium text-eva-on-surface-variant uppercase tracking-wider border-t border-eva-outline-variant/60">
                      Out of stock
                    </div>
                  )}
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <Link to={`/product/${item.productId}`}>
                      <h2 className="font-serif text-lg font-medium text-eva-on-surface group-hover:text-eva-primary transition-colors truncate">
                        {item.name}
                      </h2>
                    </Link>
                    <p className="text-eva-on-surface-variant text-sm mt-0.5 eva-tabular">
                      {fmt(item.price)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!item.inStock) {
                          navigate(`/product/${item.productId}`);
                        } else if (item.defaultVariantId) {
                          addToCart({
                            variantId: item.defaultVariantId,
                            name: item.name,
                            image: item.primaryImage,
                            priceNumber: item.price,
                          });
                        } else {
                          navigate(`/product/${item.productId}`);
                        }
                      }}
                      disabled={!item.inStock}
                      className="eva-btn-primary flex-1 py-2 px-3 text-xs"
                    >
                      {item.inStock ? 'Add to bag' : 'Out of stock'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${item.productId}`)}
                      className="eva-btn-secondary py-2 px-3"
                      aria-label={`View ${item.name}`}
                      title="View product"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyWishlist;
