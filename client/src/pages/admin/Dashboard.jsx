import React from 'react';

const Dashboard = () => {
  return (
    <div className="max-w-7xl mx-auto pb-12">
      <h1 className="text-3xl font-serif text-eva-on-surface mb-8">Dashboard Overview</h1>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
          <p className="text-eva-on-surface-variant font-sans text-sm mb-2">Total Orders Today</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-serif text-eva-on-surface tracking-wide">24</h3>
            <span className="text-green-600 text-sm font-sans font-medium">+12% vs Yesterday</span>
          </div>
        </div>
        
        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-primary/40">
          <p className="text-eva-on-surface-variant font-sans text-sm mb-2 tracking-wide text-eva-primary">Revenue This Month</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-serif text-eva-primary tracking-wide">₹ 8.4L</h3>
            <span className="text-green-600 text-sm font-sans font-medium">+5% vs Last Month</span>
          </div>
        </div>

        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 hover:outline-eva-primary/40 transition-colors">
          <p className="text-eva-on-surface-variant font-sans text-sm mb-2">Pending Orders</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-serif text-eva-on-surface tracking-wide">15</h3>
            <span className="text-amber-600 text-sm font-sans font-medium text-amber-600 text-sm font-sans font-medium flex items-center">
               <span className="w-2 h-2 rounded-full bg-amber-500 mr-2 animate-pulse"></span> Action Required
            </span>
          </div>
        </div>

        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
          <p className="text-eva-on-surface-variant font-sans text-sm mb-2">Pending Returns</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-serif text-eva-on-surface tracking-wide">3</h3>
            <span className="text-eva-on-surface-variant text-sm font-sans"><a href="/admin/returns" className="text-eva-primary hover:underline underline-offset-4">Review now</a></span>
          </div>
        </div>
      </div>

      {/* Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-serif text-eva-on-surface">Low Stock Alerts</h2>
            <a href="/admin/products" className="text-xs font-sans text-eva-primary uppercase tracking-widest hover:text-eva-primary-container">View Inventory</a>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-eva-error/20 bg-eva-error/5 text-sm font-sans">
              <div className="flex items-center">
                <span className="w-2 h-2 rounded-full bg-eva-error mr-3"></span>
                <span className="text-eva-on-surface font-medium">Lumina Gold Ring (Size 6)</span>
              </div>
              <span className="text-eva-error font-medium">0 left</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-amber-500/20 bg-amber-500/5 text-sm font-sans">
              <div className="flex items-center">
                <span className="w-2 h-2 rounded-full bg-amber-500 mr-3"></span>
                <span className="text-eva-on-surface font-medium">Eternity Necklace (Silver)</span>
              </div>
              <span className="text-amber-700 font-medium">2 left</span>
            </div>
          </div>
        </div>

        <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-serif text-eva-on-surface">Recent Reviews</h2>
            <a href="/admin/reviews" className="text-xs font-sans text-eva-primary uppercase tracking-widest hover:text-eva-primary-container flex items-center">
              <span className="w-2 h-2 rounded-full bg-eva-primary mr-2"></span> 5 Pending
            </a>
          </div>
          <div className="space-y-4 divide-y divide-eva-outline-variant/20">
            <div className="pt-2 pb-2 text-sm font-sans">
              <div className="flex text-eva-primary mb-1">
                ★★★★★
              </div>
              <p className="text-eva-on-surface mb-1">"Absolutely stunning quality. The packaging was beautiful."</p>
              <p className="text-eva-on-surface-variant text-xs">Jane D. - Lumina Ring</p>
            </div>
            <div className="pt-4 pb-2 text-sm font-sans">
              <div className="flex text-eva-primary mb-1">
                ★★★★☆
              </div>
              <p className="text-eva-on-surface mb-1">"Beautiful but took one extra day to arrive."</p>
              <p className="text-eva-on-surface-variant text-xs">Anita S. - Pearl Drop Earrings</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
