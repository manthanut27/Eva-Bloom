import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';

const fetchHealth = async () => {
  const { data } = await api.get('/health');
  return data;
};

const Footer = () => {
  const { data, isError, isLoading } = useQuery({
    queryKey: ['serverHealth'],
    queryFn: fetchHealth,
    retry: false
  });

  return (
    <footer className="bg-eva-surface-low border-t border-eva-outline/10 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          
          {/* Brand Col */}
          <div className="lg:col-span-1">
            <Link to="/" className="font-serif text-2xl tracking-wide text-eva-on-surface mb-6 inline-block">
              EVA BLOOM
            </Link>
            <p className="text-eva-on-surface-variant text-sm leading-relaxed max-w-sm mb-6">
              A curated atelier of fine jewelry. Rooted in heritage, designed for the modern connoisseur.
            </p>
          </div>

          {/* Links Col 1 */}
          <div>
            <h4 className="font-serif text-lg text-eva-on-surface mb-6">Explore</h4>
            <ul className="space-y-4 text-sm text-eva-on-surface-variant">
              <li><Link to="/shop" className="hover:text-eva-primary transition-colors">All Collections</Link></li>
              <li><Link to="/shop?category=Rings" className="hover:text-eva-primary transition-colors">Rings</Link></li>
              <li><Link to="/shop?category=Necklaces" className="hover:text-eva-primary transition-colors">Necklaces & Pendants</Link></li>
              <li><Link to="/shop?category=Earrings" className="hover:text-eva-primary transition-colors">Earrings</Link></li>
              <li><Link to="/shop?category=Bracelets" className="hover:text-eva-primary transition-colors">Bracelets & Bangles</Link></li>
            </ul>
          </div>

          {/* Links Col 2 */}
          <div>
            <h4 className="font-serif text-lg text-eva-on-surface mb-6">Customer Care</h4>
            <ul className="space-y-4 text-sm text-eva-on-surface-variant">
              <li><Link to="#" className="hover:text-eva-primary transition-colors">Contact Us</Link></li>
              <li><Link to="#" className="hover:text-eva-primary transition-colors">Shipping & Returns</Link></li>
              <li><Link to="#" className="hover:text-eva-primary transition-colors">Size Guide</Link></li>
              <li><Link to="#" className="hover:text-eva-primary transition-colors">Jewelry Care</Link></li>
              <li><Link to="#" className="hover:text-eva-primary transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Newsletter Col */}
          <div>
            <h4 className="font-serif text-lg text-eva-on-surface mb-6">The Inner Circle</h4>
            <p className="text-eva-on-surface-variant text-sm leading-relaxed mb-6">
              Subscribe to receive updates on new arrivals, exclusive pieces, and insider privileges.
            </p>
            <form className="flex group">
              <input 
                type="email" 
                placeholder="Email Address" 
                className="bg-transparent border-b border-eva-outline focus:border-eva-primary py-2 px-1 text-eva-on-surface outline-none w-full text-sm placeholder:text-eva-outline/50 transition-colors"
                required
              />
              <button 
                type="submit" 
                className="border-b border-eva-outline group-focus-within:border-eva-primary text-sm font-medium uppercase tracking-widest text-eva-primary hover:text-eva-on-surface transition-colors pb-2"
              >
                Join
              </button>
            </form>
          </div>

        </div>

        <div className="border-t border-eva-outline/20 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-eva-on-surface-variant">
          <p>&copy; {new Date().getFullYear()} Eva Bloom. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0 items-center">
            
            <div className="flex items-center space-x-2 border-r border-eva-outline/20 pr-6 mr-2">
              <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-500 animate-pulse' : isError || !data?.success ? 'bg-red-500' : 'bg-green-500'}`}></div>
              <span>System: {isLoading ? 'Checking...' : isError || !data?.success ? 'Offline' : 'Online'}</span>
            </div>

            <Link to="#" className="hover:text-eva-primary transition-colors">Terms of Service</Link>
            <Link to="#" className="hover:text-eva-primary transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
