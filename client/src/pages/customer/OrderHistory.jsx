import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, ShoppingBag } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

/* ─── helpers ─────────────────────────────────────────────── */
const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

const STATUS_FILTERS = ['All', 'PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'];

const STATUS_STYLES = {
  PENDING:    'bg-amber-100 text-amber-800',
  CONFIRMED:  'bg-blue-100 text-blue-800',
  DISPATCHED: 'bg-indigo-100 text-indigo-800',
  DELIVERED:  'bg-green-100 text-green-800',
  CANCELLED:  'bg-red-100 text-red-700',
};

const STATUS_LABEL = {
  PENDING: 'Pending', CONFIRMED: 'Confirmed',
  DISPATCHED: 'Dispatched', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
};

/* ─── skeleton row ────────────────────────────────────────── */
const SkeletonRow = () => (
  <tr className="animate-pulse border-b border-eva-outline-variant/20">
    {[...Array(5)].map((_, i) => (
      <td key={i} className="p-4">
        <div className="h-4 bg-eva-surface-container-low rounded w-24" />
      </td>
    ))}
  </tr>
);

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

  // Reset to page 1 when filter changes
  const handleFilter = (f) => {
    setFilter(f);
    setPage(1);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-eva-outline-variant/30 gap-4">
        <div>
          <h1 className="text-4xl font-serif text-eva-on-surface">Order History</h1>
          {!isLoading && (
            <p className="text-eva-on-surface-variant font-sans text-sm mt-1">
              {meta.total} {meta.total === 1 ? 'order' : 'orders'} total
            </p>
          )}
        </div>

        {/* Status filter pills */}
        <div className="flex flex-wrap gap-2 font-sans text-xs">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => handleFilter(f)}
              className={`px-3 py-1.5 uppercase tracking-wider transition-colors border ${
                filter === f
                  ? 'border-eva-primary bg-eva-primary text-eva-on-primary'
                  : 'border-eva-outline/30 text-eva-on-surface-variant hover:border-eva-primary hover:text-eva-on-surface'
              }`}
            >
              {f === 'All' ? 'All' : STATUS_LABEL[f]}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto">
        <table className="w-full text-left font-sans text-sm whitespace-nowrap">
          <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
            <tr>
              <th className="font-medium p-4 pl-6">Order</th>
              <th className="font-medium p-4">Date</th>
              <th className="font-medium p-4">Status</th>
              <th className="font-medium p-4">Payment</th>
              <th className="font-medium p-4">Total</th>
              <th className="font-medium p-4 pr-6 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-eva-outline-variant/20">
            {isLoading ? (
              [...Array(5)].map((_, i) => <SkeletonRow key={i} />)
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-16 text-center">
                  <div className="flex flex-col items-center gap-4 text-eva-on-surface-variant">
                    <ShoppingBag className="w-12 h-12 opacity-20" strokeWidth={1} />
                    <p className="text-lg font-serif">No orders yet</p>
                    <Link
                      to="/shop"
                      className="text-sm text-eva-primary hover:underline underline-offset-4 uppercase tracking-widest"
                    >
                      Start Shopping
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-eva-surface-container-low/50 transition-colors group"
                >
                  <td className="p-4 pl-6 font-medium text-eva-on-surface group-hover:text-eva-primary transition-colors">
                    #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">
                    {fmtDate(order.createdAt)}
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex px-2 py-1 text-xs tracking-wider uppercase rounded-sm ${STATUS_STYLES[order.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">
                    {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Razorpay'}
                  </td>
                  <td className="p-4 text-eva-on-surface font-medium">
                    {fmt(order.totalAmount)}
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <Link
                      to={`/account/orders/${order.id}`}
                      className="inline-flex items-center gap-1 text-eva-primary hover:text-eva-primary-container border-b border-transparent hover:border-eva-primary pb-0.5 transition-all text-sm"
                    >
                      View
                      <ChevronRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!isLoading && meta.totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8 font-sans text-sm">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 border border-eva-outline/30 text-eva-on-surface disabled:opacity-30 hover:border-eva-primary transition-colors"
          >
            ← Previous
          </button>
          <span className="text-eva-on-surface-variant">
            Page {page} of {meta.totalPages}
          </span>
          <button
            disabled={page === meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 border border-eva-outline/30 text-eva-on-surface disabled:opacity-30 hover:border-eva-primary transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
