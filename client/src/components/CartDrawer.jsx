import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, removeFromCart, updateQuantity, cartCount, subtotal } = useCart();

  const fmt = (n) => '₹' + n.toLocaleString('en-IN');

  return (
    <>
      <div
        className={`fixed inset-0 bg-eva-surface/80 backdrop-blur-sm z-[60] transition-opacity duration-500 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-eva-surface-container-lowest shadow-2xl z-[70] transform transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>

        <div className="flex justify-between items-center p-6 border-b border-eva-outline-variant/30">
          <h2 className="font-serif text-2xl text-eva-on-surface tracking-wide">
            Your Cart ({cartCount})
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-eva-on-surface-variant hover:text-eva-error transition-colors rounded-full hover:bg-eva-surface-container-low"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {cartItems.length === 0 ? (
            <p className="text-center text-eva-on-surface-variant text-sm mt-16">
              Your bag is empty.
            </p>
          ) : (
            cartItems.map((item) => (
              <div key={`${item.id}_${item.variant}`} className="flex gap-4">
                <div className="w-24 h-32 bg-eva-surface-container-low flex-shrink-0 outline outline-1 outline-eva-outline-variant/20">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover mix-blend-multiply"
                  />
                </div>
                <div className="flex flex-col flex-1 py-1">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-serif text-base text-eva-on-surface pr-4">{item.name}</span>
                    <button
                      onClick={() => removeFromCart(item.id, item.variant)}
                      className="text-eva-on-surface-variant hover:text-eva-error p-1 -mr-1"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-eva-on-surface-variant font-sans text-xs mb-3">{item.variant}</p>

                  <div className="flex justify-between items-end mt-auto">
                    <div className="flex items-center border border-eva-outline-variant/50">
                      <button
                        onClick={() => updateQuantity(item.id, item.variant, -1)}
                        className="px-2 py-1 text-eva-on-surface-variant hover:text-eva-primary hover:bg-eva-surface-container-low transition-colors"
                      >-</button>
                      <span className="px-3 py-1 font-sans text-xs text-eva-on-surface">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.variant, 1)}
                        className="px-2 py-1 text-eva-on-surface-variant hover:text-eva-primary hover:bg-eva-surface-container-low transition-colors"
                      >+</button>
                    </div>
                    <p className="font-sans text-sm font-medium text-eva-on-surface">
                      {fmt((item.priceNumber || 0) * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-eva-surface-container-low border-t border-eva-outline-variant/30">
          <div className="flex justify-between items-center mb-6 font-sans">
            <span className="text-eva-on-surface-variant text-sm uppercase tracking-widest">Subtotal</span>
            <span className="text-eva-on-surface text-xl font-medium tracking-wide">{fmt(subtotal)}</span>
          </div>
          <p className="text-eva-on-surface-variant font-sans text-xs text-center mb-6">
            Taxes and shipping calculated at checkout.
          </p>

          <Link
            to="/checkout"
            onClick={onClose}
            className="block w-full py-4 text-center text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-[0.2em] shadow-lg hover:shadow-xl"
          >
            Proceed to Checkout
          </Link>
          <button
            onClick={onClose}
            className="block w-full py-4 text-center text-xs font-sans font-medium text-eva-on-surface-variant hover:text-eva-on-surface transition-colors uppercase tracking-[0.2em] mt-2"
          >
            Continue Shopping
          </button>
        </div>

      </div>
    </>
  );
};

export default CartDrawer;
