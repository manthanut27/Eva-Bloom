import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import OrderRowSkeleton from '../../components/shared/OrderRowSkeleton';

/* ─── helpers ─────────────────────────────────────────────── */
const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const STATUS_FILTERS = ['All', 'PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'];

const STATUS_BADGE = {
  PENDING: 'eva-badge eva-badge-amber',
  CONFIRMED: 'eva-badge eva-badge-primary',
  DISPATCHED: 'eva-badge eva-badge-primary',
  DELIVERED: 'eva-badge eva-badge-sage',
  CANCELLED: 'eva-badge eva-badge-error',
};

const STATUS_LABEL = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  DISPATCHED: 'Dispatched',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

/* ─── component ───────────────────────────────────────────── */
const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });

  useEffect(() => {
    async function fetchOrders() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({ page, limit: 10 });
        if (filter !== 'All') params.set('status', filter);
        const { data } = await api.get(`/orders?${params}`);
        setOrders(data.data ?? []);
        setMeta(data.meta ?? { total: 0, totalPages: 1 });
      } catch {
        toast.error('Could not load orders');
      } finally {
        setIsLoading(false);
      }
    }
    fetchOrders();
  }, [filter, page]);

  const handleFilter = (f) => {
    setFilter(f);
    setPage(1);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
      <div className="eva-container max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-5 border-b border-eva-outline-variant/60 gap-4">
          <div>
            <Link
              to="/account/profile"
              className="text-xs font-medium text-eva-on-surface-variant hover:text-eva-primary transition-colors inline-block mb-2"
            >
              &larr; Back to account
            </Link>
            <h1 className="eva-h1">Orders</h1>
            {!isLoading && (
              <p className="text-eva-on-surface-variant text-sm mt-1 eva-tabular">
                {meta.total} {meta.total === 1 ? 'order' : 'orders'}
              </p>
            )}
          </div>

          {/* Status filter pills */}
          <div className="flex flex-wrap gap-2 text-xs">
            {STATUS_FILTERS.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => handleFilter(f)}
                  className={`px-3 py-1.5 rounded-full font-medium transition-colors border ${
                    active
                      ? 'border-eva-primary bg-eva-primary text-eva-on-primary'
                      : 'border-eva-outline-variant bg-eva-surface-lowest text-eva-on-surface-variant hover:border-eva-primary hover:text-eva-on-surface'
                  }`}
                >
                  {f === 'All' ? 'All' : STATUS_LABEL[f]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="eva-card p-4 space-y-3">
            {[...Array(5)].map((_, i) => (
              <OrderRowSkeleton key={i} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="eva-card p-12 sm:p-16 text-center">
            <ShoppingBag className="w-10 h-10 mx-auto text-eva-outline/60 mb-4" strokeWidth={1.25} />
            <h2 className="eva-h3 mb-2">
              {filter === 'All'
                ? 'No orders yet'
                : `No ${STATUS_LABEL[filter]?.toLowerCase()} orders`}
            </h2>
            <p className="text-sm text-eva-on-surface-variant mb-6">
              {filter === 'All'
                ? 'When you place an order, it will appear here.'
                : 'Try another status filter or view all orders.'}
            </p>
            {filter === 'All' ? (
              <Link to="/shop" className="eva-btn-primary">
                Browse the shop
              </Link>
            ) : (
              <button type="button" onClick={() => handleFilter('All')} className="eva-btn-secondary">
                Show all orders
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile card list */}
            <div className="md:hidden space-y-3">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  to={`/account/orders/${order.id}`}
                  className="eva-card-interactive block p-4"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <p className="font-medium text-eva-on-surface eva-tabular">
                        #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-eva-on-surface-variant mt-0.5">
                        {fmtDate(order.createdAt)}
                      </p>
                    </div>
                    <span className={STATUS_BADGE[order.status] ?? 'eva-badge eva-badge-neutral'}>
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-eva-outline-variant/40 text-sm">
                    <span className="text-eva-on-surface-variant text-xs">
                      {order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Razorpay'}
                    </span>
                    <span className="font-medium text-eva-on-surface inline-flex items-center gap-1 eva-tabular">
                      {fmt(order.totalAmount)}
                      <ChevronRight className="w-4 h-4 text-eva-outline" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block eva-card overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-eva-surface-low text-eva-on-surface-variant border-b border-eva-outline-variant/60 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="font-semibold py-3.5 pl-6 pr-4">Order</th>
                    <th className="font-semibold py-3.5 px-4">Date</th>
                    <th className="font-semibold py-3.5 px-4">Status</th>
                    <th className="font-semibold py-3.5 px-4">Payment</th>
                    <th className="font-semibold py-3.5 px-4">Total</th>
                    <th className="font-semibold py-3.5 pl-4 pr-6 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-eva-outline-variant/40">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-eva-surface-low/60 transition-colors">
                      <td className="py-4 pl-6 pr-4 font-medium text-eva-on-surface eva-tabular">
                        #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="py-4 px-4 text-eva-on-surface-variant">
                        {fmtDate(order.createdAt)}
                      </td>
                      <td className="py-4 px-4">
                        <span className={STATUS_BADGE[order.status] ?? 'eva-badge eva-badge-neutral'}>
                          {STATUS_LABEL[order.status] ?? order.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-eva-on-surface-variant">
                        {order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Razorpay'}
                      </td>
                      <td className="py-4 px-4 text-eva-on-surface font-medium eva-tabular">
                        {fmt(order.totalAmount)}
                      </td>
                      <td className="py-4 pl-4 pr-6 text-right">
                        <Link
                          to={`/account/orders/${order.id}`}
                          className="inline-flex items-center gap-1 font-medium text-eva-primary hover:text-eva-primary-hover transition-colors"
                        >
                          View
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination */}
        {!isLoading && meta.totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 mt-8 text-sm">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="eva-btn-secondary py-2 px-4 text-xs"
            >
              &larr; Previous
            </button>
            <span className="text-eva-on-surface-variant text-xs eva-tabular px-2">
              Page {page} of {meta.totalPages}
            </span>
            <button
              type="button"
              disabled={page === meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="eva-btn-secondary py-2 px-4 text-xs"
            >
              Next &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
