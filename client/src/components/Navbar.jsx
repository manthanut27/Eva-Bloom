import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  return (
    <>
      <header 
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          isScrolled ? 'bg-eva-surface/90 backdrop-blur-md shadow-soft-lift py-4' : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex justify-between items-center">
          
          {/* Mobile Menu Button */}
          <button 
            className="lg:hidden text-eva-on-surface"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Desktop Left Nav */}
          <nav className="hidden lg:flex items-center space-x-8 text-sm uppercase tracking-widest font-medium text-eva-on-surface-variant">
            <Link to="/shop" className="hover:text-eva-primary transition-colors">Shop</Link>
            <Link to="/shop?category=Rings" className="hover:text-eva-primary transition-colors">Rings</Link>
            <Link to="/shop?category=Necklaces" className="hover:text-eva-primary transition-colors">Necklaces</Link>
            <Link to="/shop?category=Earrings" className="hover:text-eva-primary transition-colors">Earrings</Link>
          </nav>

          {/* Logo */}
          <div className="absolute left-1/2 transform -translate-x-1/2 text-center">
            <Link to="/" className="font-serif text-3xl font-medium tracking-wide text-eva-on-surface">
              EVA BLOOM
            </Link>
          </div>

          {/* Right Icons */}
          <div className="flex items-center space-x-5 lg:space-x-6 text-eva-on-surface">
            <button className="hover:text-eva-primary transition-colors hidden sm:block">
              <Search className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <Link to="/account" className="hover:text-eva-primary transition-colors hidden sm:block">
              <User className="w-5 h-5" strokeWidth={1.5} />
            </Link>
            <Link to="/wishlist" className="hover:text-eva-primary transition-colors hidden sm:block">
              <Heart className="w-5 h-5" strokeWidth={1.5} />
            </Link>
            <Link to="/cart" className="hover:text-eva-primary transition-colors relative">
              <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
              <span className="absolute -top-1 -right-2 bg-eva-primary text-eva-on-primary text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                2
              </span>
            </Link>
          </div>

        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div 
        className={`fixed inset-0 bg-eva-surface z-40 transition-transform duration-500 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:hidden pt-24 px-6`}
      >
        <nav className="flex flex-col space-y-8 text-xl font-serif text-eva-on-surface">
          <Link to="/shop">Shop All</Link>
          <Link to="/shop?category=Rings">Rings</Link>
          <Link to="/shop?category=Necklaces">Necklaces</Link>
          <Link to="/shop?category=Earrings">Earrings</Link>
          <hr className="border-eva-outline/20" />
          <Link to="/account" className="flex items-center space-x-4"><User className="w-5 h-5"/> <span>Account</span></Link>
          <Link to="/wishlist" className="flex items-center space-x-4"><Heart className="w-5 h-5"/> <span>Wishlist</span></Link>
        </nav>
      </div>
    </>
  );
};

export default Navbar;
