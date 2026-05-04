import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import api from '../../lib/api';
import { Skeleton } from '@/components/ui/skeleton';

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
        // Auto-select default address if available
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
  const fmt = (n) => '₹' + n.toLocaleString('en-IN');

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    
    setIsValidatingCoupon(true);
    try {
      const { data } = await api.post('/orders/validate-coupon', { couponCode: couponCode.trim() });
      if (data.data.discountAmount > 0) {
        setAppliedCoupon(couponCode.trim());
        setDiscountAmount(data.data.discountAmount);
        toast.success(`Coupon applied! Savings: ${fmt(data.data.discountAmount)}`);
      } else {
        toast.error('Coupon is not applicable to an order of this amount.');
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
      toast.error('Your cart is empty');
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
          toast.error('Razorpay SDK failed to load. Are you online?');
          return;
        }

        // Step 1: Create order on backend (reads from DB cart)
        const { data: orderRes } = await api.post('/orders', {
          addressId: selectedAddressId,
          paymentMethod: 'RAZORPAY',
          couponCode: appliedCoupon || null,
        });

        const orderDetails = orderRes.data;

        // Step 2: Open Razorpay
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
              toast.success('Payment successful!');
              navigate('/order-success');
            } catch (err) {
              toast.error('Payment verification failed');
            }
          },
          prefill: {},
          theme: { color: '#1b1c19' },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.on('payment.failed', (response) => {
          toast.error(response.error.description || 'Payment failed');
        });
        paymentObject.open();

      } else {
        // COD
        await api.post('/payments/cod', { 
          addressId: selectedAddressId,
          couponCode: appliedCoupon || null,
        });
        clearCart();
        toast.success('Order placed successfully (COD)');
        navigate('/order-success');
      }
    } catch (error) {
      const msg = error.response?.data?.error?.message || error.message || 'Please try again.';
      toast.error('Could not process order. ' + msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const isLoading = isCartLoading || addressLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-eva-surface">
        <h1 className="text-4xl font-serif text-eva-on-surface mb-10">Checkout</h1>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-10">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-96 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-eva-surface">
      <h1 className="text-4xl font-serif text-eva-on-surface mb-10">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-10">

          {/* Address Section */}
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-2xl font-serif text-eva-on-surface mb-6">1. Shipping Address</h2>

            {addresses.length === 0 ? (
              <div className="space-y-4 font-sans text-sm">
                <p className="text-eva-on-surface-variant italic">No saved addresses.</p>
                <button
                  className="text-eva-primary hover:text-eva-primary-container font-medium tracking-wide transition-colors"
                  onClick={() => navigate('/account/addresses')}
                >
                  + Add an Address
                </button>
              </div>
            ) : (
              <div className="space-y-3 font-sans text-sm">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                      selectedAddressId === addr.id
                        ? 'border-eva-primary bg-eva-primary-fixed/5'
                        : 'border-eva-outline-variant/30 hover:bg-eva-surface-container-low'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      value={addr.id}
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1 w-4 h-4 text-eva-primary focus:ring-eva-primary"
                    />
                    <div>
                      <p className="font-medium text-eva-on-surface">{addr.label ?? 'Address'} {addr.isDefault && <span className="text-xs text-eva-primary ml-1">(Default)</span>}</p>
                      <p className="text-eva-on-surface-variant">{addr.fullName}</p>
                      <p className="text-eva-on-surface-variant">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                      <p className="text-eva-on-surface-variant">{addr.city}, {addr.state} {addr.pincode}</p>
                      <p className="text-eva-on-surface-variant">{addr.phone}</p>
                    </div>
                  </label>
                ))}
                <button
                  className="text-eva-primary hover:text-eva-primary-container font-medium tracking-wide transition-colors text-sm"
                  onClick={() => navigate('/account/addresses')}
                >
                  + Add New Address
                </button>
              </div>
            )}
          </section>

          {/* Payment Section */}
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-2xl font-serif text-eva-on-surface mb-6">2. Payment Method</h2>
            <div className="space-y-4 font-sans">
              <label className="flex items-center p-4 border border-eva-outline-variant/30 cursor-pointer hover:bg-eva-surface-container-low transition-colors">
                <input type="radio" name="payment" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4 text-eva-primary focus:ring-eva-primary" />
                <span className="ml-3 text-eva-on-surface flex-grow py-1">Pay via Razorpay (Cards, UPI, NetBanking)</span>
              </label>
              <label className="flex items-center p-4 border border-eva-outline-variant/30 cursor-pointer hover:bg-eva-surface-container-low transition-colors">
                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4 text-eva-primary focus:ring-eva-primary" />
                <span className="ml-3 text-eva-on-surface flex-grow py-1">Cash on Delivery (COD)</span>
              </label>
            </div>
          </section>

        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15 sticky top-24">
            <h2 className="text-2xl font-serif text-eva-on-surface mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6 pb-6 border-b border-eva-outline-variant/30 max-h-60 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm font-sans mb-4">
                  <div className="flex items-center">
                    <div className="w-16 h-16 bg-eva-surface-container-low mr-4 overflow-hidden outline outline-1 outline-eva-outline-variant/20 flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-multiply" />
                    </div>
                    <div>
                      <p className="text-eva-on-surface font-medium pr-2 max-w-[200px] truncate">{item.name}</p>
                      <p className="text-eva-on-surface-variant text-xs mt-1">{item.variant}</p>
                      <p className="text-eva-on-surface-variant text-xs tracking-wide">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="text-eva-on-surface font-medium whitespace-nowrap">{fmt((item.priceNumber || 0) * item.quantity)}</p>
                </div>
              ))}
              {cartItems.length === 0 && (
                <p className="text-eva-on-surface-variant text-sm italic py-4">Your bag is empty.</p>
              )}
            </div>

            <div className="space-y-3 text-sm font-sans mb-6">
              <div className="flex justify-between text-eva-on-surface-variant">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-eva-on-surface-variant">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-600 border-t border-eva-outline-variant/20 pt-2">
                  <span>Discount ({appliedCoupon})</span>
                  <span>-{fmt(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-eva-on-surface font-medium text-lg pt-4 border-t border-eva-outline-variant/30 mt-4">
                <span>Total</span>
                <span>{fmt(finalTotal)}</span>
              </div>
            </div>

            {/* Coupon Input */}
            <div className="mb-8">
              {!appliedCoupon ? (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 bg-transparent border border-eva-outline-variant/50 px-3 py-2 text-sm font-sans focus:outline-none focus:border-eva-primary text-eva-on-surface placeholder:text-eva-on-surface-variant/50 transition-colors uppercase"
                  />
                  <button
                    type="submit"
                    disabled={isValidatingCoupon || !couponCode.trim()}
                    className="px-4 py-2 bg-eva-surface-container-high border border-eva-outline-variant/50 hover:bg-eva-surface-container-highest transition-colors text-sm font-medium tracking-wide disabled:opacity-50"
                  >
                    {isValidatingCoupon ? '...' : 'Apply'}
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between bg-green-50/5 p-3 border border-green-500/20 text-sm font-sans">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-eva-on-surface font-medium">{appliedCoupon} applied</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-eva-on-surface-variant hover:text-red-400 text-xs tracking-wider transition-colors"
                  >
                    REMOVE
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handlePay}
              disabled={isProcessing || cartItems.length === 0 || !selectedAddressId}
              className="w-full py-4 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing…' : 'Pay Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
