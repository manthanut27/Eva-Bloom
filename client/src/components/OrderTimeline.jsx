import React from 'react';
import { Check, XCircle } from 'lucide-react';

const STEPS = ['Pending', 'Confirmed', 'Dispatched', 'Delivered'];

const OrderTimeline = ({ status }) => {
  const normalized = String(status || '').trim().toLowerCase();

  if (normalized === 'cancelled' || normalized === 'canceled') {
    return (
      <div className="py-5 font-sans">
        <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-eva-error-soft text-eva-error border border-eva-error/20 text-sm font-medium">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          <span>Order Cancelled</span>
        </div>
      </div>
    );
  }

  const matchedIndex = STEPS.findIndex((s) => s.toLowerCase() === normalized);
  const currentIndex = matchedIndex === -1 ? 0 : matchedIndex;
  const progressPercent = (currentIndex / (STEPS.length - 1)) * 100;

  return (
    <div className="py-6 font-sans" aria-label={`Order status: ${STEPS[currentIndex]}`}>
      <div className="relative">
        {/* Track background */}
        <div
          aria-hidden="true"
          className="absolute left-3 right-3 top-3.5 h-0.5 bg-eva-outline-variant/50"
        />
        {/* Active progress */}
        <div
          aria-hidden="true"
          className="absolute left-3 top-3.5 h-0.5 bg-eva-primary transition-all duration-500 ease-[var(--ease-eva)]"
          style={{ width: `calc(${progressPercent}% - ${progressPercent === 100 ? '24px' : '12px'})` }}
        />

        <ol className="relative flex justify-between items-start gap-2">
          {STEPS.map((step, index) => {
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isReached = index <= currentIndex;

            return (
              <li
                key={step}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex flex-col items-center text-center min-w-0 flex-1"
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-300 bg-eva-surface-lowest ${
                    isReached ? 'border-eva-primary' : 'border-eva-outline-variant'
                  } ${isCurrent ? 'ring-4 ring-eva-primary/15' : ''}`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 text-eva-primary" strokeWidth={2.5} />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-eva-primary" />
                  ) : null}
                </div>
                <span
                  className={`mt-2.5 text-[10px] sm:text-xs tracking-[0.1em] uppercase leading-tight ${
                    isReached
                      ? 'text-eva-on-surface font-semibold'
                      : 'text-eva-on-surface-variant'
                  }`}
                >
                  {step}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

export default OrderTimeline;
