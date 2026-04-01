import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const ReturnRequests = () => {
  const [filter, setFilter] = useState('PENDING');
  const [returns, setReturns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReturns = () => {
    setIsLoading(true);
    const statusParam = filter === 'ALL' ? '' : `?status=${filter}`;
    api.get(`/admin/returns${statusParam}`)
      .then(({ data }) => setReturns(data.data || []))
      .catch((err) => toast.error('Failed to load return requests'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchReturns();
  }, [filter]);

  const handleStatusUpdate = async (id, status) => {
    const actionStr = status === 'APPROVED' ? 'approve and RESTOCK inventory for' : 'reject';
    if (!window.confirm(`Are you sure you want to ${actionStr} this return request?`)) return;

    try {
      await api.patch(`/admin/returns/${id}/status`, { status });
      toast.success(`Request ${status.toLowerCase()} successfully`);
      fetchReturns();
    } catch (err) {
      toast.error('Failed to update request');
    }
  };

  const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Return Requests</h1>
        
        <div className="flex space-x-2 font-sans text-sm">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 transition-colors uppercase tracking-wider ${filter === f ? 'bg-eva-primary-fixed text-eva-on-surface' : 'bg-transparent text-eva-on-surface-variant hover:text-eva-on-surface'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 min-h-[400px]">
        {isLoading ? (
           <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
          </div>
        ) : returns.length === 0 ? (
           <div className="p-12 text-center text-eva-on-surface-variant font-sans bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15">
            No {filter.toLowerCase()} return requests found.
          </div>
        ) : (
          returns.map(request => (
            <div key={request.id} className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 hover:outline-eva-primary/30 transition-colors">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
                
                <div className="space-y-1 font-sans text-sm">
                   <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-serif text-lg text-eva-on-surface">#{request.id.slice(-6).toUpperCase()}</h3>
                      <span className="px-2 py-0.5 bg-eva-surface-container-low text-eva-on-surface-variant text-xs uppercase tracking-wider">Order: {request.orderNumber}</span>
                   </div>
                   <p className="text-eva-on-surface"><span className="text-eva-on-surface-variant">Date Requested:</span> {formatDate(request.createdAt)}</p>
                   <p className="text-eva-on-surface"><span className="text-eva-on-surface-variant">Customer:</span> {request.customerName} ({request.customerEmail})</p>
                   <p className="text-eva-on-surface font-medium"><span className="font-normal text-eva-on-surface-variant">Refund Amount:</span> {fmt(request.refundAmount)}</p>
                   <div className="pt-2">
                     <p className="text-eva-on-surface-variant text-xs uppercase tracking-widest mb-1">Customer Reason</p>
                     <p className="text-eva-on-surface italic border-l-2 border-eva-primary/30 pl-3 py-1">{request.reason}</p>
                   </div>
                </div>

                {request.status === 'PENDING' && (
                  <div className="flex flex-col space-y-3 min-w-[200px]">
                    <button 
                      onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
                      className="w-full py-2.5 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm"
                    >
                      Approve & Refund
                    </button>
                    <button 
                      onClick={() => handleStatusUpdate(request.id, 'REJECTED')}
                      className="w-full py-2.5 text-xs font-sans font-medium text-eva-error border border-eva-error/50 hover:bg-eva-error/5 transition-colors uppercase tracking-widest"
                    >
                      Reject Request
                    </button>
                  </div>
                )}

                {request.status !== 'PENDING' && (
                    <div className="px-4 py-2 bg-eva-surface-container-low text-eva-on-surface-variant font-sans text-xs uppercase tracking-widest">
                      Status: <span className={request.status === 'APPROVED' ? 'text-green-600' : 'text-eva-error'}>{request.status}</span>
                    </div>
                )}

              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReturnRequests;
