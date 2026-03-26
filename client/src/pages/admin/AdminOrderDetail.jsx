import React from 'react';
import { Link, useParams } from 'react-router-dom';

const AdminOrderDetail = () => {
  const { id } = useParams();
  const orderId = id || 'ORD-553198';

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <Link to="/admin/orders" className="text-sm font-sans text-eva-on-surface-variant hover:text-eva-primary transition-colors flex items-center mb-6">
        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Orders
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b border-eva-outline-variant/30 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif text-eva-on-surface tracking-wide">Order #{orderId}</h1>
          <p className="text-eva-on-surface-variant font-sans text-sm mt-2">Placed on October 11, 2026 by Arjun Mehta</p>
        </div>
        <div className="flex items-center gap-4">
          <select className="bg-transparent border border-eva-outline-variant py-2 px-4 text-sm font-sans text-eva-on-surface focus:ring-0 focus:border-eva-primary cursor-pointer">
            <option value="Pending">Pending</option>
            <option selected value="Confirmed">Confirmed</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <button className="px-6 py-2.5 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm">
            Update Status
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Items Summary</h2>
            <div className="flex justify-between items-center text-sm font-sans opacity-60 pointer-events-none">
               {/* Read only snapshot */}
               <div className="flex items-center">
                <div className="w-16 h-16 bg-eva-surface-container-high mr-6"></div>
                <div>
                  <h3 className="text-eva-on-surface font-medium text-base mb-1">Eternity Diamond Necklace</h3>
                  <p className="text-eva-on-surface-variant text-xs mb-1">White Gold • Default Size</p>
                  <p className="text-eva-on-surface-variant text-xs">Qty: 2</p>
                </div>
              </div>
              <p className="text-eva-on-surface font-medium">₹ 1,20,000</p>
            </div>
          </section>

          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Fulfillment</h2>
            <div className="space-y-4 font-sans text-sm">
               <div className="relative">
                  <input type="text" id="tracking" className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Tracking Number (Optional)" />
                  <label htmlFor="tracking" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">Tracking Number</label>
                </div>
                <div className="relative pt-4">
                  <input type="text" id="courier" className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Courier Partner" />
                  <label htmlFor="courier" className="absolute left-0 top-6 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:top-0 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:top-0 peer-required:peer-valid:text-xs tracking-wide">Courier Partner</label>
                </div>
            </div>
          </section>

        </div>

        {/* Right Column */}
        <div className="space-y-8">
          
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
             <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Customer Details</h2>
             <div className="font-sans text-sm text-eva-on-surface-variant space-y-1">
              <p className="text-eva-on-surface font-medium mb-1">Arjun Mehta</p>
              <p>arjun.m@example.com</p>
              <p>+91 98765 12345</p>
              
              <div className="mt-6 pt-6 border-t border-eva-outline-variant/30">
                <p className="text-eva-on-surface font-medium mb-2">Shipping Address</p>
                <p>12 Park Street, Villa 3</p>
                <p>Bengaluru, Karnataka 560001</p>
              </div>
            </div>
          </section>

          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
             <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Payment Info</h2>
             <div className="font-sans text-sm text-eva-on-surface-variant space-y-3">
              <div className="flex justify-between">
                <span>Method</span>
                <span className="text-eva-on-surface font-medium">Cash on Delivery</span>
              </div>
              <div className="flex justify-between">
                <span>Status</span>
                <span className="text-amber-600 font-medium">Pending Collection</span>
              </div>
              <div className="flex justify-between">
                <span>Razorpay ID</span>
                <span>N/A</span>
              </div>
            </div>
          </section>
        </div>

      </div>
    </div>
  );
};

export default AdminOrderDetail;
