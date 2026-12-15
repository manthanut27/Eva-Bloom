import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, Loader2, Lock, MapPin, Plus, ShieldCheck, Tag, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import api from '../../lib/api';

function loadScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, subtotal, clearCart, isCartLoading } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);

  // Addresses
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addressLoading, setAddressLoading] = useState(true);

  // Coupons
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  useEffect(() => {
    async function fetchAddresses() {
      try {
        const { data } = await api.get('/users/addresses');
        const list = data.data ?? [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) ?? list[0];
        if (def) setSelectedAddressId(def.id);
      } catch {
        toast.error('Could not load addresses');
      } finally {
        setAddressLoading(false);
      }
    }
    fetchAddresses();
  }, []);

  const finalTotal = Math.max(0, subtotal - discountAmount);
  const fmt = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setIsValidatingCoupon(true);
    try {
      const { data } = await api.post('/orders/validate-coupon', { couponCode: couponCode.trim() });
      if (data.data.discountAmount > 0) {
        setAppliedCoupon(couponCode.trim());
        setDiscountAmount(data.data.discountAmount);
        toast.success(`Saved ${fmt(data.data.discountAmount)} with ${couponCode.trim()}`);
      } else {
        toast.error('Coupon does not apply to this order total.');
        setAppliedCoupon(null);
        setDiscountAmount(0);
      }
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Invalid or expired coupon');
      setAppliedCoupon(null);
      setDiscountAmount(0);
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setAppliedCoupon(null);
    setDiscountAmount(0);
  };

  const handlePay = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      toast.error('Your bag is empty');
      return;
    }
    if (!selectedAddressId) {
      toast.error('Please select a shipping address');
      return;
    }

    setIsProcessing(true);

    try {
      if (paymentMethod === 'razorpay') {
        const loaded = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
        if (!loaded) {
          toast.error('Payment window failed to load. Check your connection and try again.');
          return;
        }

        const { data: orderRes } = await api.post('/orders', {
          addressId: selectedAddressId,
          paymentMethod: 'RAZORPAY',
          couponCode: appliedCoupon || null,
        });

        const orderDetails = orderRes.data;

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: orderDetails.amount,
          currency: orderDetails.currency,
          name: 'Eva Bloom',
          description: 'Payment for your order',
          order_id: orderDetails.razorpayOrderId,
          handler: async function (response) {
            try {
              await api.post('/payments/verify', {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              clearCart();
              toast.success('Payment confirmed');
              navigate('/order-success', {
                state: { orderNumber: orderDetails.orderNumber },
              });
            } catch {
              toast.error('Payment verification failed');
            }
          },
          prefill: {},
          theme: { color: '#775a19' },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.on('payment.failed', (response) => {
          toast.error(response.error.description || 'Payment failed');
        });
        paymentObject.open();
      } else {
        const { data: codRes } = await api.post('/payments/cod', {
          addressId: selectedAddressId,
          couponCode: appliedCoupon || null,
        });
        clearCart();
        toast.success('Order placed');
        navigate('/order-success', {
          state: { orderNumber: codRes?.data?.orderNumber },
        });
      }
    } catch (error) {
      const msg = error.response?.data?.error?.message || error.message || 'Please try again.';
      toast.error('Could not place order. ' + msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const isLoading = isCartLoading || addressLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
        <div className="eva-container">
          <div className="eva-skeleton h-10 w-44 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="eva-skeleton h-52 w-full rounded-xl" />
              <div className="eva-skeleton h-44 w-full rounded-xl" />
            </div>
            <div className="lg:col-span-5">
              <div className="eva-skeleton h-96 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
      <div className="eva-container">
        <div className="mb-8 pb-5 border-b border-eva-outline-variant/60">
          <p className="eva-eyebrow mb-1.5">Order review</p>
          <h1 className="eva-h1">Checkout</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left column: Address & Payment */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Shipping Address */}
            <section className="eva-card p-5 sm:p-8">
              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-eva-primary-fixed text-eva-primary text-xs font-semibold flex items-center justify-center eva-tabular">
                    1
                  </span>
                  <h2 className="eva-h3">Shipping address</h2>
                </div>
                {addresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate('/account/addresses')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-eva-primary hover:text-eva-primary-hover transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add new
                  </button>
                )}
              </div>

              {addresses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-eva-outline-variant p-6 text-center space-y-3 bg-eva-surface-low/50">
                  <MapPin className="w-6 h-6 text-eva-outline mx-auto" strokeWidth={1.5} />
                  <p className="text-sm text-eva-on-surface-variant">
                    You don&apos;t have any saved addresses yet.
                  </p>
                  <button
                    type="button"
                    className="eva-btn-secondary text-xs py-2 px-4"
                    onClick={() => navigate('/account/addresses')}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add an address
                  </button>
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  {addresses.map((addr) => {
                    const selected = selectedAddressId === addr.id;
                    return (
                      <label
                        key={addr.id}
                        className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                          selected
                            ? 'border-eva-primary bg-eva-primary-fixed/30 shadow-xs'
                            : 'border-eva-outline-variant/70 hover:border-eva-outline bg-eva-surface-lowest'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          value={addr.id}
                          checked={selected}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1 w-4 h-4 text-eva-primary accent-eva-primary focus:ring-eva-primary"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-medium text-eva-on-surface">
                              {addr.label || 'Address'}
                            </span>
                            {addr.isDefault && (
                              <span className="eva-badge eva-badge-primary">Default</span>
                            )}
                          </div>
                          <p className="text-eva-on-surface">{addr.fullName}</p>
                          <p className="text-eva-on-surface-variant">
                            {addr.line1}
                            {addr.line2 ? `, ${addr.line2}` : ''}
                          </p>
                          <p className="text-eva-on-surface-variant">
                            {addr.city}, {addr.state} {addr.pincode}
                          </p>
                          <p className="text-eva-on-surface-variant text-xs mt-1 eva-tabular">
                            {addr.phone}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Step 2: Payment Method */}
            <section className="eva-card p-5 sm:p-8">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-7 h-7 rounded-full bg-eva-primary-fixed text-eva-primary text-xs font-semibold flex items-center justify-center eva-tabular">
                  2
                </span>
                <h2 className="eva-h3">Payment method</h2>
              </div>

              <div className="space-y-3 text-sm">
                <label
                  className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'razorpay'
                      ? 'border-eva-primary bg-eva-primary-fixed/30 shadow-xs'
                      : 'border-eva-outline-variant/70 hover:border-eva-outline bg-eva-surface-lowest'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 w-4 h-4 text-eva-primary accent-eva-primary focus:ring-eva-primary"
                  />
                  <div>
                    <p className="font-medium text-eva-on-surface">Pay online with Razorpay</p>
                    <p className="text-xs text-eva-on-surface-variant mt-0.5">
                      UPI, credit or debit cards, NetBanking, and wallets
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-eva-primary bg-eva-primary-fixed/30 shadow-xs'
                      : 'border-eva-outline-variant/70 hover:border-eva-outline bg-eva-surface-lowest'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 w-4 h-4 text-eva-primary accent-eva-primary focus:ring-eva-primary"
                  />
                  <div>
                    <p className="font-medium text-eva-on-surface">Cash on delivery</p>
                    <p className="text-xs text-eva-on-surface-variant mt-0.5">
                      Pay in cash or UPI when your order arrives
                    </p>
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* Right column: Order Summary */}
          <div className="lg:col-span-5">
            <div className="eva-card p-5 sm:p-8 lg:sticky lg:top-24">
              <h2 className="eva-h3 mb-5">Order summary</h2>

              <div className="space-y-4 mb-6 pb-6 border-b border-eva-outline-variant/60 max-h-72 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-lg bg-eva-surface-low border border-eva-outline-variant/50 overflow-hidden shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover mix-blend-multiply"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-eva-on-surface font-medium truncate">{item.name}</p>
                        {item.variant && (
                          <p className="text-eva-on-surface-variant text-xs truncate">{item.variant}</p>
                        )}
                        <p className="text-eva-on-surface-variant text-xs eva-tabular">
                          Qty {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="text-eva-on-surface font-medium whitespace-nowrap eva-tabular">
                      {fmt((item.priceNumber || 0) * item.quantity)}
                    </p>
                  </div>
                ))}

                {cartItems.length === 0 && (
                  <div className="py-4 text-center space-y-2">
                    <p className="text-eva-on-surface-variant text-sm">Your bag is empty.</p>
                    <Link to="/shop" className="text-xs font-medium text-eva-primary hover:underline">
                      Browse the shop
                    </Link>
                  </div>
                )}
              </div>

              {/* Coupon Input */}
              <div className="mb-6">
                {!appliedCoupon ? (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-eva-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Promo code"
                        aria-label="Promo code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="eva-input pl-9 uppercase text-xs sm:text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isValidatingCoupon || !couponCode.trim()}
                      className="eva-btn-secondary px-4 py-2 text-xs sm:text-sm shrink-0"
                    >
                      {isValidatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between rounded-lg bg-eva-sage-soft px-3.5 py-2.5 text-sm">
                    <div className="flex items-center gap-2 text-eva-sage font-medium">
                      <Check className="w-4 h-4" />
                      <span>{appliedCoupon} applied</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      aria-label="Remove coupon"
                      className="text-eva-on-surface-variant hover:text-eva-error transition-colors p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-2.5 text-sm mb-6">
                <div className="flex justify-between text-eva-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="eva-tabular">{fmt(subtotal)}</span>
                </div>
                <div className="flex justify-between text-eva-on-surface-variant">
                  <span>Shipping</span>
                  <span className="text-eva-sage font-medium">Free</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-eva-sage font-medium">
                    <span>Discount ({appliedCoupon})</span>
                    <span className="eva-tabular">-{fmt(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline text-eva-on-surface font-semibold text-base pt-3.5 border-t border-eva-outline-variant/60">
                  <span>Total</span>
                  <span className="text-xl font-serif eva-tabular">{fmt(finalTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePay}
                disabled={isProcessing || cartItems.length === 0 || !selectedAddressId}
                className="eva-btn-primary w-full py-3.5"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing…
                  </>
                ) : paymentMethod === 'cod' ? (
                  'Place order'
                ) : (
                  `Pay ${fmt(finalTotal)}`
                )}
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-eva-on-surface-variant">
                {paymentMethod === 'razorpay' ? (
                  <>
                    <Lock className="w-3.5 h-3.5 text-eva-sage" />
                    Encrypted checkout via Razorpay
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-eva-sage" />
                    Pay when your order is delivered
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
