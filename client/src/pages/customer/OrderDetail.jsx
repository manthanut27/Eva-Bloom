import React from 'react';
import { Link, useParams } from 'react-router-dom';

const OrderDetail = () => {
  const { id } = useParams();
  const orderId = id || 'ORD-682910';

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">
      
      <Link to="/account/orders" className="text-sm font-sans text-eva-on-surface-variant hover:text-eva-primary transition-colors flex items-center mb-8">
        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Orders
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b border-eva-outline-variant/30 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif text-eva-on-surface tracking-wide">Order #{orderId}</h1>
          <p className="text-eva-on-surface-variant font-sans text-sm mt-2">Placed on October 12, 2026</p>
        </div>
        <div>
           <button className="px-6 py-2 text-xs font-sans font-medium text-eva-on-surface border border-eva-outline hover:border-eva-primary bg-transparent transition-colors uppercase tracking-widest">
            Download Invoice
          </button>
        </div>
      </div>

      <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15 mb-10">
        <h2 className="text-lg font-serif text-eva-on-surface mb-8">Tracking Timeline</h2>
        
        {/* Simple visual stepper */}
        <div className="relative pt-2 pb-6">
          <div className="absolute top-5 left-8 right-8 h-px bg-eva-outline-variant/40"></div>
          <div className="absolute top-5 left-8 w-1/3 h-px bg-eva-primary transition-all duration-500"></div>
          
          <div className="flex justify-between relative z-10 w-full font-sans text-xs">
            <div className="flex flex-col items-center">
              <div className="w-6 h-6 rounded-full bg-eva-primary text-eva-on-primary flex items-center justify-center mb-2 shadow-[0_0_10px_rgba(197,160,89,0.5)]">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
              </div>
              <span className="text-eva-primary font-medium">Pending</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-6 h-6 rounded-full bg-eva-primary text-eva-on-primary flex items-center justify-center mb-2 shadow-[0_0_10px_rgba(197,160,89,0.5)]">
                <div className="w-2 h-2 bg-eva-on-primary rounded-full animate-pulse"></div>
              </div>
              <span className="text-eva-primary font-medium">Confirmed</span>
            </div>
            <div className="flex flex-col items-center opacity-40">
              <div className="w-6 h-6 rounded-full bg-eva-surface-container-high border-2 border-eva-outline-variant flex items-center justify-center mb-2"></div>
              <span className="text-eva-on-surface">Dispatched</span>
            </div>
            <div className="flex flex-col items-center opacity-40">
              <div className="w-6 h-6 rounded-full bg-eva-surface-container-high border-2 border-eva-outline-variant flex items-center justify-center mb-2"></div>
              <span className="text-eva-on-surface">Delivered</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-lg font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Items Ordered</h2>
            
            <div className="flex justify-between items-center text-sm font-sans group">
              <div className="flex items-center">
                <div className="w-20 h-20 bg-eva-surface-container-low mr-6 overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1605100804763-247f67b254a4?auto=format&fit=crop&q=80&w=400" alt="Ring" className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:scale-105 transition-transform duration-700" />
                </div>
                <div>
                  <h3 className="text-eva-on-surface font-medium text-base mb-1">Lumina Gold Ring</h3>
                  <p className="text-eva-on-surface-variant text-xs mb-1">Yellow Gold • Size 6</p>
                  <p className="text-eva-on-surface-variant text-xs">Qty: 1</p>
                </div>
              </div>
              <p className="text-eva-on-surface font-medium">₹ 45,000</p>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-lg font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Order Summary</h2>
            <div className="space-y-3 text-sm font-sans">
              <div className="flex justify-between text-eva-on-surface-variant">
                <span>Subtotal</span>
                <span>₹ 45,000</span>
              </div>
              <div className="flex justify-between text-eva-on-surface-variant">
                <span>Shipping</span>
                <span>₹ 0</span>
              </div>
              <div className="flex justify-between text-eva-on-surface font-medium pt-3 border-t border-eva-outline-variant/30">
                <span>Total</span>
                <span className="text-lg">₹ 45,000</span>
              </div>
            </div>
          </section>

          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-lg font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Shipping Info</h2>
            <div className="font-sans text-sm text-eva-on-surface-variant space-y-1">
              <p className="text-eva-on-surface font-medium mb-2">Jane Doe</p>
              <p>123 Atelier Way, Apt 4B</p>
              <p>Mumbai, Maharashtra 400001</p>
              <p className="pt-2 text-xs">Phone: +91 98765 43210</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
