import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { cartCount } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Determine if we need dark or light nav based on path (e.g. Home hero is dark)
  const isTransparent = location.pathname === '/' && !isScrolled;

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isTransparent ? 'bg-transparent text-eva-surface py-6' : 'bg-eva-surface/90 backdrop-blur-md text-eva-on-surface shadow-[0_1px_2px_rgba(27,28,25,0.05)] py-4'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        
        <div className="flex-1 flex items-center md:hidden">
           <button className="p-2 -ml-2 hover:opacity-70 transition-opacity">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
           </button>
        </div>

        <div className="hidden md:flex flex-1 items-center space-x-8 font-sans text-xs uppercase tracking-[0.2em] font-medium">
          <Link to="/shop" className="hover:text-eva-primary transition-colors">Shop</Link>
          <Link to="/shop" className="hover:text-eva-primary transition-colors">Collections</Link>
          <Link to="/" className="hover:text-eva-primary transition-colors">Bespoke</Link>
        </div>

        <Link to="/" className="font-serif text-3xl tracking-wide flex-shrink-0 mx-4 hover:opacity-80 transition-opacity">
          EVA BLOOM
        </Link>

        <div className="flex-1 flex justify-end items-center space-x-6 font-sans text-sm">
           <Link to="/" className="hidden md:block hover:text-eva-primary transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
           </Link>
           <Link to="/login" className="hidden md:block hover:text-eva-primary transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
           </Link>
           <Link to="/cart" className="relative hover:text-eva-primary transition-colors group">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
               {cartCount > 0 && (
                 <span className="absolute -top-1 -right-1 bg-eva-primary text-eva-surface text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full group-hover:scale-110 transition-transform">{cartCount}</span>
               )}
           </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
