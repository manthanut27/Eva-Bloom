import React from 'react';

const OrderTimeline = ({ status }) => {
  const steps = ['Pending', 'Confirmed', 'Dispatched', 'Delivered'];
  const currentIndex = steps.indexOf(status) === -1 ? 0 : steps.indexOf(status);

  return (
    <div className="py-8 font-sans">
      <div className="relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-eva-outline-variant/30"></div>
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-eva-primary transition-all duration-700" 
          style={{ width: \`\${(currentIndex / (steps.length - 1)) * 100}%\` }}
        ></div>
        
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const isCompleted = index <= currentIndex;
            const isCurrent = index === currentIndex;
            
            return (
              <div key={step} className="flex flex-col items-center">
                <div 
                  className={\`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors duration-500 bg-eva-surface 
                    \${isCompleted ? 'border-eva-primary' : 'border-eva-outline-variant'}
                    \${isCurrent ? 'ring-4 ring-eva-primary/20' : ''}
                  \`}
                >
                  {isCompleted && index < currentIndex ? (
                    <svg className="w-3 h-3 text-eva-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                  ) : isCurrent ? (
                     <div className="w-2 h-2 rounded-full bg-eva-primary"></div>
                  ) : null}
                </div>
                <span className={\`mt-3 text-xs tracking-widest uppercase \${isCompleted ? 'text-eva-on-surface font-medium' : 'text-eva-on-surface-variant'}\`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OrderTimeline;
