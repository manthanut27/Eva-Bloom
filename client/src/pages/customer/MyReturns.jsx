import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Plus, RotateCcw } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import ReturnRowSkeleton from '../../components/shared/ReturnRowSkeleton';

const STATUS_BADGE = {
  REQUESTED: 'eva-badge eva-badge-primary',
  APPROVED: 'eva-badge eva-badge-amber',
  REFUNDED: 'eva-badge eva-badge-sage',
  REJECTED: 'eva-badge eva-badge-error',
};

const STATUS_LABEL = {
  REQUESTED: 'Requested',
  APPROVED: 'Approved',
  REFUNDED: 'Refunded',
  REJECTED: 'Rejected',
};

const MyReturns = () => {
  const [showForm, setShowForm] = useState(false);

  const [returns, setReturns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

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
        api.get('/orders'),
      ]);
      setReturns(returnsRes.data.data || []);
      setOrders(ordersRes.data.data || []);
    } catch {
      toast.error('Could not load your returns');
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
      toast.error('Please provide a reason for the return');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/returns', { orderId: selectedOrderId, reason });
      toast.success('Return request submitted');
      setShowForm(false);
      setSelectedOrderId('');
      setReason('');
      fetchData();
    } catch (error) {
      if (error.response?.data?.error?.code === 'RETURN_ALREADY_EXISTS') {
        toast.error('A return request already exists for this order');
      } else {
        toast.error(error.response?.data?.error?.message || 'Could not submit return request');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const eligibleOrders = useMemo(() => {
    const returnedOrderIds = new Set(returns.map((r) => r.orderId));
    return orders.filter(
      (order) => order.status === 'DELIVERED' && !returnedOrderIds.has(order.id)
    );
  }, [orders, returns]);

  const fmtDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
        <div className="eva-container max-w-5xl">
          <div className="mb-8 pb-5 border-b border-eva-outline-variant/60">
            <span className="text-xs text-eva-on-surface-variant inline-block mb-2">
              &larr; Back to account
            </span>
            <h1 className="eva-h1">Returns</h1>
          </div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <ReturnRowSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
      <div className="eva-container max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-eva-outline-variant/60">
          <div>
            <Link
              to="/account/profile"
              className="text-xs font-medium text-eva-on-surface-variant hover:text-eva-primary transition-colors inline-block mb-2"
            >
              &larr; Back to account
            </Link>
            <h1 className="eva-h1">Returns</h1>
          </div>

          {!showForm && eligibleOrders.length > 0 && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="eva-btn-primary py-2 px-4 text-xs self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Request a return
            </button>
          )}
        </div>

        {showForm && (
          <div className="eva-card p-5 sm:p-8 mb-8">
            <h2 className="eva-h3 mb-5">Request a return</h2>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="order-id" className="eva-label">
                  Delivered order
                </label>
                <select
                  id="order-id"
                  required
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="eva-select"
                >
                  <option value="" disabled>
                    Select a delivered order
                  </option>
                  {eligibleOrders.map((order) => (
                    <option key={order.id} value={order.id}>
                      #{order.orderNumber} (Delivered {fmtDate(order.createdAt)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reason" className="eva-label">
                  Reason for return
                </label>
                <textarea
                  id="reason"
                  rows={4}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="eva-input resize-none"
                  placeholder="Tell us what went wrong or why you are returning this order"
                />
              </div>

              <p className="text-xs text-eva-on-surface-variant leading-relaxed">
                Returns are accepted within 30 days of delivery for items in original condition and
                packaging. Custom engraved items are final sale.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button type="submit" disabled={isSubmitting} className="eva-btn-primary">
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSubmitting ? 'Submitting…' : 'Submit request'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="eva-btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {returns.length === 0 ? (
          <div className="eva-card p-12 sm:p-16 text-center">
            <RotateCcw className="w-10 h-10 mx-auto text-eva-outline/60 mb-4" strokeWidth={1.25} />
            <h2 className="eva-h3 mb-2">No returns yet</h2>
            <p className="text-sm text-eva-on-surface-variant mb-5">
              You haven&apos;t requested any returns.
            </p>
            {eligibleOrders.length === 0 ? (
              <p className="text-xs text-eva-on-surface-variant max-w-sm mx-auto">
                Only delivered orders without an existing return request are eligible.
              </p>
            ) : (
              !showForm && (
                <button type="button" onClick={() => setShowForm(true)} className="eva-btn-primary">
                  Request a return
                </button>
              )
            )}
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {returns.map((ret) => (
                <div key={ret.id} className="eva-card p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        to={`/account/orders/${ret.orderId}`}
                        className="font-medium text-eva-on-surface hover:text-eva-primary eva-tabular"
                      >
                        #{ret.orderNumber || ret.orderId.split('-')[0].toUpperCase()}
                      </Link>
                      <p className="text-xs text-eva-on-surface-variant mt-0.5">
                        Requested {fmtDate(ret.createdAt)}
                      </p>
                    </div>
                    <span className={STATUS_BADGE[ret.status] ?? 'eva-badge eva-badge-neutral'}>
                      {STATUS_LABEL[ret.status] ?? ret.status}
                    </span>
                  </div>
                  <p className="text-sm text-eva-on-surface-variant pt-2 border-t border-eva-outline-variant/40">
                    {ret.reason}
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block eva-card overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-eva-surface-low text-eva-on-surface-variant border-b border-eva-outline-variant/60 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="font-semibold py-3.5 pl-6 pr-4">Order</th>
                    <th className="font-semibold py-3.5 px-4">Requested on</th>
                    <th className="font-semibold py-3.5 px-4">Reason</th>
                    <th className="font-semibold py-3.5 pl-4 pr-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-eva-outline-variant/40">
                  {returns.map((ret) => (
                    <tr key={ret.id} className="hover:bg-eva-surface-low/60 transition-colors">
                      <td className="py-4 pl-6 pr-4">
                        <Link
                          to={`/account/orders/${ret.orderId}`}
                          className="text-eva-on-surface font-medium hover:text-eva-primary hover:underline underline-offset-4 eva-tabular"
                        >
                          #{ret.orderNumber || ret.orderId.split('-')[0].toUpperCase()}
                        </Link>
                      </td>
                      <td className="py-4 px-4 text-eva-on-surface-variant">
                        {fmtDate(ret.createdAt)}
                      </td>
                      <td className="py-4 px-4 text-eva-on-surface-variant max-w-xs truncate" title={ret.reason}>
                        {ret.reason}
                      </td>
                      <td className="py-4 pl-4 pr-6 text-right">
                        <span className={STATUS_BADGE[ret.status] ?? 'eva-badge eva-badge-neutral'}>
                          {STATUS_LABEL[ret.status] ?? ret.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MyReturns;
