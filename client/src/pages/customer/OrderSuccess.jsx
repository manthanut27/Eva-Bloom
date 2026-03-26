import React from 'react';
import { Link } from 'react-router-dom';

const OrderSuccess = () => {
  return (
    <div className="min-h-screen pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto text-center bg-eva-surface">
      <div className="bg-eva-surface-container-lowest p-12 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15 relative overflow-hidden">
        
        {/* Soft Background Glow */}
        <div className="absolute top-0 right-0 w-[60%] h-[60%] bg-eva-primary-fixed opacity-10 blur-[80px] pointer-events-none rounded-full transform translate-x-1/4 -translate-y-1/4" />

        <div className="w-20 h-20 mx-auto bg-eva-primary-fixed/20 rounded-full flex items-center justify-center mb-8 relative z-10">
          <svg className="w-10 h-10 text-eva-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <h1 className="text-4xl font-serif text-eva-on-surface mb-2 relative z-10">Order Confirmed</h1>
        <p className="text-lg text-eva-on-surface-variant font-serif italic mb-8 relative z-10">Thank you for your purchase.</p>
        
        <div className="bg-eva-surface-container-low p-6 font-sans text-sm mb-10 text-center mx-auto max-w-sm relative z-10">
          <p className="text-eva-on-surface-variant mb-1">Order Number</p>
          <p className="text-xl font-medium text-eva-on-surface tracking-wider">#ORD-682910</p>
        </div>

        <p className="text-eva-on-surface-variant font-sans text-sm mb-10 relative z-10">
          We've sent a confirmation email with your order details.<br />Your pieces will be meticulously packaged and dispatched shortly.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
          <Link 
            to="/account/orders/ORD-682910"
            className="px-8 py-3 text-sm font-medium text-eva-primary border border-eva-outline hover:border-eva-primary bg-transparent transition-colors uppercase tracking-widest"
          >
            View Order
          </Link>
          <Link 
            to="/shop"
            className="px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity shadow-sm uppercase tracking-widest"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
