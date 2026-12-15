import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { X, Trash2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, removeFromCart, updateQuantity, cartCount, subtotal } = useCart();

  const fmt = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-eva-on-surface/35 backdrop-blur-xs z-[60]"
            aria-hidden="true"
          />

          <Motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="fixed top-0 right-0 h-full w-full max-w-md bg-eva-surface-container-lowest border-l border-eva-outline-variant/60 shadow-[var(--shadow-eva-lift)] z-[70] flex flex-col"
          >
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-eva-outline-variant/50">
              <div className="flex items-baseline gap-2">
                <h2 className="font-serif text-2xl text-eva-on-surface">Your Bag</h2>
                <span className="eva-tabular text-xs font-sans text-eva-on-surface-variant">
                  ({cartCount})
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag"
                className="p-2 -mr-2 text-eva-on-surface-variant hover:text-eva-on-surface transition-colors rounded-lg hover:bg-eva-surface-container-low"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16 px-4">
                  <div className="w-12 h-12 rounded-full bg-eva-surface-container-low flex items-center justify-center text-eva-on-surface-variant mb-4">
                    <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <p className="font-serif text-xl text-eva-on-surface mb-1.5">Your bag is empty.</p>
                  <p className="font-sans text-sm text-eva-on-surface-variant mb-6 max-w-xs">
                    Browse the collection to add pieces here.
                  </p>
                  <Link
                    to="/shop"
                    onClick={onClose}
                    className="eva-btn-secondary !text-xs uppercase tracking-wider"
                  >
                    Browse Shop
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 pb-6 border-b border-eva-outline-variant/35 last:border-b-0 last:pb-0"
                  >
                    <div className="w-22 h-28 rounded-lg bg-eva-surface-container-low flex-shrink-0 overflow-hidden border border-eva-outline-variant/40">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <span className="font-serif text-base font-medium text-eva-on-surface leading-snug truncate">
                          {item.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-eva-on-surface-variant hover:text-eva-error p-1 -mr-1 rounded transition-colors flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                        </button>
                      </div>

                      {item.variant && (
                        <p className="text-eva-on-surface-variant font-sans text-xs mb-1">
                          {item.variant}
                        </p>
                      )}
                      {item.engravingText && (
                        <p className="text-eva-primary font-sans text-xs mb-2">
                          Engraving: &ldquo;{item.engravingText}&rdquo;
                        </p>
                      )}

                      <div className="flex justify-between items-center mt-auto pt-2">
                        <div className="inline-flex items-center rounded-lg border border-eva-outline-variant/70 bg-eva-surface">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, null, -1)}
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="p-1.5 text-eva-on-surface-variant hover:text-eva-primary disabled:opacity-40 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="eva-tabular px-3 font-sans text-xs font-medium text-eva-on-surface">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, null, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="p-1.5 text-eva-on-surface-variant hover:text-eva-primary transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="eva-tabular font-sans text-sm font-semibold text-eva-on-surface">
                          {fmt((item.priceNumber || 0) * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="p-6 bg-eva-surface-container-low border-t border-eva-outline-variant/50 space-y-4">
                <div className="flex justify-between items-baseline font-sans">
                  <span className="eva-eyebrow">Subtotal</span>
                  <span className="eva-tabular text-eva-on-surface text-xl font-semibold">
                    {fmt(subtotal)}
                  </span>
                </div>
                <p className="text-eva-on-surface-variant font-sans text-xs">
                  Shipping and taxes calculated at checkout.
                </p>

                <div className="space-y-2 pt-1">
                  <Link
                    to="/checkout"
                    onClick={onClose}
                    className="eva-btn-primary w-full py-3 text-xs uppercase tracking-[0.14em]"
                  >
                    Proceed to Checkout
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="eva-btn-ghost w-full py-2.5 text-xs uppercase tracking-[0.14em]"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </Motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
