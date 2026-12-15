import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Package, Truck, User, CreditCard } from 'lucide-react';
import {
  AdminPageHeader,
  AdminStatusBadge,
  AdminTableSkeleton,
} from './adminShared';
import { formatINR, formatShortDate } from './adminUtils';

const AdminOrderDetail = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [status, setStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    api
      .get(`/admin/orders/${id}`)
      .then(({ data }) => {
        setOrder(data.data);
        setStatus(data.data.status || 'PENDING');
        setTrackingNumber(data.data.trackingNumber || '');
      })
      .catch(() => toast.error('Could not load order details'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    setIsUpdating(true);
    try {
      await api.patch(`/admin/orders/${id}/status`, {
        status,
        trackingNumber: trackingNumber || undefined,
      });
      setOrder((prev) =>
        prev ? { ...prev, status, trackingNumber } : prev
      );
      toast.success('Order updated');
    } catch {
      toast.error('Could not update order');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto pb-12">
        <AdminPageHeader
          title="Order Details"
          backTo="/admin/orders"
          backLabel="Back to Orders"
        />
        <div className="eva-card">
          <AdminTableSkeleton rows={5} />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto pb-12">
        <AdminPageHeader
          title="Order Not Found"
          backTo="/admin/orders"
          backLabel="Back to Orders"
        />
        <div className="eva-card p-12 text-center">
          <p className="text-sm text-eva-on-surface-variant mb-4">
            This order could not be found.
          </p>
          <Link
            to="/admin/orders"
            className="eva-btn-primary text-xs uppercase tracking-wider px-5 py-2.5 inline-block"
          >
            Return to Orders
          </Link>
        </div>
      </div>
    );
  }

  const addr = order.addressSnapshot || {};
  const user = order.user || {};
  const payment = order.payment || {};

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        title={`Order #${order.orderNumber}`}
        subtitle={`Placed ${formatShortDate(order.createdAt)} by ${
          user.fullName || 'Guest'
        }`}
        backTo="/admin/orders"
        backLabel="Back to Orders"
        badge={<AdminStatusBadge status={order.status} />}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Order status"
              className="eva-select w-auto min-w-[150px] py-2 text-sm"
            >
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="DISPATCHED">Dispatched</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <button
              type="button"
              onClick={handleUpdateStatus}
              disabled={isUpdating}
              className="eva-btn-primary text-xs uppercase tracking-wider px-5 py-2.5 disabled:opacity-50"
            >
              {isUpdating ? 'Saving...' : 'Update Status'}
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <section className="eva-card p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-eva-outline-variant/60">
              <Package className="w-4 h-4 text-eva-primary" />
              <h2 className="text-lg font-serif font-medium text-eva-on-surface">
                Items ({order.items?.length || 0})
              </h2>
            </div>

            <div className="divide-y divide-eva-outline-variant/40">
              {order.items.map((item, idx) => {
                const snap = item.productSnapshot || {};
                return (
                  <div
                    key={idx}
                    className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm font-sans"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {snap.image && (
                        <div className="w-14 h-14 rounded bg-eva-surface-container-low border border-eva-outline-variant/60 overflow-hidden shrink-0">
                          <img
                            src={snap.image}
                            alt={snap.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <Link
                          to={`/product/${snap.slug || ''}`}
                          className="text-eva-on-surface font-medium hover:text-eva-primary transition-colors block truncate"
                        >
                          {snap.name}
                        </Link>
                        <p className="text-eva-on-surface-variant text-xs mt-0.5">
                          {snap.variant || 'Default'} · Qty {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="text-eva-on-surface font-medium eva-tabular shrink-0">
                      {formatINR(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="eva-card p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-eva-outline-variant/60">
              <Truck className="w-4 h-4 text-eva-primary" />
              <h2 className="text-lg font-serif font-medium text-eva-on-surface">
                Fulfillment
              </h2>
            </div>

            <div className="space-y-3 font-sans text-sm">
              <div>
                <label htmlFor="tracking" className="eva-label">
                  Tracking Number or URL
                </label>
                <input
                  type="text"
                  id="tracking"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="eva-input"
                  placeholder="Enter courier tracking ID or link"
                />
              </div>
              <p className="text-xs text-eva-on-surface-variant">
                Customers see this tracking number on their order page once saved.
              </p>
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <section className="eva-card p-6">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-eva-outline-variant/60">
              <User className="w-4 h-4 text-eva-primary" />
              <h2 className="text-lg font-serif font-medium text-eva-on-surface">
                Customer
              </h2>
            </div>

            <div className="font-sans text-sm text-eva-on-surface-variant space-y-1">
              <p className="text-eva-on-surface font-medium">
                {user.fullName || 'Guest Checkout'}
              </p>
              <p>{user.email || 'No email provided'}</p>
              {user.phone && <p className="eva-tabular">{user.phone}</p>}

              <div className="mt-5 pt-4 border-t border-eva-outline-variant/50 space-y-1">
                <p className="eva-eyebrow text-eva-on-surface-variant mb-2">
                  Shipping Address
                </p>
                <p className="text-eva-on-surface">
                  {addr.firstName} {addr.lastName}
                </p>
                <p>{addr.address}</p>
                {addr.apartment && <p>{addr.apartment}</p>}
                <p>
                  {addr.city}, {addr.state} {addr.pincode}
                </p>
              </div>
            </div>
          </section>

          <section className="eva-card p-6">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-eva-outline-variant/60">
              <CreditCard className="w-4 h-4 text-eva-primary" />
              <h2 className="text-lg font-serif font-medium text-eva-on-surface">
                Payment
              </h2>
            </div>

            <div className="font-sans text-sm text-eva-on-surface-variant space-y-3">
              <div className="flex justify-between items-center">
                <span>Method</span>
                <span className="text-eva-on-surface font-medium">
                  {order.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Status</span>
                <AdminStatusBadge status={order.paymentStatus} />
              </div>
              {payment.razorpayPaymentId && (
                <div className="flex justify-between items-center gap-3 pt-2 border-t border-eva-outline-variant/40">
                  <span className="shrink-0">Razorpay ID</span>
                  <span className="text-xs font-mono text-eva-on-surface select-all truncate">
                    {payment.razorpayPaymentId}
                  </span>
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
