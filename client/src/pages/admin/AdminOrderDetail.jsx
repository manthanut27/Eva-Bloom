import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const AdminOrderDetail = () => {
  const { id } = useParams();
  
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Mutable state for the status update form
  const [status, setStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    api.get(`/admin/orders/${id}`)
      .then(({ data }) => {
        setOrder(data.data);
        setStatus(data.data.status || 'PENDING');
        setTrackingNumber(data.data.trackingNumber || '');
      })
      .catch((err) => toast.error('Failed to load order details'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    setIsUpdating(true);
    try {
      await api.patch(`/admin/orders/${id}/status`, {
        status,
        trackingNumber: trackingNumber || undefined
      });
      toast.success('Order status updated');
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setIsUpdating(false);
    }
  };

  const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto pb-12 text-center pt-20">
        <h1 className="text-2xl font-serif text-eva-on-surface">Order Not Found</h1>
        <Link to="/admin/orders" className="text-eva-primary hover:underline mt-4 inline-block">Return to Orders</Link>
      </div>
    );
  }

  const addr = order.addressSnapshot || {};
  const user = order.user || {};
  const payment = order.payment || {};

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <Link to="/admin/orders" className="text-sm font-sans text-eva-on-surface-variant hover:text-eva-primary transition-colors flex items-center mb-6">
        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Orders
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b border-eva-outline-variant/30 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif text-eva-on-surface tracking-wide">Order #{order.orderNumber}</h1>
          <p className="text-eva-on-surface-variant font-sans text-sm mt-2">Placed on {formatDate(order.createdAt)} by {user.fullName || 'Guest'}</p>
        </div>
        <div className="flex items-center gap-4">
          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)}
            className="bg-transparent border border-eva-outline-variant py-2 px-4 text-sm font-sans text-eva-on-surface focus:ring-0 focus:border-eva-primary cursor-pointer"
          >
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="DISPATCHED">Dispatched</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <button 
            onClick={handleUpdateStatus}
            disabled={isUpdating}
            className="px-6 py-2.5 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm disabled:opacity-50"
          >
            {isUpdating ? 'Saving...' : 'Update Status'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Items Summary</h2>
            <div className="space-y-6">
              {order.items.map((item, idx) => {
                const snap = item.productSnapshot || {};
                return (
                  <div key={idx} className="flex justify-between items-center text-sm font-sans">
                     <div className="flex items-center">
                      {snap.image && (
                        <div className="w-16 h-16 bg-eva-surface-container-high mr-6 overflow-hidden border border-eva-outline/20">
                          <img src={snap.image} alt={snap.name} className="w-full h-full object-cover mix-blend-multiply" />
                        </div>
                      )}
                      <div>
                        <Link to={`/product/${snap.slug || ''}`} className="text-eva-on-surface font-medium text-base mb-1 hover:text-eva-primary transition-colors block">{snap.name}</Link>
                        <p className="text-eva-on-surface-variant text-xs mb-1">{snap.variant || 'Default Variant'}</p>
                        <p className="text-eva-on-surface-variant text-xs">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="text-eva-on-surface font-medium whitespace-nowrap">{fmt(item.unitPrice * item.quantity)}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Fulfillment</h2>
            <div className="space-y-4 font-sans text-sm">
               <div className="relative">
                  <input 
                    type="text" 
                    id="tracking" 
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 focus:border-eva-primary transition-colors" 
                    placeholder="Enter valid tracking link or ID" 
                  />
                  <label htmlFor="tracking" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-xs tracking-wide">Tracking Number / Link</label>
                </div>
                <p className="text-xs text-eva-on-surface-variant/70 italic mt-2">Updating the tracking number allows customers to see their tracking info securely on their My Orders page.</p>
            </div>
          </section>

        </div>

        {/* Right Column */}
        <div className="space-y-8">
          
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
             <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Customer Details</h2>
             <div className="font-sans text-sm text-eva-on-surface-variant space-y-1">
              <p className="text-eva-on-surface font-medium mb-1">{user.fullName || 'Guest Checkout'}</p>
              <p>{user.email || 'No email left'}</p>
              {user.phone && <p>{user.phone}</p>}
              
              <div className="mt-6 pt-6 border-t border-eva-outline-variant/30">
                <p className="text-eva-on-surface font-medium mb-2">Shipping Address</p>
                <p>{addr.firstName} {addr.lastName}</p>
                <p>{addr.address}</p>
                {addr.apartment && <p>{addr.apartment}</p>}
                <p>{addr.city}, {addr.state} {addr.pincode}</p>
              </div>
            </div>
          </section>

          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
             <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Payment Info</h2>
             <div className="font-sans text-sm text-eva-on-surface-variant space-y-3">
              <div className="flex justify-between">
                <span>Method</span>
                <span className="text-eva-on-surface font-medium">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Status</span>
                <span className={order.paymentStatus === 'PAID' ? 'text-green-600 font-medium' : 'text-amber-600 font-medium'}>
                  {order.paymentStatus}
                </span>
              </div>
              {payment.razorpayPaymentId && (
                <div className="flex justify-between">
                  <span>Razorpay ID</span>
                  <span className="text-xs select-all">{payment.razorpayPaymentId}</span>
                </div>
              )}
            </div>
          </section>
        </div>

      </div>
    </div>
  );
};

export default AdminOrderDetail;
