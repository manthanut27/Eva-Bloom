import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Menu, X, Search, User, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Shop', to: '/shop' },
  { label: 'New Arrivals', to: '/shop?sort=newest' },
  { label: 'Wishlist', to: '/account/wishlist' },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !searchOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, searchOpen]);

  const isAtTopHome = location.pathname === '/' && !isScrolled && !mobileOpen && !searchOpen;
  const accountPath = isAuthenticated ? '/account/orders' : '/login';

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 text-eva-on-surface backdrop-blur-md ${
          isAtTopHome
            ? 'bg-eva-surface/85 border-b border-eva-outline-variant/30 py-4'
            : 'bg-eva-surface/95 border-b border-eva-outline-variant/50 py-3.5 shadow-[var(--shadow-eva-sm)]'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="eva-container flex items-center justify-between gap-4"
        >
          {/* Mobile menu trigger */}
          <div className="flex flex-1 items-center md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="p-2 -ml-2 rounded-lg hover:bg-eva-surface-container-high/40 transition-colors"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            </button>
          </div>

          {/* Desktop left links */}
          <div className="hidden md:flex flex-1 items-center gap-8 font-sans text-xs uppercase tracking-[0.16em] font-medium">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.to === '/shop'
                  ? location.pathname === '/shop' && !location.search
                  : location.pathname + location.search === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`relative py-1 transition-colors ${
                    isActive ? 'text-eva-primary' : 'hover:text-eva-primary'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-px bg-eva-primary" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Brand wordmark */}
          <Link
            to="/"
            className="font-serif text-2xl sm:text-3xl tracking-[0.06em] font-medium flex-shrink-0 hover:opacity-80 transition-opacity"
          >
            EVA BLOOM
          </Link>

          {/* Right utility icons */}
          <div className="flex-1 flex justify-end items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search catalog"
              aria-expanded={searchOpen}
              className="p-2 rounded-lg hover:text-eva-primary transition-colors"
            >
              <Search className="w-5 h-5" strokeWidth={1.6} />
            </button>

            <Link
              to={accountPath}
              aria-label={isAuthenticated ? 'My account' : 'Sign in'}
              className="hidden sm:inline-flex p-2 rounded-lg hover:text-eva-primary transition-colors"
            >
              <User className="w-5 h-5" strokeWidth={1.6} />
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping bag${cartCount > 0 ? `, ${cartCount} items` : ''}`}
              className="relative p-2 rounded-lg hover:text-eva-primary transition-colors group"
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.6} />
              {cartCount > 0 && (
                <span className="eva-tabular absolute top-0.5 right-0.5 bg-eva-primary text-eva-on-primary text-[10px] font-semibold min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full group-hover:scale-105 transition-transform">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </nav>

        {/* Expandable inline search bar */}
        <AnimatePresence>
          {searchOpen && (
            <Motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-eva-outline-variant/40 bg-eva-surface/95 text-eva-on-surface"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="eva-container py-3 flex items-center gap-3"
              >
                <Search className="w-4 h-4 text-eva-on-surface-variant flex-shrink-0" strokeWidth={1.6} />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rings, pendants, botanical pieces..."
                  autoFocus
                  aria-label="Search products"
                  className="w-full bg-transparent text-sm font-sans text-eva-on-surface placeholder:text-eva-on-surface-variant/70 focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  className="eva-btn-primary !px-4 !py-1.5 !text-xs uppercase tracking-wider"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 text-eva-on-surface-variant hover:text-eva-on-surface rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            </Motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[60] bg-eva-on-surface/35 backdrop-blur-xs md:hidden"
              aria-hidden="true"
            />
            <Motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="fixed top-0 left-0 bottom-0 z-[70] w-72 max-w-[85vw] bg-eva-surface border-r border-eva-outline-variant/60 flex flex-col md:hidden shadow-[var(--shadow-eva-lift)]"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-eva-outline-variant/50">
                <span className="font-serif text-xl tracking-[0.06em] font-medium text-eva-on-surface">
                  EVA BLOOM
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-2 -mr-2 rounded-lg text-eva-on-surface-variant hover:text-eva-on-surface hover:bg-eva-surface-low"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6 space-y-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 px-3 rounded-lg font-sans text-sm font-medium text-eva-on-surface hover:bg-eva-surface-low hover:text-eva-primary transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to={accountPath}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 px-3 rounded-lg font-sans text-sm font-medium text-eva-on-surface hover:bg-eva-surface-low hover:text-eva-primary transition-colors"
                >
                  {isAuthenticated ? 'My Account' : 'Sign In'}
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 px-3 rounded-lg font-sans text-sm font-medium text-eva-on-surface hover:bg-eva-surface-low hover:text-eva-primary transition-colors"
                >
                  Shopping Bag ({cartCount})
                </Link>
              </div>
            </Motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
