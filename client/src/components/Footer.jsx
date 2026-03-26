import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-eva-surface-container-low text-eva-on-surface pt-20 pb-10 border-t border-eva-outline-variant/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          <div className="lg:col-span-1">
            <h2 className="font-serif text-2xl tracking-wide mb-6">EVA BLOOM</h2>
            <p className="font-sans text-sm text-eva-on-surface-variant leading-relaxed mb-6">
              A curated atelier of fine jewelry, crafted with exceptional artistry and uncompromising quality.
            </p>
          </div>

          <div className="lg:col-span-1">
            <h3 className="font-sans text-xs uppercase tracking-widest font-medium mb-6">Explore</h3>
            <ul className="space-y-4 font-sans text-sm text-eva-on-surface-variant">
              <li><Link to="/shop" className="hover:text-eva-primary transition-colors">Catalog</Link></li>
              <li><Link to="/shop" className="hover:text-eva-primary transition-colors">Collections</Link></li>
              <li><Link to="/" className="hover:text-eva-primary transition-colors">Bespoke Services</Link></li>
              <li><Link to="/" className="hover:text-eva-primary transition-colors">Our Story</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-1">
            <h3 className="font-sans text-xs uppercase tracking-widest font-medium mb-6">Support</h3>
            <ul className="space-y-4 font-sans text-sm text-eva-on-surface-variant">
              <li><Link to="/" className="hover:text-eva-primary transition-colors">Contact Concierge</Link></li>
              <li><Link to="/login" className="hover:text-eva-primary transition-colors">My Account</Link></li>
              <li><Link to="/" className="hover:text-eva-primary transition-colors">Shipping & Returns</Link></li>
              <li><Link to="/" className="hover:text-eva-primary transition-colors">Care Guide</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-1">
            <h3 className="font-sans text-xs uppercase tracking-widest font-medium mb-6">The Atelier Club</h3>
            <p className="font-sans text-sm text-eva-on-surface-variant leading-relaxed mb-6">
              Subscribe to receive exclusive access to new releases, private events, and editorial insights.
            </p>
            <form className="relative">
              <input 
                type="email" 
                placeholder="Email Address" 
                className="w-full bg-transparent border-0 border-b border-eva-outline text-eva-on-surface placeholder:text-eva-on-surface-variant focus:ring-0 focus:border-eva-primary transition-colors py-2 pr-10"
              />
              <button type="submit" className="absolute right-0 top-1/2 -translate-y-1/2 text-eva-on-surface-variant hover:text-eva-primary transition-colors p-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-eva-outline-variant/30 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-xs font-sans text-eva-on-surface-variant">
          <p>&copy; {new Date().getFullYear()} Eva Bloom. All rights reserved.</p>
          <div className="flex space-x-6">
            <Link to="/" className="hover:text-eva-primary transition-colors">Privacy Policy</Link>
            <Link to="/" className="hover:text-eva-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
