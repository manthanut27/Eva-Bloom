import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Skeleton } from '@/components/ui/skeleton';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, isCartLoading } = useCart();

  // Format price number back to Indian locale string
  const fmt = (n) =>
    '₹' + n.toLocaleString('en-IN');

  const subtotal = cartItems.reduce(
    (sum, i) => sum + (i.priceNumber || 0) * i.quantity,
    0
  );

  if (isCartLoading) {
    return (
      <div className="bg-eva-surface min-h-screen py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h1 className="text-4xl font-serif text-eva-on-surface mb-10 border-b border-eva-outline/20 pb-4">
            Your Shopping Bag
          </h1>
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="w-full lg:w-2/3 space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex gap-6 py-6 border-b border-eva-outline/10">
                  <Skeleton className="w-32 h-40" />
                  <div className="space-y-4">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              ))}
            </div>
            <div className="w-full lg:w-1/3">
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="bg-eva-surface min-h-screen py-24 flex flex-col items-center justify-center gap-6">
        <ShoppingBag className="w-16 h-16 text-eva-on-surface-variant opacity-30" strokeWidth={1} />
        <h1 className="text-3xl font-serif text-eva-on-surface">Your Shopping Bag is Empty</h1>
        <p className="text-eva-on-surface-variant text-sm">
          Explore our collections and add something beautiful.
        </p>
        <Link to="/shop" className="btn-primary mt-2">
          Browse Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-eva-surface min-h-screen py-16">
      <div className="max-w-6xl mx-auto px-6">

        <h1 className="text-4xl font-serif text-eva-on-surface mb-10 border-b border-eva-outline/20 pb-4">
          Your Shopping Bag
        </h1>

        <div className="flex flex-col lg:flex-row gap-12">

          {/* Cart Items List */}
          <div className="w-full lg:w-2/3">
            {cartItems.map((item) => (
              <div key={`${item.id}_${item.variant}`} className="flex gap-6 py-6 border-b border-eva-outline/10 group">
                {/* Image */}
                <div className="w-32 h-40 bg-eva-surface-lowest ghost-border rounded overflow-hidden flex-shrink-0 relative">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Details */}
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-lg text-eva-on-surface">{item.name}</h3>
                    <p className="text-sm text-eva-on-surface-variant mb-2">{item.variant}</p>
                    <p className="font-medium text-eva-on-surface-variant font-sans">
                      {fmt(item.priceNumber || 0)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    {/* Quantity Controls */}
                    <div className="flex items-center border border-eva-outline/30 rounded w-28 h-10">
                      <button
                        onClick={() => updateQuantity(item.id, item.variant, -1)}
                        className="flex-1 flex justify-center items-center text-eva-on-surface-variant hover:text-eva-primary transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="flex-1 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.variant, 1)}
                        className="flex-1 flex justify-center items-center text-eva-on-surface-variant hover:text-eva-primary transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(item.id, item.variant)}
                      className="text-eva-on-surface-variant hover:text-eva-error transition-colors flex items-center gap-2 text-sm uppercase tracking-wider"
                    >
                      <Trash2 className="w-4 h-4" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-1/3">
            <div className="bg-eva-surface-low p-8 rounded ghost-border shadow-soft-lift sticky top-32">
              <h2 className="font-serif text-2xl text-eva-on-surface mb-6">Order Summary</h2>

              <div className="space-y-4 mb-8 text-sm text-eva-on-surface-variant border-b border-eva-outline/20 pb-6">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{fmt(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div className="flex justify-between text-eva-on-surface">
                  <span>Estimated Tax</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-8 text-lg font-medium text-eva-on-surface">
                <span>Total</span>
                <span>{fmt(subtotal)}</span>
              </div>

              <div className="mb-6">
                <p className="text-xs text-eva-on-surface-variant mb-2 uppercase tracking-widest">
                  Apply Gift Card or Promo Code
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter code"
                    className="flex-grow bg-transparent border-b border-eva-outline focus:border-eva-primary py-2 text-eva-on-surface outline-none text-sm placeholder:text-eva-outline/50"
                  />
                  <button className="text-sm font-medium uppercase text-eva-primary tracking-widest hover:text-eva-on-surface transition-colors">
                    Apply
                  </button>
                </div>
              </div>

              <Link
                to="/checkout"
                className="btn-primary block w-full text-center uppercase tracking-[0.2em] font-semibold"
              >
                Proceed to Checkout
              </Link>

              <p className="text-xs text-eva-on-surface-variant mt-6 text-center leading-relaxed">
                By proceeding to checkout, you agree to our{' '}
                <Link to="/" className="underline hover:text-eva-primary">Terms of Service</Link>
                {' '}and{' '}
                <Link to="/" className="underline hover:text-eva-primary">Privacy Policy</Link>.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Cart;
