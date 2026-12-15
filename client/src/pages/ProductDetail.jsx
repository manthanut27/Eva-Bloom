import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Heart, Truck, ShieldCheck, RotateCcw, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { Skeleton } from '@/components/ui/skeleton';
import StockBadge from '../components/StockBadge';
import StarRating from '../components/StarRating';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const ProductDetail = () => {
  const { id: slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isWishlistBusy, setIsWishlistBusy] = useState(false);
  const [isAddingToBag, setIsAddingToBag] = useState(false);

  // Selected variant state
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMetal, setSelectedMetal] = useState('');

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setIsLoading(true);
    setActiveImage(0);

    Promise.all([
      api.get(`/products/${slug}`),
      api.get(`/reviews/${slug}`).catch(() => ({ data: { data: [] } })),
    ])
      .then(([prodRes, revRes]) => {
        if (!active) return;
        const p = prodRes.data.data;
        setProduct(p);
        setReviews(revRes.data.data || []);

        const firstVariant = p.variants?.[0];
        if (firstVariant) {
          setSelectedMetal(firstVariant.metalColor ?? '');
          setSelectedSize(firstVariant.size ?? '');
        }
      })
      .catch(() => {
        if (!active) return;
        toast.error('Product not found');
        navigate('/shop');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, navigate]);

  // Check if product is in user's wishlist when signed in
  useEffect(() => {
    if (!isAuthenticated || !product?.id) {
      setIsWishlisted(false);
      return;
    }
    let active = true;
    api
      .get('/wishlists')
      .then(({ data }) => {
        if (!active) return;
        const list = data.data || [];
        setIsWishlisted(list.some((item) => item.productId === product.id));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated, product?.id]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / reviews.length;
  }, [reviews]);

  if (isLoading) {
    return (
      <div className="bg-eva-surface min-h-screen pt-24 sm:pt-28 pb-14">
        <div className="eva-container">
          <Skeleton className="h-4 w-56 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <Skeleton className="aspect-[4/5] w-full rounded-xl" />
              <div className="flex gap-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-16 rounded-lg" />
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 space-y-5 pt-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-7 w-28" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const variants = product.variants || [];
  const matchedVariant =
    variants.find((v) => v.size === selectedSize && v.metalColor === selectedMetal) ||
    variants.find((v) => v.size === selectedSize) ||
    variants.find((v) => v.metalColor === selectedMetal) ||
    variants[0];

  const metalColors = [...new Set(variants.map((v) => v.metalColor).filter(Boolean))];
  const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))];

  const images = product.images?.length
    ? product.images.map((img) => img.url)
    : ['https://images.unsplash.com/photo-1599643478514-4a4e06263f17?auto=format&fit=crop&w=800&q=80'];

  const displayPrice = matchedVariant?.price ?? product.basePrice;
  const comparePrice = matchedVariant?.comparePrice;
  const stockQty = matchedVariant?.stockQty ?? 0;
  const inStock = stockQty > 0;
  const stockStatus = !inStock ? 'OUT_OF_STOCK' : stockQty <= 3 ? 'LOW_STOCK' : 'IN_STOCK';

  const handleAddToCart = async () => {
    if (sizes.length > 0 && !selectedSize) {
      toast.error('Please select a size');
      return;
    }
    if (!matchedVariant) {
      toast.error('No variant available for this selection');
      return;
    }
    if (!inStock) {
      toast.error('This variant is out of stock');
      return;
    }
    setIsAddingToBag(true);
    try {
      await addToCart({
        variantId: matchedVariant.id,
        name: product.name,
        variant: [matchedVariant.metalColor, matchedVariant.size ? `Size ${matchedVariant.size}` : null]
          .filter(Boolean)
          .join(', '),
        image: images[0],
        priceNumber: displayPrice,
      });
    } finally {
      setIsAddingToBag(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Sign in to save pieces to your wishlist');
      return;
    }
    if (isWishlistBusy || !product?.id) return;
    setIsWishlistBusy(true);
    try {
      if (isWishlisted) {
        await api.delete(`/wishlists/${product.id}`);
        setIsWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await api.post('/wishlists', { productId: product.id });
        setIsWishlisted(true);
        toast.success('Saved to wishlist');
      }
    } catch {
      toast.error('Could not update wishlist');
    } finally {
      setIsWishlistBusy(false);
    }
  };

  return (
    <div className="bg-eva-surface min-h-screen pt-24 sm:pt-28 pb-24">
      <div className="eva-container">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 sm:mb-10 flex flex-wrap items-center gap-1.5 text-xs text-eva-on-surface-variant">
          <Link to="/" className="hover:text-eva-primary transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-eva-outline" />
          <Link to="/shop" className="hover:text-eva-primary transition-colors">
            Shop
          </Link>
          {product.category && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-eva-outline" />
              <Link
                to={`/shop/${product.category.name.toLowerCase()}`}
                className="hover:text-eva-primary transition-colors"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-eva-outline" />
          <span className="text-eva-on-surface font-medium truncate max-w-[200px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Image Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse lg:flex-row gap-4 lg:sticky lg:top-28">
            {images.length > 1 && (
              <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 lg:w-20 flex-shrink-0">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`w-16 h-20 lg:w-20 lg:h-24 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                      activeImage === idx
                        ? 'border-eva-primary shadow-sm'
                        : 'border-eva-outline-variant/50 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="flex-grow eva-card overflow-hidden bg-eva-surface-low aspect-[4/5] flex items-center justify-center">
              <img
                src={images[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover transition-opacity duration-300"
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-5 pt-1">
            {product.category?.name && (
              <p className="eva-eyebrow text-eva-primary mb-2">{product.category.name}</p>
            )}
            <h1 className="eva-h1 mb-3">{product.name}</h1>

            <div className="flex flex-wrap items-center gap-4 mb-5">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-medium text-eva-on-surface eva-tabular">
                  {fmt(displayPrice)}
                </span>
                {comparePrice && comparePrice > displayPrice && (
                  <span className="text-base text-eva-on-surface-variant line-through eva-tabular">
                    {fmt(comparePrice)}
                  </span>
                )}
              </div>
              {reviews.length > 0 && (
                <StarRating rating={averageRating} count={reviews.length} />
              )}
            </div>

            <div className="mb-6">
              <StockBadge status={stockStatus} />
            </div>

            {product.description && (
              <p className="text-eva-on-surface-variant text-sm sm:text-base leading-relaxed mb-6">
                {product.description}
              </p>
            )}

            {(product.material || product.purity || product.weightGrams) && (
              <div className="bg-eva-surface-low rounded-lg px-4 py-3 mb-6 text-xs sm:text-sm text-eva-on-surface-variant flex flex-wrap gap-x-4 gap-y-1 border border-eva-outline-variant/50">
                {product.material && <span>Material: <strong className="text-eva-on-surface font-medium">{product.material}</strong></span>}
                {product.purity && <span>Purity: <strong className="text-eva-on-surface font-medium">{product.purity}</strong></span>}
                {product.weightGrams && <span>Weight: <strong className="text-eva-on-surface font-medium eva-tabular">{product.weightGrams}g</strong></span>}
              </div>
            )}

            {/* Metal Color Picker */}
            {metalColors.length > 0 && (
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2.5">
                  <span className="eva-label mb-0">Metal</span>
                  <span className="text-sm text-eva-primary font-medium">{selectedMetal}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {metalColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedMetal(color)}
                      className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-all ${
                        selectedMetal === color
                          ? 'border-eva-primary bg-eva-primary-fixed text-eva-primary'
                          : 'border-eva-outline-variant bg-eva-surface-lowest text-eva-on-surface-variant hover:border-eva-on-surface/40 hover:text-eva-on-surface'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Picker */}
            {sizes.length > 0 && (
              <div className="mb-7">
                <label htmlFor="product-size-select" className="eva-label">
                  Size
                </label>
                <select
                  id="product-size-select"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="eva-select"
                >
                  <option value="" disabled>
                    Select a size
                  </option>
                  {sizes.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 mb-8">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock || isAddingToBag}
                className="eva-btn-primary flex-grow py-3.5 text-sm uppercase tracking-[0.12em]"
              >
                {isAddingToBag ? 'Adding…' : inStock ? 'Add to bag' : 'Out of stock'}
              </button>
              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={isWishlistBusy}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`w-12 h-12 rounded-lg flex items-center justify-center border transition-colors flex-shrink-0 ${
                  isWishlisted
                    ? 'border-eva-error/40 bg-eva-error-soft text-eva-error'
                    : 'border-eva-outline-variant bg-eva-surface-lowest text-eva-on-surface-variant hover:border-eva-primary hover:text-eva-primary'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} strokeWidth={1.6} />
              </button>
            </div>

            {/* Trust Details */}
            <div className="space-y-3 pt-6 border-t border-eva-outline-variant/60">
              <div className="flex items-center gap-3 text-sm text-eva-on-surface-variant">
                <ShieldCheck className="w-4 h-4 text-eva-primary flex-shrink-0" strokeWidth={1.6} />
                <span>BIS hallmarked with signed certificate</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-eva-on-surface-variant">
                <Truck className="w-4 h-4 text-eva-primary flex-shrink-0" strokeWidth={1.6} />
                <span>Free insured delivery across India</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-eva-on-surface-variant">
                <RotateCcw className="w-4 h-4 text-eva-primary flex-shrink-0" strokeWidth={1.6} />
                <span>30-day returns and one free resize</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-20 sm:mt-24 pt-12 border-t border-eva-outline-variant/60">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="eva-eyebrow mb-1.5">Verified Buyers</p>
              <h2 className="eva-h2">Customer reviews</h2>
            </div>
            {reviews.length > 0 && (
              <StarRating rating={averageRating} count={reviews.length} />
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="eva-card p-8 sm:p-10 text-center max-w-2xl mx-auto">
              <p className="text-eva-on-surface-variant text-sm">
                No reviews yet. Verified buyers can leave a note after delivery.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <article key={rev.id} className="eva-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="mb-3">
                      <StarRating rating={rev.rating} />
                    </div>
                    {rev.title && (
                      <h3 className="font-serif text-lg font-medium text-eva-on-surface mb-2">
                        {rev.title}
                      </h3>
                    )}
                    <p className="text-eva-on-surface-variant text-sm mb-5 leading-relaxed">
                      &ldquo;{rev.body}&rdquo;
                    </p>

                    {rev.photoUrls && rev.photoUrls.length > 0 && (
                      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                        {rev.photoUrls.map((url, i) => (
                          <img
                            key={i}
                            src={url}
                            alt="Customer photo"
                            className="w-16 h-16 rounded-md object-cover border border-eva-outline-variant"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center text-xs text-eva-on-surface-variant pt-4 border-t border-eva-outline-variant/50">
                    <span className="font-medium text-eva-on-surface">
                      {rev.user?.fullName || 'Verified customer'}
                    </span>
                    <span>
                      {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductDetail;
