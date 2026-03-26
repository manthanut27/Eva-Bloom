import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import api from '../../lib/api';

function loadScript(src) {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, subtotal } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Dummy selected address for now, realistically this comes from an address selection flow
  const selectedAddressId = "dummy_address_id";

  const fmt = (n) => '₹' + n.toLocaleString('en-IN');

  const handlePay = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setIsProcessing(true);

    try {
      if (paymentMethod === 'razorpay') {
        const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');

        if (!res) {
          toast.error('Razorpay SDK failed to load. Are you online?');
          setIsProcessing(false);
          return;
        }

        // Step 1: Create Order
        const { data: orderRes } = await api.post('/orders', {
          addressId: selectedAddressId,
          paymentMethod: 'RAZORPAY',
        });

        const orderDetails = orderRes.data;

        // Step 2: Initialize Razorpay
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: orderDetails.amount,
          currency: orderDetails.currency,
          name: 'Eva Bloom',
          description: 'Payment for your order',
          order_id: orderDetails.razorpayOrderId,
          handler: async function (response) {
            try {
               // Step 3: Verify Payment
               await api.post('/payments/verify', {
                 razorpayOrderId: response.razorpay_order_id,
                 razorpayPaymentId: response.razorpay_payment_id,
                 razorpaySignature: response.razorpay_signature,
               });
               toast.success('Payment successful!');
               navigate('/order-success');
            } catch(err) {
               console.error('Payment verification error', err);
               toast.error('Payment verification failed');
            }
          },
          prefill: {
            name: "Jane Doe",
            email: "jane@example.com",
            contact: "9999999999"
          },
          theme: {
            color: "#1b1c19"
          }
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.on('payment.failed', function (response) {
            toast.error(response.error.description || 'Payment failed');
        });
        paymentObject.open();

      } else {
        // COD Logic
        await api.post('/payments/cod', {
          addressId: selectedAddressId,
        });
        toast.success('Order placed successfully (COD)');
        navigate('/order-success');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Could not process order. ' + (error.response?.data?.error?.message || error.message || 'Please try again.'));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-eva-surface">
      <h1 className="text-4xl font-serif text-eva-on-surface mb-10">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-10">
          
          {/* Address Section */}
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-2xl font-serif text-eva-on-surface mb-6">1. Shipping Address</h2>
            <div className="space-y-4 font-sans text-sm">
              <div className="p-4 border border-eva-primary/50 bg-eva-primary-fixed/5 relative cursor-pointer">
                <div className="absolute top-4 right-4 text-eva-primary">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                </div>
                <p className="font-medium text-eva-on-surface mb-1">Home (Default)</p>
                <p className="text-eva-on-surface-variant">Jane Doe</p>
                <p className="text-eva-on-surface-variant">123 Atelier Way, Apt 4B</p>
                <p className="text-eva-on-surface-variant">Mumbai, Maharashtra 400001</p>
                <p className="text-eva-on-surface-variant">+91 98765 43210</p>
              </div>
              <button className="text-eva-primary hover:text-eva-primary-container font-medium tracking-wide transition-colors">
                + Add New Address
              </button>
            </div>
          </section>

          {/* Payment Section */}
          <section className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
            <h2 className="text-2xl font-serif text-eva-on-surface mb-6">2. Payment Method</h2>
            <div className="space-y-4 font-sans">
              <label className="flex items-center p-4 border border-eva-outline-variant/30 cursor-pointer hover:bg-eva-surface-container-low transition-colors">
                <input 
                  type="radio" 
                  name="payment" 
                  value="razorpay"
                  checked={paymentMethod === 'razorpay'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-4 h-4 text-eva-primary focus:ring-eva-primary" 
                />
                <span className="ml-3 text-eva-on-surface flex-grow py-1">Pay via Razorpay (Cards, UPI, NetBanking)</span>
              </label>
              <label className="flex items-center p-4 border border-eva-outline-variant/30 cursor-pointer hover:bg-eva-surface-container-low transition-colors">
                <input 
                  type="radio" 
                  name="payment" 
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-4 h-4 text-eva-primary focus:ring-eva-primary" 
                />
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
                <div key={`${item.id}_${item.variant}`} className="flex justify-between items-center text-sm font-sans mb-4">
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

            <div className="mb-6 pb-6 border-b border-eva-outline-variant/30 space-y-4">
              <div className="flex gap-2">
                <input type="text" placeholder="Coupon Code" className="flex-grow bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-eva-on-surface-variant/50 focus:ring-0 focus:border-eva-primary font-sans text-sm transition-colors" />
                <button className="text-sm font-sans font-medium text-eva-primary border-b border-transparent hover:border-eva-primary transition-colors">Apply</button>
              </div>
            </div>

            <div className="space-y-3 text-sm font-sans mb-8">
              <div className="flex justify-between text-eva-on-surface-variant">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-eva-on-surface-variant">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between text-eva-on-surface font-medium text-lg pt-4 border-t border-eva-outline-variant/30 mt-4">
                <span>Total</span>
                <span>{fmt(subtotal)}</span>
              </div>
            </div>

            <button 
              onClick={handlePay}
              disabled={isProcessing || cartItems.length === 0}
              className="w-full py-4 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Pay Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
