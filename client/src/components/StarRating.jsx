import React from 'react';

const StarRating = ({ rating, count }) => {
  const roundedRating = Math.round(rating);
  
  return (
    <div className="flex items-center font-sans">
      <div className="flex text-eva-primary text-sm tracking-widest mr-2">
        {'★'.repeat(roundedRating)}
        <span className="text-eva-outline-variant">
           {'☆'.repeat(5 - roundedRating)}
        </span>
      </div>
      {count !== undefined && (
        <span className="text-eva-on-surface-variant text-xs">
          ({count} reviews)
        </span>
      )}
    </div>
  );
};

export default StarRating;
