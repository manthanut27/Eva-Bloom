import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Package, MapPin, CreditCard, Truck, CheckCircle2, Clock, XCircle } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Skeleton } from '@/components/ui/skeleton';

/* ─── helpers ─────────────────────────────────────────────── */
const fmt = (n) => '₹' + Number(n ?? 0).toLocaleString('en-IN');

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

const STATUS_STYLES = {
  PENDING:    { badge: 'bg-amber-100 text-amber-800',  icon: Clock,         label: 'Pending' },
  CONFIRMED:  { badge: 'bg-blue-100 text-blue-800',    icon: CheckCircle2,  label: 'Confirmed' },
  DISPATCHED: { badge: 'bg-indigo-100 text-indigo-800',icon: Truck,         label: 'Dispatched' },
  DELIVERED:  { badge: 'bg-green-100 text-green-800',  icon: CheckCircle2,  label: 'Delivered' },
  CANCELLED:  { badge: 'bg-red-100 text-red-700',      icon: XCircle,       label: 'Cancelled' },
};

const STEPS = ['PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED'];
const STEP_RANK = { PENDING: 0, CONFIRMED: 1, DISPATCHED: 2, DELIVERED: 3, CANCELLED: -1 };

/* ─── Timeline ────────────────────────────────────────────── */
const Timeline = ({ status }) => {
  const rank = STEP_RANK[status] ?? 0;
  const cancelled = status === 'CANCELLED';

  return (
    <div className="relative pt-3 pb-6">
      {/* track line */}
      <div className="absolute top-6 left-[calc(12.5%)] right-[calc(12.5%)] h-px bg-eva-outline-variant/40" />
      {!cancelled && (
        <div
          className="absolute top-6 left-[calc(12.5%)] h-px bg-eva-primary transition-all duration-700"
          style={{ width: `${(rank / (STEPS.length - 1)) * 75}%` }}
        />
      )}
      <div className="flex justify-between relative z-10">
        {STEPS.map((step, i) => {
          const done = !cancelled && rank >= i;
          const active = !cancelled && rank === i;
          return (
            <div key={step} className="flex flex-col items-center gap-2 font-sans text-xs w-1/4">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm transition-all duration-300 ${
                done
                  ? 'bg-eva-primary text-eva-on-primary'
                  : 'bg-eva-surface-container-high border-2 border-eva-outline-variant/50'
              } ${active ? 'ring-4 ring-eva-primary/20' : ''}`}>
                {done && (
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className={done ? 'text-eva-primary font-medium' : 'text-eva-on-surface-variant/60'}>
                {STATUS_STYLES[step]?.label}
              </span>
            </div>
          );
        })}
      </div>
      {cancelled && (
        <p className="text-center text-red-500 font-sans text-sm mt-4 font-medium">Order Cancelled</p>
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
      <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface space-y-8">
        <div className="flex items-center gap-4 mb-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 h-1 bg-eva-surface-container-low" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 h-1 bg-eva-surface-container-low" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 h-1 bg-eva-surface-container-low" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-16 w-16 rounded-md" />
                <div className="space-y-2 flex-col flex justify-center">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-4">
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-32 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center gap-4 bg-eva-surface">
        <Package className="w-16 h-16 text-eva-on-surface-variant/20" strokeWidth={1} />
        <p className="text-lg font-serif text-eva-on-surface">Order not found</p>
        <Link to="/account/orders" className="text-eva-primary text-sm hover:underline">← Back to Orders</Link>
      </div>
    );
  }

  const statusMeta = STATUS_STYLES[order.status] ?? { badge: 'bg-gray-100 text-gray-700', label: order.status };
  const addr = order.addressSnapshot ?? {};

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">

      {/* Back */}
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-2 text-sm font-sans text-eva-on-surface-variant hover:text-eva-primary transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Back to Orders
      </Link>

      {/* Title row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-6 border-b border-eva-outline-variant/30 gap-4">
        <div>
          <h1 className="text-3xl font-serif text-eva-on-surface tracking-wide">
            Order #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
          </h1>
          <p className="text-eva-on-surface-variant font-sans text-sm mt-1">
            Placed on {fmtDate(order.createdAt)}
          </p>
        </div>
        <span className={`inline-flex self-start px-3 py-1.5 text-xs tracking-widest uppercase font-sans rounded-sm ${statusMeta.badge}`}>
          {statusMeta.label}
        </span>
      </div>

      {/* Timeline */}
      <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15 mb-8">
        <h2 className="text-lg font-serif text-eva-on-surface mb-6">Order Tracking</h2>
        <Timeline status={order.status} />
        {order.trackingNumber && (
          <p className="text-xs font-sans text-eva-on-surface-variant mt-4">
            Tracking number: <span className="text-eva-on-surface font-medium">{order.trackingNumber}</span>
          </p>
        )}
        {order.status === 'DELIVERED' && (
          <div className="mt-8 pt-6 border-t border-eva-outline-variant/30 flex items-center justify-between">
            <div>
              <p className="text-sm font-sans text-eva-on-surface font-medium mb-1">Need to return an item?</p>
              <p className="text-xs font-sans text-eva-on-surface-variant">Returns are accepted within 7 days of delivery.</p>
            </div>
            <Link 
              to="/account/returns" 
              className="px-6 py-2.5 bg-eva-surface outline outline-1 outline-eva-outline hover:outline-eva-primary text-eva-on-surface hover:text-eva-primary uppercase tracking-widest text-xs font-sans transition-all rounded-sm"
            >
              Raise Return
            </Link>
          </div>
        )}
      </div>

      {/* Body grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Items */}
        <div className="md:col-span-2">
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-lg font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4 flex items-center gap-2">
              <Package className="w-4 h-4 text-eva-primary" strokeWidth={1.5} />
              Items Ordered
            </h2>
            <div className="space-y-6">
              {(order.items ?? []).map((item) => {
                const snap = item.productSnapshot ?? {};
                return (
                  <div key={item.id} className="flex items-start gap-4 group">
                    {/* Product image */}
                    <div className="w-20 h-20 flex-shrink-0 bg-eva-surface-container-low overflow-hidden outline outline-1 outline-eva-outline-variant/20">
                      {snap.image ? (
                        <img
                          src={snap.image}
                          alt={snap.name}
                          className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-eva-on-surface-variant/20" strokeWidth={1} />
                        </div>
                      )}
                    </div>
                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-eva-on-surface font-medium text-sm mb-0.5 truncate">
                        {snap.name ?? 'Product'}
                      </h3>
                      {snap.variant && (
                        <p className="text-eva-on-surface-variant text-xs mb-0.5">{snap.variant}</p>
                      )}
                      {item.engravingText && (
                        <p className="text-eva-on-surface-variant/60 text-xs italic">
                          Engraving: "{item.engravingText}"
                        </p>
                      )}
                      <p className="text-eva-on-surface-variant text-xs mt-1">Qty: {item.quantity}</p>
                    </div>
                    {/* Price */}
                    <p className="text-eva-on-surface font-medium text-sm flex-shrink-0">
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

          {/* Summary */}
          <section className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-base font-serif text-eva-on-surface mb-4 border-b border-eva-outline-variant/30 pb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-eva-primary" strokeWidth={1.5} />
              Order Summary
            </h2>
            <div className="space-y-2.5 text-sm font-sans">
              {order.subtotal != null && (
                <div className="flex justify-between text-eva-on-surface-variant">
                  <span>Subtotal</span>
                  <span>{fmt(order.subtotal)}</span>
                </div>
              )}
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{fmt(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-eva-on-surface-variant">
                <span>Payment Method</span>
                <span>{order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Razorpay'}</span>
              </div>
              <div className="flex justify-between text-eva-on-surface-variant">
                <span>Payment Status</span>
                <span className={`uppercase tracking-widest text-xs font-bold ${order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-amber-600'}`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between font-medium text-eva-on-surface pt-3 border-t border-eva-outline-variant/30">
                <span>Total</span>
                <span className="text-base">{fmt(order.totalAmount)}</span>
              </div>
            </div>
          </section>

          {/* Shipping address */}
          <section className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-base font-serif text-eva-on-surface mb-4 border-b border-eva-outline-variant/30 pb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-eva-primary" strokeWidth={1.5} />
              Delivery Address
            </h2>
            {Object.keys(addr).length === 0 ? (
              <p className="text-eva-on-surface-variant text-sm">No address saved</p>
            ) : (
              <div className="font-sans text-sm text-eva-on-surface-variant space-y-1 leading-relaxed">
                <p className="text-eva-on-surface font-medium">{addr.fullName}</p>
                {addr.line1 && <p>{addr.line1}</p>}
                {addr.line2 && <p>{addr.line2}</p>}
                <p>{[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}</p>
                {addr.phone && <p className="pt-1 text-xs">Phone: {addr.phone}</p>}
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
