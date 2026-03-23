import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Filter, ChevronDown } from 'lucide-react';

const Shop = () => {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", "Rings", "Necklaces", "Earrings", "Bangles", "Pendants", "Bracelets"];
  
  const products = [
    { id: 1, name: "Aurelia Diamond Pendant", price: "₹85,000", image: "https://images.unsplash.com/photo-1599643478514-4a4e06263f17?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", category: "Pendants" },
    { id: 2, name: "Adria Ring", price: "₹42,000", image: "https://images.unsplash.com/photo-1605100804763-247f66126e28?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", category: "Rings" },
    { id: 3, name: "Vesper Earrings", price: "₹65,000", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", category: "Earrings" },
    { id: 4, name: "Solene Bracelet", price: "₹1,20,000", image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", category: "Bracelets" },
    { id: 5, name: "Mira Necklace", price: "₹95,000", image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", category: "Necklaces" },
    { id: 6, name: "Luna Cuff", price: "₹1,10,000", image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", category: "Bracelets" },
  ];

  const filteredProducts = activeCategory === "All" 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <div className="bg-eva-surface min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif text-eva-on-surface mb-4">The Atelier</h1>
          <p className="text-eva-on-surface-variant max-w-xl mx-auto">
            Explore our curated collections. Each piece is crafted to transcend time, bearing the hallmark of uncompromising quality.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-12">
          {/* Sidebar / Filters */}
          <aside className="w-full md:w-64 flex-shrink-0">
            <div className="sticky top-28">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-eva-outline/20">
                <h3 className="font-serif text-lg text-eva-on-surface">Filters</h3>
                <Filter className="w-4 h-4 text-eva-on-surface-variant" />
              </div>
              
              <div className="mb-8">
                <h4 className="text-sm uppercase tracking-widest text-eva-on-surface-variant mb-4 font-semibold">Category</h4>
                <ul className="space-y-3">
                  {categories.map(cat => (
                    <li key={cat}>
                      <button 
                        onClick={() => setActiveCategory(cat)}
                        className={`text-sm transition-colors ${activeCategory === cat ? 'text-eva-primary font-medium' : 'text-eva-on-surface hover:text-eva-primary'}`}
                      >
                        {cat}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mb-8">
                <h4 className="text-sm uppercase tracking-widest text-eva-on-surface-variant mb-4 font-semibold">Material</h4>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input type="checkbox" className="w-4 h-4 rounded border-eva-outline/40 text-eva-primary focus:ring-eva-primary accent-eva-primary" />
                    <span className="text-sm text-eva-on-surface group-hover:text-eva-primary transition-colors">18kt Solid Gold</span>
                  </label>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input type="checkbox" className="w-4 h-4 rounded border-eva-outline/40 text-eva-primary focus:ring-eva-primary accent-eva-primary" />
                    <span className="text-sm text-eva-on-surface group-hover:text-eva-primary transition-colors">22kt Solid Gold</span>
                  </label>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input type="checkbox" className="w-4 h-4 rounded border-eva-outline/40 text-eva-primary focus:ring-eva-primary accent-eva-primary" />
                    <span className="text-sm text-eva-on-surface group-hover:text-eva-primary transition-colors">Diamond</span>
                  </label>
                </div>
              </div>
              
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-grow">
            <div className="flex justify-between items-center mb-8">
              <p className="text-sm text-eva-on-surface-variant">{filteredProducts.length} Results</p>
              <button className="flex items-center space-x-2 text-sm text-eva-on-surface hover:text-eva-primary transition-colors">
                <span>Sort by Featured</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((item) => (
                <Link to={`/product/${item.id}`} key={item.id} className="group cursor-pointer block">
                  <div className="bg-eva-surface-lowest ghost-border p-6 rounded-lg mb-6 shadow-sm group-hover:shadow-soft-lift transition-shadow duration-500 min-h-[350px] flex items-center justify-center relative overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out" 
                    />
                  </div>
                  <div className="text-center">
                    <h3 className="font-serif text-lg text-eva-on-surface mb-2">{item.name}</h3>
                    <p className="text-eva-on-surface-variant font-medium">{item.price}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;
