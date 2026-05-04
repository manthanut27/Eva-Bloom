import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import ReturnRowSkeleton from '../../components/shared/ReturnRowSkeleton';

const MyReturns = () => {
  const [showForm, setShowForm] = useState(false);
  
  // Data State
  const [returns, setReturns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [returnsRes, ordersRes] = await Promise.all([
        api.get('/returns'),
        api.get('/orders')
      ]);
      setReturns(returnsRes.data.data || []);
      setOrders(ordersRes.data.data || []);
    } catch (error) {
      toast.error('Failed to load your returns data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrderId) {
      toast.error('Please select an order to return');
      return;
    }
    if (!reason.trim()) {
      toast.error('Please provide a reason for return');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/returns', { orderId: selectedOrderId, reason });
      toast.success('Return request submitted successfully');
      setShowForm(false);
      setSelectedOrderId('');
      setReason('');
      fetchData(); // Refresh the list
    } catch (error) {
      if (error.response?.data?.error?.code === 'RETURN_ALREADY_EXISTS') {
        toast.error('A return request already exists for this order');
      } else {
        toast.error(error.response?.data?.error?.message || 'Failed to submit return request');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Derive delivered orders that do NOT already have a return request
  const eligibleOrders = useMemo(() => {
    const returnedOrderIds = new Set(returns.map(r => r.orderId));
    return orders.filter(
      (order) => order.status === 'DELIVERED' && !returnedOrderIds.has(order.id)
    );
  }, [orders, returns]);

  const fmtDate = (date) => new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });

  // Status Badge Helper
  const getStatusBadge = (status) => {
    switch(status) {
      case 'REQUESTED': return <span className="inline-flex px-2 py-1 text-xs tracking-wider uppercase bg-blue-100 text-blue-800">Requested</span>;
      case 'APPROVED': return <span className="inline-flex px-2 py-1 text-xs tracking-wider uppercase bg-amber-100 text-amber-800">Approved</span>;
      case 'REFUNDED': return <span className="inline-flex px-2 py-1 text-xs tracking-wider uppercase bg-green-100 text-green-800">Refunded</span>;
      case 'REJECTED': return <span className="inline-flex px-2 py-1 text-xs tracking-wider uppercase bg-red-100 text-red-800">Rejected</span>;
      default: return <span className="inline-flex px-2 py-1 text-xs tracking-wider uppercase bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">
        <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
          <div>
            <div className="text-eva-on-surface-variant text-sm font-sans mb-2 inline-block">&larr; Back to Profile</div>
            <h1 className="text-4xl font-serif text-eva-on-surface">My Returns</h1>
          </div>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <ReturnRowSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">
      <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
        <div>
          <Link to="/account/profile" className="text-eva-on-surface-variant hover:text-eva-primary text-sm font-sans mb-2 inline-block transition-colors">
            &larr; Back to Profile
          </Link>
          <h1 className="text-4xl font-serif text-eva-on-surface">My Returns</h1>
        </div>
        {!showForm && eligibleOrders.length > 0 && (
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
          <form className="space-y-6 font-sans" onSubmit={handleSubmit}>
            <div className="relative">
              <select 
                id="order-id" 
                required 
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 focus:border-eva-primary peer transition-colors cursor-pointer appearance-none"
              >
                <option value="" disabled>Select a Delivered Order</option>
                {eligibleOrders.map(order => (
                  <option key={order.id} value={order.id}>
                    {order.orderNumber} (Delivered {fmtDate(order.createdAt)})
                  </option>
                ))}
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
                value={reason}
                onChange={(e) => setReason(e.target.value)}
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
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Request'}
              </button>
              <button 
                type="button" 
                onClick={() => setShowForm(false)} 
                className="px-8 py-3 text-sm font-medium text-eva-on-surface border border-eva-outline/30 hover:bg-eva-surface-container-low transition-colors uppercase tracking-widest"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {returns.length === 0 ? (
        <div className="text-center py-20 bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15">
          <svg className="w-12 h-12 mx-auto text-eva-outline mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
          <h2 className="text-xl font-serif text-eva-on-surface mb-2">No Returns Found</h2>
          <p className="text-eva-on-surface-variant font-sans text-sm mb-6">You haven't requested any returns yet.</p>
          {eligibleOrders.length === 0 ? (
            <p className="text-eva-on-surface-variant font-sans text-xs max-w-sm mx-auto">
              You do not have any delivered orders eligible for return at the moment.
            </p>
          ) : (
            <button 
              onClick={() => setShowForm(true)}
              className="inline-block px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container uppercase tracking-widest hover:opacity-90 transition-opacity"
            >
              Raise Request
            </button>
          )}
        </div>
      ) : (
        <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto">
          <table className="w-full text-left font-sans text-sm whitespace-nowrap min-w-[600px]">
            <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
              <tr>
                <th className="font-medium p-4 pl-6">Order</th>
                <th className="font-medium p-4">Requested On</th>
                <th className="font-medium p-4">Reason</th>
                <th className="font-medium p-4 text-right pr-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-eva-outline-variant/20">
              {returns.map((ret) => (
                <tr key={ret.id} className="hover:bg-eva-surface-container-low/50 transition-colors">
                  <td className="p-4 pl-6">
                    <Link to={`/account/orders/${ret.orderId}`} className="text-eva-on-surface font-medium hover:text-eva-primary transition-colors hover:underline underline-offset-4">
                      {ret.orderNumber || ret.orderId.split('-')[0].toUpperCase()}
                    </Link>
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">{fmtDate(ret.createdAt)}</td>
                  <td className="p-4 text-eva-on-surface-variant max-w-[200px] truncate" title={ret.reason}>
                    {ret.reason}
                  </td>
                  <td className="p-4 text-right pr-6">
                    {getStatusBadge(ret.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyReturns;
