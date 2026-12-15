import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-eva-surface-container-low text-eva-on-surface pt-16 pb-10 border-t border-eva-outline-variant/60">
      <div className="eva-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-14">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block font-serif text-2xl tracking-[0.06em] font-medium mb-4">
              EVA BLOOM
            </Link>
            <p className="font-sans text-sm text-eva-on-surface-variant leading-relaxed max-w-xs">
              Small-batch botanical jewelry cast in recycled 18k gold and sterling silver, finished by hand in our studio.
            </p>
          </div>

          <div>
            <h3 className="eva-eyebrow mb-5">Shop</h3>
            <ul className="space-y-3 font-sans text-sm text-eva-on-surface-variant">
              <li>
                <Link to="/shop" className="hover:text-eva-primary transition-colors">
                  All Pieces
                </Link>
              </li>
              <li>
                <Link to="/shop?sort=newest" className="hover:text-eva-primary transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/account/wishlist" className="hover:text-eva-primary transition-colors">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-eva-primary transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="eva-eyebrow mb-5">Account &amp; Orders</h3>
            <ul className="space-y-3 font-sans text-sm text-eva-on-surface-variant">
              <li>
                <Link to="/login" className="hover:text-eva-primary transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/account/orders" className="hover:text-eva-primary transition-colors">
                  Order History
                </Link>
              </li>
              <li>
                <Link to="/account/returns" className="hover:text-eva-primary transition-colors">
                  Returns
                </Link>
              </li>
              <li>
                <Link to="/account/addresses" className="hover:text-eva-primary transition-colors">
                  Saved Addresses
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="eva-eyebrow mb-5">Studio Notes</h3>
            <p className="font-sans text-sm text-eva-on-surface-variant leading-relaxed mb-5">
              Occasional notes on new pieces, restocks, and studio open days.
            </p>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 text-sm font-sans text-eva-sage bg-eva-sage-soft px-3.5 py-2 rounded-lg">
                <Check className="w-4 h-4" />
                <span>You&apos;re on the list.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="relative">
                <label htmlFor="footer-newsletter" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent border-0 border-b border-eva-outline/60 text-sm text-eva-on-surface placeholder:text-eva-on-surface-variant/65 focus:outline-none focus:border-eva-primary transition-colors py-2.5 pr-10"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to studio notes"
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-eva-on-surface-variant hover:text-eva-primary transition-colors p-2 rounded-lg"
                >
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="border-t border-eva-outline-variant/60 pt-7 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-sans text-eva-on-surface-variant">
          <p>&copy; {new Date().getFullYear()} Eva Bloom. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/shop" className="hover:text-eva-primary transition-colors">
              Catalog
            </Link>
            <Link to="/account/orders" className="hover:text-eva-primary transition-colors">
              Track Order
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
