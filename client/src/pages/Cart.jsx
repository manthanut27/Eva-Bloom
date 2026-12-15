import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { Skeleton } from '@/components/ui/skeleton';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, isCartLoading } = useCart();
  const [promoCode, setPromoCode] = useState('');

  const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

  const subtotal = cartItems.reduce(
    (sum, i) => sum + (i.priceNumber || 0) * i.quantity,
    0
  );

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (!promoCode.trim()) {
      toast.error('Enter a promo code first');
      return;
    }
    toast.success('Promo codes are applied at checkout');
  };

  if (isCartLoading) {
    return (
      <div className="bg-eva-surface min-h-screen pt-24 sm:pt-28 pb-16">
        <div className="eva-container max-w-6xl">
          <Skeleton className="h-9 w-56 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-8 space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="eva-card p-4 sm:p-6 flex gap-4 sm:gap-6">
                  <Skeleton className="w-24 h-28 sm:w-28 sm:h-36 rounded-lg flex-shrink-0" />
                  <div className="flex-grow space-y-3">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-9 w-28 mt-4" />
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="bg-eva-surface min-h-[75vh] pt-28 pb-20 px-4 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full bg-eva-surface-low border border-eva-outline-variant/60 flex items-center justify-center mb-5">
          <ShoppingBag className="w-6 h-6 text-eva-on-surface-variant" strokeWidth={1.5} />
        </div>
        <h1 className="eva-h1 mb-2">Your bag is empty</h1>
        <p className="text-eva-on-surface-variant text-sm sm:text-base max-w-sm mb-7">
          Add a ring, chain, or pair of earrings to get started.
        </p>
        <Link to="/shop" className="eva-btn-primary px-7 py-3">
          Browse the shop
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-eva-surface min-h-screen pt-24 sm:pt-28 pb-16">
      <div className="eva-container max-w-6xl">
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 mb-8 border-b border-eva-outline-variant/60">
          <div>
            <p className="eva-eyebrow mb-1">Review Order</p>
            <h1 className="eva-h1">Your bag</h1>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-eva-primary hover:text-eva-primary-hover transition-colors"
          >
            Continue shopping
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            {cartItems.map((item) => (
              <div
                key={`${item.id}_${item.variant}`}
                className="eva-card p-4 sm:p-5 flex gap-4 sm:gap-6 group"
              >
                {/* Image */}
                <div className="w-24 h-28 sm:w-28 sm:h-36 bg-eva-surface-low rounded-lg overflow-hidden flex-shrink-0 border border-eva-outline-variant/40">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Details */}
                <div className="flex-grow min-w-0 flex flex-col justify-between gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-4">
                    <div className="min-w-0">
                      <h2 className="font-serif text-lg sm:text-xl font-medium text-eva-on-surface truncate">
                        {item.name}
                      </h2>
                      {item.variant && (
                        <p className="text-xs sm:text-sm text-eva-on-surface-variant mt-0.5">
                          {item.variant}
                        </p>
                      )}
                    </div>
                    <p className="font-medium text-eva-on-surface eva-tabular text-sm sm:text-base flex-shrink-0">
                      {fmt((item.priceNumber || 0) * item.quantity)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {/* Quantity Controls */}
                    <div className="inline-flex items-center border border-eva-outline-variant rounded-lg bg-eva-surface-lowest h-9">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.variant, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="w-9 h-full flex justify-center items-center text-eva-on-surface-variant hover:text-eva-primary transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium eva-tabular">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.variant, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="w-9 h-full flex justify-center items-center text-eva-on-surface-variant hover:text-eva-primary transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id, item.variant)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-eva-on-surface-variant hover:text-eva-error transition-colors py-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="eva-card bg-eva-surface-low p-6 sm:p-7 lg:sticky lg:top-28">
              <h2 className="eva-h3 mb-5">Order summary</h2>

              <div className="space-y-3 mb-5 text-sm text-eva-on-surface-variant border-b border-eva-outline-variant/60 pb-5">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-eva-on-surface font-medium eva-tabular">{fmt(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Insured shipping</span>
                  <span className="text-eva-sage font-medium">Free</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated tax</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline mb-6">
                <span className="text-base font-medium text-eva-on-surface">Total</span>
                <span className="text-xl font-semibold text-eva-on-surface eva-tabular">{fmt(subtotal)}</span>
              </div>

              <form onSubmit={handleApplyPromo} className="mb-6">
                <label htmlFor="cart-promo" className="eva-label">
                  Gift card or promo code
                </label>
                <div className="flex gap-2">
                  <input
                    id="cart-promo"
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter code"
                    className="eva-input py-2"
                  />
                  <button type="submit" className="eva-btn-secondary px-4 py-2 flex-shrink-0">
                    Apply
                  </button>
                </div>
              </form>

              <Link
                to="/checkout"
                className="eva-btn-primary w-full py-3.5 uppercase tracking-[0.14em] text-xs font-semibold"
              >
                Proceed to checkout
                <ArrowRight className="w-4 h-4" />
              </Link>

              <p className="text-xs text-eva-on-surface-variant mt-5 text-center leading-relaxed">
                By checking out, you agree to our{' '}
                <Link to="/" className="underline hover:text-eva-primary">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/" className="underline hover:text-eva-primary">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Cart;
