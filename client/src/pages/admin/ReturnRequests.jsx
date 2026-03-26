import React, { useState } from 'react';

const returns = [
  { id: 'RET-8921', order: 'ORD-441029', customer: 'Priya S', reason: 'Ring size is too small, I miscalculated my measurement.', amount: '₹ 32,500', status: 'Pending' },
  { id: 'RET-8920', order: 'ORD-109288', customer: 'Jane Doe', reason: 'Changed my mind.', amount: '₹ 15,000', status: 'Approved' },
];

const ReturnRequests = () => {
  const [filter, setFilter] = useState('Pending');
  
  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Return Requests</h1>
        
        <div className="flex space-x-2 font-sans text-sm">
          {['Pending', 'Approved', 'Rejected'].map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 transition-colors ${filter === f ? 'bg-eva-primary-fixed text-eva-on-surface' : 'bg-transparent text-eva-on-surface-variant hover:text-eva-on-surface'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {returns.filter(r => r.status === filter).map(request => (
          <div key={request.id} className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 hover:outline-eva-primary/30 transition-colors">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
              
              <div className="space-y-1 font-sans text-sm">
                 <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-serif text-lg text-eva-on-surface">#{request.id}</h3>
                    <span className="px-2 py-0.5 bg-eva-surface-container-low text-eva-on-surface-variant text-xs uppercase tracking-wider">Order: {request.order}</span>
                 </div>
                 <p className="text-eva-on-surface"><span className="text-eva-on-surface-variant">Customer:</span> {request.customer}</p>
                 <p className="text-eva-on-surface"><span className="text-eva-on-surface-variant">Refund Amount:</span> {request.amount}</p>
                 <div className="pt-2">
                   <p className="text-eva-on-surface-variant text-xs uppercase tracking-widest mb-1">Customer Reason</p>
                   <p className="text-eva-on-surface italic border-l-2 border-eva-primary/30 pl-3 py-1">{request.reason}</p>
                 </div>
              </div>

              {request.status === 'Pending' && (
                <div className="flex flex-col space-y-3 min-w-[200px]">
                  <button className="w-full py-2.5 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm">
                    Approve & Refund
                  </button>
                  <button className="w-full py-2.5 text-xs font-sans font-medium text-eva-error border border-eva-error/50 hover:bg-eva-error/5 transition-colors uppercase tracking-widest">
                    Reject Request
                  </button>
                </div>
              )}

              {request.status !== 'Pending' && (
                  <div className="px-4 py-2 bg-eva-surface-container-low text-eva-on-surface-variant font-sans text-xs uppercase tracking-widest">
                    Status: {request.status}
                  </div>
              )}

            </div>
          </div>
        ))}

        {returns.filter(r => r.status === filter).length === 0 && (
           <div className="p-12 text-center text-eva-on-surface-variant font-sans bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15">
            No {filter} return requests.
          </div>
        )}
      </div>
    </div>
  );
};

export default ReturnRequests;
