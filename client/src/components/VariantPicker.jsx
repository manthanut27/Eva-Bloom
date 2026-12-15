import React, { useState } from 'react';

const VariantPicker = ({ type, options = [], selected, onChange }) => {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div className="font-sans mt-6">
      <div className="flex justify-between items-center mb-3">
        <span className="eva-eyebrow">{type}</span>
        {type === 'Size' && (
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            aria-expanded={showGuide}
            className="text-xs text-eva-on-surface-variant underline underline-offset-4 decoration-eva-outline-variant hover:text-eva-primary hover:decoration-eva-primary transition-colors"
          >
            {showGuide ? 'Hide size guide' : 'Size guide'}
          </button>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label={type}
        className="flex flex-wrap gap-2.5"
      >
        {options.map((opt) => {
          const isSelected = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange?.(opt)}
              className={`min-w-[3rem] px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-eva-primary-fixed text-eva-on-surface border border-eva-primary shadow-[var(--shadow-eva-sm)]'
                  : 'bg-eva-surface-lowest text-eva-on-surface-variant border border-eva-outline-variant/80 hover:border-eva-on-surface/50 hover:text-eva-on-surface'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {showGuide && type === 'Size' && (
        <div className="mt-3 p-3.5 rounded-lg bg-eva-surface-container-low border border-eva-outline-variant/60 text-xs text-eva-on-surface-variant leading-relaxed">
          Measure the inside diameter of a ring that fits comfortably. Between sizes? Pick the larger size for wider bands.
        </div>
      )}
    </div>
  );
};

export default VariantPicker;
