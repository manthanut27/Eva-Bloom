import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

/* ─── helpers ─────────────────────────────────────────────── */
const fmt = (n) => '₹' + Number(n ?? 0).toLocaleString('en-IN');

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const STATUS_META = {
  PENDING: { badge: 'eva-badge eva-badge-amber', icon: Clock, label: 'Pending' },
  CONFIRMED: { badge: 'eva-badge eva-badge-primary', icon: CheckCircle2, label: 'Confirmed' },
  DISPATCHED: { badge: 'eva-badge eva-badge-primary', icon: Truck, label: 'Dispatched' },
  DELIVERED: { badge: 'eva-badge eva-badge-sage', icon: CheckCircle2, label: 'Delivered' },
  CANCELLED: { badge: 'eva-badge eva-badge-error', icon: XCircle, label: 'Cancelled' },
};

const STEPS = ['PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED'];
const STEP_RANK = { PENDING: 0, CONFIRMED: 1, DISPATCHED: 2, DELIVERED: 3, CANCELLED: -1 };

/* ─── Timeline ────────────────────────────────────────────── */
const Timeline = ({ status }) => {
  const rank = STEP_RANK[status] ?? 0;
  const cancelled = status === 'CANCELLED';

  return (
    <div className="relative pt-2 pb-2">
      <div className="relative flex justify-between">
        {/* Background track */}
        <div className="absolute top-3.5 left-[12.5%] right-[12.5%] h-0.5 bg-eva-outline-variant/60" />
        {!cancelled && (
          <div
            className="absolute top-3.5 left-[12.5%] h-0.5 bg-eva-primary transition-all duration-500"
            style={{ width: `${(rank / (STEPS.length - 1)) * 75}%` }}
          />
        )}

        {STEPS.map((step, i) => {
          const done = !cancelled && rank >= i;
          const active = !cancelled && rank === i;
          return (
            <div key={step} className="relative z-10 flex flex-col items-center gap-2 text-xs w-1/4">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
                  done
                    ? 'bg-eva-primary text-eva-on-primary shadow-xs'
                    : 'bg-eva-surface-lowest border-2 border-eva-outline-variant text-transparent'
                } ${active ? 'ring-4 ring-eva-primary/15' : ''}`}
              >
                {done && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
              </div>
              <span
                className={`text-center leading-tight ${
                  done ? 'text-eva-on-surface font-medium' : 'text-eva-on-surface-variant/70'
                }`}
              >
                {STATUS_META[step]?.label}
              </span>
            </div>
          );
        })}
      </div>

      {cancelled && (
        <p className="text-center text-eva-error text-sm mt-5 font-medium">
          This order was cancelled.
        </p>
      )}
    </div>
  );
};

/* ─── Main component ──────────────────────────────────────── */
const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data.data);
      } catch (err) {
        toast.error(err.response?.data?.error?.message || 'Order not found');
      } finally {
        setIsLoading(false);
      }
    }
    fetchOrder();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
        <div className="eva-container max-w-5xl space-y-6">
          <div className="eva-skeleton h-8 w-36" />
          <div className="eva-skeleton h-28 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 eva-skeleton h-64 w-full rounded-xl" />
            <div className="space-y-6">
              <div className="eva-skeleton h-40 w-full rounded-xl" />
              <div className="eva-skeleton h-36 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[calc(100vh-4rem)] pt-24 pb-20 flex flex-col items-center justify-center gap-4 bg-eva-surface px-4 text-center">
        <Package className="w-12 h-12 text-eva-outline/50" strokeWidth={1.25} />
        <h1 className="eva-h2">Order not found</h1>
        <p className="text-sm text-eva-on-surface-variant">
          We couldn&apos;t find an order with that ID.
        </p>
        <Link to="/account/orders" className="eva-btn-secondary mt-2">
          <ArrowLeft className="w-4 h-4" />
          Back to orders
        </Link>
      </div>
    );
  }

  const statusMeta = STATUS_META[order.status] ?? {
    badge: 'eva-badge eva-badge-neutral',
    label: order.status,
  };
  const addr = order.addressSnapshot ?? {};

  return (
    <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
      <div className="eva-container max-w-5xl">
        {/* Back */}
        <Link
          to="/account/orders"
          className="inline-flex items-center gap-2 text-sm text-eva-on-surface-variant hover:text-eva-primary transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Back to orders
        </Link>

        {/* Title row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-5 border-b border-eva-outline-variant/60 gap-4">
          <div>
            <p className="eva-eyebrow mb-1">Order details</p>
            <h1 className="eva-h1 eva-tabular">
              Order #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-eva-on-surface-variant text-sm mt-1">
              Placed on {fmtDate(order.createdAt)}
            </p>
          </div>
          <span className={`${statusMeta.badge} self-start`}>{statusMeta.label}</span>
        </div>

        {/* Timeline */}
        <div className="eva-card p-5 sm:p-8 mb-6">
          <h2 className="eva-h3 mb-5">Order status</h2>
          <Timeline status={order.status} />

          {order.trackingNumber && (
            <p className="text-xs text-eva-on-surface-variant mt-5 pt-4 border-t border-eva-outline-variant/40">
              Tracking number:{' '}
              <span className="text-eva-on-surface font-medium eva-tabular">
                {order.trackingNumber}
              </span>
            </p>
          )}

          {order.status === 'DELIVERED' && (
            <div className="mt-6 pt-5 border-t border-eva-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm text-eva-on-surface font-medium">Need to return an item?</p>
                <p className="text-xs text-eva-on-surface-variant mt-0.5">
                  Returns are accepted within 7 days of delivery.
                </p>
              </div>
              <Link to="/account/returns" className="eva-btn-secondary text-xs py-2 px-4 self-start sm:self-auto">
                Request a return
              </Link>
            </div>
          )}
        </div>

        {/* Body grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Items */}
          <div className="md:col-span-2">
            <section className="eva-card p-5 sm:p-8">
              <h2 className="eva-h3 mb-5 pb-4 border-b border-eva-outline-variant/50 flex items-center gap-2.5">
                <Package className="w-4 h-4 text-eva-primary" strokeWidth={1.75} />
                Items ordered
              </h2>
              <div className="divide-y divide-eva-outline-variant/40">
                {(order.items ?? []).map((item) => {
                  const snap = item.productSnapshot ?? {};
                  return (
                    <div key={item.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0 group">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg shrink-0 bg-eva-surface-low border border-eva-outline-variant/50 overflow-hidden">
                        {snap.image ? (
                          <img
                            src={snap.image}
                            alt={snap.name}
                            className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-6 h-6 text-eva-outline/50" strokeWidth={1.25} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-eva-on-surface font-medium text-sm truncate">
                          {snap.name ?? 'Product'}
                        </h3>
                        {snap.variant && (
                          <p className="text-eva-on-surface-variant text-xs mt-0.5">{snap.variant}</p>
                        )}
                        {item.engravingText && (
                          <p className="text-eva-on-surface-variant text-xs italic mt-0.5">
                            Engraving: &ldquo;{item.engravingText}&rdquo;
                          </p>
                        )}
                        <p className="text-eva-on-surface-variant text-xs mt-1 eva-tabular">
                          Qty {item.quantity}
                        </p>
                      </div>

                      <p className="text-eva-on-surface font-medium text-sm shrink-0 eva-tabular">
                        {fmt(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <section className="eva-card p-5 sm:p-6">
              <h2 className="text-lg font-serif font-medium text-eva-on-surface mb-4 pb-3 border-b border-eva-outline-variant/50 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-eva-primary" strokeWidth={1.75} />
                Summary
              </h2>
              <div className="space-y-2.5 text-sm">
                {order.subtotal != null && (
                  <div className="flex justify-between text-eva-on-surface-variant">
                    <span>Subtotal</span>
                    <span className="eva-tabular">{fmt(order.subtotal)}</span>
                  </div>
                )}
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-eva-sage font-medium">
                    <span>Discount</span>
                    <span className="eva-tabular">-{fmt(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-eva-on-surface-variant">
                  <span>Payment</span>
                  <span>{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Razorpay'}</span>
                </div>
                <div className="flex justify-between items-center text-eva-on-surface-variant">
                  <span>Status</span>
                  <span
                    className={
                      order.paymentStatus === 'PAID'
                        ? 'eva-badge eva-badge-sage'
                        : 'eva-badge eva-badge-amber'
                    }
                  >
                    {order.paymentStatus}
                  </span>
                </div>
                <div className="flex justify-between items-baseline font-semibold text-eva-on-surface pt-3 border-t border-eva-outline-variant/50">
                  <span>Total</span>
                  <span className="text-base eva-tabular">{fmt(order.totalAmount)}</span>
                </div>
              </div>
            </section>

            <section className="eva-card p-5 sm:p-6">
              <h2 className="text-lg font-serif font-medium text-eva-on-surface mb-4 pb-3 border-b border-eva-outline-variant/50 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-eva-primary" strokeWidth={1.75} />
                Delivery address
              </h2>
              {Object.keys(addr).length === 0 ? (
                <p className="text-eva-on-surface-variant text-sm">No address saved</p>
              ) : (
                <div className="text-sm text-eva-on-surface-variant space-y-1 leading-relaxed">
                  <p className="text-eva-on-surface font-medium">{addr.fullName}</p>
                  {addr.line1 && <p>{addr.line1}</p>}
                  {addr.line2 && <p>{addr.line2}</p>}
                  <p>{[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}</p>
                  {addr.phone && <p className="pt-1 text-xs eva-tabular">{addr.phone}</p>}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
