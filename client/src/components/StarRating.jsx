import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, count }) => {
  const clamped = Math.max(0, Math.min(5, Number(rating) || 0));
  const roundedRating = Math.round(clamped);

  return (
    <div className="inline-flex items-center gap-2 font-sans">
      <div
        className="flex items-center gap-0.5 text-eva-primary"
        role="img"
        aria-label={`${clamped.toFixed(1)} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= roundedRating;
          return (
            <Star
              key={star}
              className={`w-4 h-4 ${filled ? 'text-eva-primary' : 'text-eva-outline-variant'}`}
              strokeWidth={1.6}
              fill={filled ? 'currentColor' : 'none'}
            />
          );
        })}
      </div>
      {count !== undefined && (
        <span className="eva-tabular text-eva-on-surface-variant text-xs">
          ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  );
};

export default StarRating;
