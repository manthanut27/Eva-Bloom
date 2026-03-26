import React, { useState } from 'react';

const MyReturns = () => {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">
      <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-4xl font-serif text-eva-on-surface">My Returns</h1>
        {!showForm && (
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center text-sm font-sans font-medium text-eva-primary hover:text-eva-primary-container transition-colors"
          >
            + Raise Return Request
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15 mb-10 animate-fade-in">
          <h2 className="text-2xl font-serif text-eva-on-surface mb-6">Raise Request</h2>
          <form className="space-y-6 font-sans">
            <div className="relative">
              <select id="order-id" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 focus:border-eva-primary peer transition-colors cursor-pointer appearance-none">
                <option value="" disabled selected>Select a Delivered Order</option>
                <option value="ORD-553198">ORD-553198 (Delivered Sep 05, 2026)</option>
                <option value="ORD-441029">ORD-441029 (Delivered Jan 22, 2026)</option>
              </select>
              {/* Custom select arrow */}
              <div className="absolute right-0 top-3 pointer-events-none text-eva-on-surface-variant">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>

            <div className="relative pt-4">
              <textarea 
                id="reason" 
                rows={4} 
                required 
                className="w-full bg-transparent border border-eva-outline p-4 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors resize-none" 
                placeholder="Reason for return" 
              />
              <label htmlFor="reason" className="absolute left-3 top-0 px-1 bg-eva-surface-container-lowest text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-2 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-2 peer-required:peer-valid:text-xs peer-required:peer-valid:text-eva-on-surface-variant tracking-wide cursor-text">
                Reason for Return
              </label>
            </div>

            <p className="text-xs text-eva-on-surface-variant leading-relaxed">
              Note: Returns are accepted within 30 days of delivery. Items must be in their original condition and packaging. Custom engraved pieces are strictly final sale.
            </p>

            <div className="flex space-x-4 pt-2">
              <button type="submit" className="px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm">
                Submit Request
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-8 py-3 text-sm font-medium text-eva-on-surface border border-eva-outline/30 hover:bg-eva-surface-container-low transition-colors uppercase tracking-widest">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
        <table className="w-full text-left font-sans text-sm whitespace-nowrap">
          <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
            <tr>
              <th className="font-medium p-4 pl-6">Request ID</th>
              <th className="font-medium p-4">Order</th>
              <th className="font-medium p-4">Date</th>
              <th className="font-medium p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-eva-outline-variant/20">
            <tr className="hover:bg-eva-surface-container-low/50 transition-colors">
              <td className="p-4 pl-6 font-medium text-eva-on-surface">#RET-8921</td>
              <td className="p-4 text-eva-on-surface-variant hover:text-eva-primary transition-colors cursor-pointer border-b border-transparent hover:border-eva-primary">ORD-441029</td>
              <td className="p-4 text-eva-on-surface-variant">Feb 15, 2026</td>
              <td className="p-4">
                <span className="inline-flex px-2 py-1 text-xs tracking-wider uppercase bg-green-100 text-green-800">
                  Refunded
                </span>
              </td>
            </tr>
            <tr className="hover:bg-eva-surface-container-low/50 transition-colors">
              <td className="p-4 pl-6 font-medium text-eva-on-surface">#RET-9204</td>
              <td className="p-4 text-eva-on-surface-variant hover:text-eva-primary transition-colors cursor-pointer border-b border-transparent hover:border-eva-primary">ORD-553198</td>
              <td className="p-4 text-eva-on-surface-variant">Sep 10, 2026</td>
              <td className="p-4">
                <span className="inline-flex px-2 py-1 text-xs tracking-wider uppercase bg-red-100 text-red-800">
                  Rejected
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyReturns;
