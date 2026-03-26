import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ id, name, price, image, hoverImage, category, isNew }) => {
  return (
    <div className="group font-sans">
      <div className="relative aspect-[4/5] bg-eva-surface-container-low mb-4 overflow-hidden outline outline-1 outline-eva-outline-variant/15 hover:outline-eva-primary/30 transition-all duration-300">
        
        {isNew && (
           <span className="absolute top-4 left-4 z-10 px-2.5 py-1 bg-eva-surface/90 text-[10px] font-medium uppercase tracking-[0.2em] text-eva-on-surface backdrop-blur-sm shadow-sm">
             New
           </span>
        )}

        <button className="absolute top-4 right-4 z-10 p-2 text-eva-on-surface-variant hover:text-eva-error transition-colors bg-eva-surface/0 hover:bg-eva-surface/80 rounded-full backdrop-blur-0 hover:backdrop-blur-sm shadow-none hover:shadow-sm">
           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
        </button>

        <Link to={\`/product/\${id || '101'}\`} className="block w-full h-full relative">
          <img 
            src={image || 'https://images.unsplash.com/photo-1605100804763-247f67b254a4?auto=format&fit=crop&q=80&w=400'} 
            alt={name} 
            className={\`object-cover w-full h-full mix-blend-multiply transition-opacity duration-700 ease-in-out \${hoverImage ? 'group-hover:opacity-0' : 'group-hover:scale-105'}\`} 
          />
          {hoverImage && (
             <img 
              src={hoverImage} 
              alt={\`\${name} alternate\`} 
              className="absolute inset-0 object-cover w-full h-full mix-blend-multiply opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-in-out" 
            />
          )}
        </Link>
      </div>

      <div className="text-center px-2">
        {category && <p className="text-eva-on-surface-variant text-[11px] uppercase tracking-widest mb-1.5">{category}</p>}
        <Link to={\`/product/\${id || '101'}\`}>
          <h3 className="font-serif text-lg text-eva-on-surface hover:text-eva-primary transition-colors tracking-wide mb-1 leading-snug">{name}</h3>
        </Link>
        <p className="text-eva-on-surface-variant text-sm tracking-wide">{price}</p>
      </div>
    </div>
  );
};

export default ProductCard;
