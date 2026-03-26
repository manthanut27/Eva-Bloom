import React, { useState } from 'react';
import { Heart, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMetal, setSelectedMetal] = useState('18kt Yellow Gold');
  const { addToCart } = useCart();

  const product = {
    id: 'aurelia-diamond-ring',
    name: 'Aurelia Diamond Ring',
    priceNumber: 85000,
    image: 'https://images.unsplash.com/photo-1599643478514-4a4e06263f17?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  };

  const images = [
    'https://images.unsplash.com/photo-1599643478514-4a4e06263f17?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1599643477969-2708307238a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  ];

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Please select a ring size.');
      return;
    }
    addToCart({
      id: product.id,
      name: product.name,
      variant: `${selectedMetal}, Size ${selectedSize}`,
      priceNumber: product.priceNumber,
      image: product.image,
    });
    toast.success(`${product.name} added to your bag!`);
  };

  return (
    <div className="bg-eva-surface min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-6">

        {/* Breadcrumb */}
        <div className="text-xs uppercase tracking-widest text-eva-on-surface-variant mb-8 flex space-x-2">
          <span>Home</span><span>/</span>
          <span>Shop</span><span>/</span>
          <span>Rings</span><span>/</span>
          <span className="text-eva-on-surface font-medium">Aurelia Diamond Ring</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-16">
          {/* Image Gallery */}
          <div className="w-full lg:w-1/2 flex items-start gap-4">
            <div className="flex flex-col gap-4 w-20 flex-shrink-0">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`border-2 rounded-sm overflow-hidden ${activeImage === idx ? 'border-eva-primary' : 'border-transparent ghost-border'}`}
                >
                  <img src={img} alt="Thumbnail" className="w-full aspect-square object-cover" />
                </button>
              ))}
            </div>
            <div className="flex-grow bg-eva-surface-lowest ghost-border rounded-lg overflow-hidden flex items-center justify-center p-8 aspect-[4/5] shadow-sm">
              <img src={images[activeImage]} alt="Main product" className="w-full h-auto object-cover" />
            </div>
          </div>

          {/* Product Info */}
          <div className="w-full lg:w-1/2 pt-4">
            <h1 className="text-4xl font-serif text-eva-on-surface mb-2">Aurelia Diamond Ring</h1>
            <p className="text-2xl text-eva-on-surface-variant mb-6 font-light">₹85,000</p>

            <p className="text-eva-on-surface-variant font-light leading-relaxed mb-8">
              A masterclass in restraint. The Aurelia features a continuous sweep of pavé diamonds, culminating in a brilliant-cut center stone. Crafted to be worn standalone or stacked with your favorites.
            </p>

            {/* Metal Picker */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold uppercase tracking-widest text-eva-on-surface-variant">Metal Color</span>
                <span className="text-sm text-eva-primary font-serif italic">{selectedMetal}</span>
              </div>
              <div className="flex space-x-4">
                {[
                  { label: '18kt Yellow Gold', color: '#E5A853' },
                  { label: '18kt White Gold', color: '#E5E5E5' },
                  { label: '18kt Rose Gold', color: '#DFA992' },
                ].map(({ label, color }) => (
                  <button
                    key={label}
                    onClick={() => setSelectedMetal(label)}
                    style={{ backgroundColor: color }}
                    className={`w-8 h-8 rounded-full ${selectedMetal === label ? 'ring-2 ring-offset-4 ring-offset-eva-surface ring-eva-primary' : 'ring-1 ring-eva-outline/20'}`}
                    aria-label={label}
                  />
                ))}
              </div>
            </div>

            {/* Size Picker */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold uppercase tracking-widest text-eva-on-surface-variant">Ring Size</span>
                <button className="text-sm text-eva-primary hover:underline underline-offset-4">Size Guide</button>
              </div>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="w-full bg-transparent border-b border-eva-outline focus:border-eva-primary py-3 text-eva-on-surface outline-none appearance-none cursor-pointer"
              >
                <option value="" disabled>Select a size...</option>
                <option value="6">Size 6 (India)</option>
                <option value="7">Size 7 (India)</option>
                <option value="8">Size 8 (India)</option>
                <option value="9">Size 9 (India)</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-10">
              <button onClick={handleAddToCart} className="btn-primary flex-grow">
                Add to Cart
              </button>
              <button className="w-12 h-12 flex items-center justify-center border border-eva-outline/30 rounded text-eva-on-surface hover:border-eva-primary hover:text-eva-primary transition-colors">
                <Heart className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4 pt-8 border-t border-eva-outline/20">
              <div className="flex items-start space-x-3">
                <ShieldCheck className="w-5 h-5 text-eva-primary flex-shrink-0" strokeWidth={1.5} />
                <span className="text-sm text-eva-on-surface-variant">Certificate of Authenticity</span>
              </div>
              <div className="flex items-start space-x-3">
                <Truck className="w-5 h-5 text-eva-primary flex-shrink-0" strokeWidth={1.5} />
                <span className="text-sm text-eva-on-surface-variant">Secure, Insured Delivery</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductDetail;
