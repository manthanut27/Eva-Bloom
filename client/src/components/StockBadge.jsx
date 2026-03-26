import React from 'react';

const StockBadge = ({ status }) => {
  let config = {
    text: '',
    dotColor: '',
    borderColor: ''
  };

  switch (status) {
    case 'IN_STOCK':
      config = { text: 'In Stock - Ready to Ship', dotColor: 'bg-green-500', borderColor: 'border-green-500/30' };
      break;
    case 'LOW_STOCK':
      config = { text: 'Low Stock - Order Soon', dotColor: 'bg-amber-500', borderColor: 'border-amber-500/30' };
      break;
    case 'OUT_OF_STOCK':
      config = { text: 'Out of Stock - Join Waitlist', dotColor: 'bg-eva-error', borderColor: 'border-eva-error/30' };
      break;
    default:
      config = { text: 'In Stock', dotColor: 'bg-green-500', borderColor: 'border-green-500/30' };
  }

  return (
    <div className={\`inline-flex items-center px-3 py-1.5 border \${config.borderColor} bg-eva-surface text-xs font-sans font-medium uppercase tracking-widest text-eva-on-surface\`}>
      <span className={\`w-1.5 h-1.5 rounded-full \${config.dotColor} mr-2 \${status === 'LOW_STOCK' ? 'animate-pulse' : ''}\`}></span>
      {config.text}
    </div>
  );
};

export default StockBadge;
