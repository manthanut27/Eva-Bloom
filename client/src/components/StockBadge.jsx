import React from 'react';

const STATUS_CONFIG = {
  IN_STOCK: {
    text: 'In stock · Ready to ship',
    badgeClass: 'eva-badge-sage',
    dotClass: 'bg-eva-sage',
    pulse: false,
  },
  LOW_STOCK: {
    text: 'Low stock · Few left',
    badgeClass: 'eva-badge-amber',
    dotClass: 'bg-eva-warning',
    pulse: true,
  },
  OUT_OF_STOCK: {
    text: 'Out of stock',
    badgeClass: 'eva-badge-error',
    dotClass: 'bg-eva-error',
    pulse: false,
  },
};

const StockBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || {
    text: 'In stock',
    badgeClass: 'eva-badge-sage',
    dotClass: 'bg-eva-sage',
    pulse: false,
  };

  return (
    <span className={`eva-badge ${config.badgeClass} gap-2`}>
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full ${config.dotClass} ${
          config.pulse ? 'animate-pulse' : ''
        }`}
      />
      <span>{config.text}</span>
    </span>
  );
};

export default StockBadge;
