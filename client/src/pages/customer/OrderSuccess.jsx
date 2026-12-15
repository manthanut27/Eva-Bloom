import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, Package, ShoppingBag } from 'lucide-react';

const OrderSuccess = () => {
  const { state } = useLocation();
  const orderNumber = state?.orderNumber;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-16 px-4 sm:px-6 bg-eva-surface">
      <div className="eva-card max-w-lg w-full p-8 sm:p-12 text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-eva-sage-soft text-eva-sage flex items-center justify-center mb-6">
          <Check className="w-7 h-7" strokeWidth={1.75} />
        </div>

        <p className="eva-eyebrow mb-2">Thank you</p>
        <h1 className="eva-h1 mb-3">Order confirmed</h1>
        <p className="text-sm text-eva-on-surface-variant leading-relaxed mb-7">
          We&apos;ve sent a confirmation email with your order details and will let you know as soon as
          it ships.
        </p>

        {orderNumber && (
          <div className="rounded-xl bg-eva-surface-low border border-eva-outline-variant/60 px-5 py-4 mb-8 inline-block min-w-[220px]">
            <p className="text-xs uppercase tracking-wider text-eva-on-surface-variant mb-1">
              Order number
            </p>
            <p className="text-lg font-medium text-eva-on-surface eva-tabular">#{orderNumber}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link to="/account/orders" className="eva-btn-secondary py-3 px-6">
            <Package className="w-4 h-4" />
            View orders
          </Link>
          <Link to="/shop" className="eva-btn-primary py-3 px-6">
            <ShoppingBag className="w-4 h-4" />
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
