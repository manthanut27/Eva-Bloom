import React from 'react';

const coupons = [
  { code: 'WELCOME10', type: '10%', minOrder: '₹ 5,000', uses: '142 / ∞', expiry: 'Never', active: true },
  { code: 'FESTIVE5K', type: '₹ 5,000', minOrder: '₹ 50,000', uses: '8 / 50', expiry: 'Nov 01, 2026', active: true },
  { code: 'SUMMER20', type: '20%', minOrder: '₹ 10,000', uses: '100 / 100', expiry: 'Aug 31, 2026', active: false },
];

const Coupons = () => {
  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Manage Coupons</h1>
        <button className="px-6 py-2 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm">
          + Create Coupon
        </button>
      </div>

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto">
        <table className="w-full text-left font-sans text-sm whitespace-nowrap">
          <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
            <tr>
              <th className="font-medium p-4 pl-6">Code</th>
              <th className="font-medium p-4">Discount</th>
              <th className="font-medium p-4">Min Order</th>
              <th className="font-medium p-4">Uses</th>
              <th className="font-medium p-4">Expiry</th>
              <th className="font-medium p-4 text-center">Active</th>
              <th className="font-medium p-4 pr-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-eva-outline-variant/20">
            {coupons.map((coupon, idx) => (
              <tr key={idx} className="hover:bg-eva-surface-container-low/50 transition-colors">
                <td className="p-4 pl-6 font-medium text-eva-on-surface tracking-widest">{coupon.code}</td>
                <td className="p-4 text-eva-primary">{coupon.type}</td>
                <td className="p-4 text-eva-on-surface-variant">{coupon.minOrder}</td>
                <td className="p-4 text-eva-on-surface-variant">{coupon.uses}</td>
                <td className="p-4 text-eva-on-surface-variant">{coupon.expiry}</td>
                <td className="p-4 text-center">
                  <button className={`w-10 h-5 rounded-full relative transition-colors \${coupon.active ? 'bg-eva-primary' : 'bg-eva-outline-variant/50'}`}>
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform \${coupon.active ? 'translate-x-5' : 'translate-x-0'}`}></span>
                  </button>
                </td>
                <td className="p-4 pr-6 text-right space-x-3">
                  <button className="text-eva-on-surface-variant hover:text-eva-error transition-colors">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Coupons;
