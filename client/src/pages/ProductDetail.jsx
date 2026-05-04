import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { Skeleton } from '@/components/ui/skeleton';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const ProductDetail = () => {
  const { id: slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  // Selected variant state
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMetal, setSelectedMetal] = useState('');

  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    
    Promise.all([
      api.get(`/products/${slug}`),
      api.get(`/reviews/${slug}`).catch(() => ({ data: { data: [] } })) // gracefully fallback if no reviews configured
    ])
    .then(([prodRes, revRes]) => {
      const p = prodRes.data.data;
      setProduct(p);
      setReviews(revRes.data.data || []);
      
      // Pre-select first available variant options
      const firstVariant = p.variants?.[0];
      if (firstVariant) {
        setSelectedMetal(firstVariant.metalColor ?? '');
        setSelectedSize(firstVariant.size ?? '');
      }
    })
    .catch(() => {
      toast.error('Product not found');
      navigate('/shop');
    })
    .finally(() => setIsLoading(false));
  }, [slug, navigate]);

  if (isLoading) {
    return (
      <div className="bg-eva-surface min-h-screen pt-12 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16">
            <div className="w-full lg:w-1/2 flex flex-col gap-4">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <div className="flex gap-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-16 rounded-md" />
                ))}
              </div>
            </div>
            <div className="w-full lg:w-1/2 pt-4 flex flex-col gap-6">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-32" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
              <Skeleton className="h-10 w-full mt-4" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  // Find the variant that matches both selected size + metal (or best match)
  const matchedVariant = product.variants.find(
    (v) => v.size === selectedSize && v.metalColor === selectedMetal
  ) || product.variants.find(
    (v) => v.size === selectedSize
  ) || product.variants.find(
    (v) => v.metalColor === selectedMetal
  ) || product.variants[0];

  // Unique options for pickers
  const metalColors = [...new Set(product.variants.map((v) => v.metalColor).filter(Boolean))];
  const sizes = [...new Set(product.variants.map((v) => v.size).filter(Boolean))];

  const images = product.images?.length
    ? product.images.map((img) => img.url)
    : ['https://images.unsplash.com/photo-1599643478514-4a4e06263f17?auto=format&fit=crop&w=800&q=80'];

  const displayPrice = matchedVariant?.price ?? product.basePrice;
  const comparePrice = matchedVariant?.comparePrice;
  const inStock = (matchedVariant?.stockQty ?? 0) > 0;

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
    await addToCart({
      variantId: matchedVariant.id,   // real UUID — works with the backend
      name: product.name,
      variant: [matchedVariant.metalColor, matchedVariant.size ? `Size ${matchedVariant.size}` : null].filter(Boolean).join(', '),
      image: images[0],
      priceNumber: displayPrice,
    });
  };

  return (
    <div className="bg-eva-surface min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-6">

        {/* Breadcrumb */}
        <div className="text-xs uppercase tracking-widest text-eva-on-surface-variant mb-8 flex space-x-2">
          <span>Home</span><span>/</span>
          <span>Shop</span><span>/</span>
          {product.category && <><span>{product.category.name}</span><span>/</span></>}
          <span className="text-eva-on-surface font-medium">{product.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-16">
          {/* Image Gallery */}
          <div className="w-full lg:w-1/2 flex items-start gap-4">
            {images.length > 1 && (
              <div className="flex flex-col gap-4 w-20 flex-shrink-0">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`border-2 rounded-sm overflow-hidden ${activeImage === idx ? 'border-eva-primary' : 'border-transparent'}`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full aspect-square object-cover" />
                  </button>
                ))}
              </div>
            )}
            <div className="flex-grow bg-eva-surface-container-low rounded-lg overflow-hidden flex items-center justify-center p-8 aspect-[4/5] shadow-sm">
              <img src={images[activeImage]} alt={product.name} className="w-full h-auto object-cover" />
            </div>
          </div>

          {/* Product Info */}
          <div className="w-full lg:w-1/2 pt-4">
            <h1 className="text-4xl font-serif text-eva-on-surface mb-2">{product.name}</h1>

            <div className="flex items-baseline gap-3 mb-6">
              <p className="text-2xl text-eva-on-surface font-light">{fmt(displayPrice)}</p>
              {comparePrice && (
                <p className="text-lg text-eva-on-surface-variant line-through font-light">{fmt(comparePrice)}</p>
              )}
            </div>

            {product.description && (
              <p className="text-eva-on-surface-variant font-light leading-relaxed mb-8">{product.description}</p>
            )}

            {product.material && (
              <p className="text-sm text-eva-on-surface-variant font-sans mb-6">
                {product.material}{product.purity ? ` · ${product.purity}` : ''}
                {product.weightGrams ? ` · ${product.weightGrams}g` : ''}
              </p>
            )}

            {/* Metal Color Picker */}
            {metalColors.length > 0 && (
              <div className="mb-6">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-semibold uppercase tracking-widest text-eva-on-surface-variant">Metal Color</span>
                  <span className="text-sm text-eva-primary font-serif italic">{selectedMetal}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {metalColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedMetal(color)}
                      className={`px-4 py-2 text-xs font-sans border transition-colors ${
                        selectedMetal === color
                          ? 'border-eva-primary bg-eva-primary-fixed/10 text-eva-primary'
                          : 'border-eva-outline/30 text-eva-on-surface-variant hover:border-eva-primary'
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
              <div className="mb-10">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-semibold uppercase tracking-widest text-eva-on-surface-variant">Size</span>
                </div>
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="w-full bg-transparent border-b border-eva-outline focus:border-eva-primary py-3 text-eva-on-surface outline-none appearance-none cursor-pointer"
                >
                  <option value="" disabled>Select a size...</option>
                  {sizes.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Stock status */}
            {matchedVariant && !inStock && (
              <p className="text-sm text-eva-error font-sans mb-4">Out of stock</p>
            )}

            {/* Actions */}
            <div className="flex gap-4 mb-10">
              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-grow py-4 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <button className="w-12 h-12 flex items-center justify-center border border-eva-outline/30 text-eva-on-surface hover:border-eva-primary hover:text-eva-primary transition-colors">
                <Heart className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4 pt-8 border-t border-eva-outline/20">
              <div className="flex items-start space-x-3">
                <ShieldCheck className="w-5 h-5 text-eva-primary flex-shrink-0" strokeWidth={1.5} />
                <span className="text-sm text-eva-on-surface-variant">Certificate of Authenticity</span>
              </div>
              <div className="flex items-start space-x-3">
                <Truck className="w-5 h-5 text-eva-primary flex-shrink-0" strokeWidth={1.5} />
                <span className="text-sm text-eva-on-surface-variant">Secure, Insured Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-32 pt-16 border-t border-eva-outline/20">
          <h2 className="text-3xl font-serif text-eva-on-surface mb-10 text-center">Customer Reviews</h2>
          
          {reviews.length === 0 ? (
            <div className="text-center py-12 bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15 max-w-3xl mx-auto">
              <p className="text-eva-on-surface-variant font-sans">No reviews yet for this product. Be the first to share your thoughts after purchasing!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
                  <div className="flex items-center space-x-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg key={star} className={`w-4 h-4 ${star <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-eva-outline fill-none'}`} viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                    ))}
                  </div>
                  {rev.title && <h3 className="font-serif text-lg text-eva-on-surface mb-2">{rev.title}</h3>}
                  <p className="text-eva-on-surface-variant font-sans text-sm mb-6 leading-relaxed">"{rev.body}"</p>
                  
                  {rev.photoUrls && rev.photoUrls.length > 0 && (
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                      {rev.photoUrls.map((url, i) => (
                        <img key={i} src={url} alt="Review attachment" className="w-16 h-16 object-cover border border-eva-outline" />
                      ))}
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center text-xs text-eva-on-surface-variant font-sans pt-4 border-t border-eva-outline/20">
                    <span className="font-medium text-eva-on-surface">{rev.user?.fullName || 'Anonymous'}</span>
                    <span>{new Date(rev.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
