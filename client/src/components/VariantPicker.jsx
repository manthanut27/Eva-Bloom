import React from 'react';

const VariantPicker = ({ type, options, selected, onChange }) => {
  return (
    <div className="font-sans mt-6">
      <div className="flex justify-between items-end mb-3">
         <span className="text-sm text-eva-on-surface-variant uppercase tracking-widest">{type}</span>
         {type === 'Size' && (
           <button className="text-[11px] text-eva-on-surface-variant border-b border-eva-on-surface-variant hover:text-eva-primary hover:border-eva-primary transition-colors">Size Guide</button>
         )}
      </div>

      <div className="flex flex-wrap gap-3">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={\`px-4 py-2 text-sm transition-all duration-300 \${
              selected === opt 
                ? 'bg-eva-primary-fixed text-eva-on-surface outline outline-1 outline-eva-primary' 
                : 'bg-transparent text-eva-on-surface-variant outline outline-1 outline-eva-outline-variant/50 hover:outline-eva-on-surface/50 hover:text-eva-on-surface'
            }\`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default VariantPicker;
