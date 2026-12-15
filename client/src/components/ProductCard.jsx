import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1605100804763-247f67b254a4?auto=format&fit=crop&q=80&w=400';

const ProductCard = ({
  id,
  name,
  price,
  image,
  hoverImage,
  category,
  isNew,
  isWishlisted = false,
  onWishlistToggle,
}) => {
  const productUrl = `/product/${id || '101'}`;

  return (
    <article className="group font-sans flex flex-col">
      <div className="relative aspect-[4/5] rounded-xl bg-eva-surface-container-low mb-3.5 overflow-hidden border border-eva-outline-variant/60 group-hover:border-eva-outline-variant transition-all duration-300 shadow-[var(--shadow-eva-sm)] group-hover:shadow-[var(--shadow-eva-lift)]">
        {isNew && (
          <span className="eva-badge eva-badge-primary absolute top-3 left-3 z-10 backdrop-blur-xs">
            New
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onWishlistToggle?.(id);
          }}
          aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
          aria-pressed={isWishlisted}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full transition-all duration-200 backdrop-blur-xs ${
            isWishlisted
              ? 'bg-eva-surface-lowest/95 text-eva-error shadow-[var(--shadow-eva-sm)]'
              : 'bg-eva-surface-lowest/75 text-eva-on-surface-variant hover:text-eva-error hover:bg-eva-surface-lowest'
          }`}
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={1.7}
            fill={isWishlisted ? 'currentColor' : 'none'}
          />
        </button>

        <Link to={productUrl} className="block w-full h-full relative">
          <img
            src={image || FALLBACK_IMAGE}
            alt={name}
            loading="lazy"
            className={`object-cover w-full h-full transition-all duration-500 ease-[var(--ease-eva)] ${
              hoverImage ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]'
            }`}
          />
          {hoverImage && (
            <img
              src={hoverImage}
              alt={`${name} alternate view`}
              loading="lazy"
              className="absolute inset-0 object-cover w-full h-full opacity-0 group-hover:opacity-100 group-hover:scale-[1.04] transition-all duration-500 ease-[var(--ease-eva)]"
            />
          )}
        </Link>
      </div>

      <div className="px-1 text-center">
        {category && (
          <p className="eva-eyebrow mb-1 truncate">{category}</p>
        )}
        <Link
          to={productUrl}
          className="block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eva-primary"
        >
          <h3 className="font-serif text-lg font-medium text-eva-on-surface group-hover:text-eva-primary transition-colors leading-snug mb-1 truncate">
            {name}
          </h3>
        </Link>
        <p className="eva-tabular text-eva-on-surface-variant text-sm font-medium">
          {price}
        </p>
      </div>
    </article>
  );
};

export default ProductCard;
