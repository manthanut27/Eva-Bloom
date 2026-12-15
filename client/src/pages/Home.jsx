import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
const MotionDiv = motion.div;
import api from '../lib/api';
import ProductCardSkeleton from '../components/shared/ProductCardSkeleton';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const COLLECTIONS = [
  {
    title: 'The Solene Ring',
    description: '18k yellow gold with a low-set oval diamond.',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80',
    to: '/shop',
    featured: true,
  },
  {
    title: 'Pendants & Chains',
    description: 'Fine cable chains and pressed-petal lockets.',
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=700&q=80',
    to: '/shop',
  },
  {
    title: 'Studs & Hoops',
    description: 'Lightweight silhouettes balanced for daily wear.',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=700&q=80',
    to: '/shop',
  },
];

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'BIS Hallmarked 18k Gold',
    detail: 'Every piece is stamped for purity and comes with a signed certificate.',
  },
  {
    icon: Truck,
    title: 'Insured Express Shipping',
    detail: 'Dispatched in tamper-evident packaging with full transit coverage.',
  },
  {
    icon: RotateCcw,
    title: '30-Day Returns & Resizing',
    detail: 'One complimentary resize within 30 days of delivery.',
  },
];

const fadeUp = {
  initial: { opacity: 1, y: 0 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
};

const Home = () => {
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/products?limit=4&sort=newest')
      .then(({ data }) => {
        if (active) {
          setRecentProducts(data.data ?? []);
        }
      })
      .catch(() => {
        if (active) setRecentProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-eva-surface min-h-screen">
      {/* Editorial Hero */}
      <section className="relative min-h-[84vh] lg:min-h-[90vh] w-full flex items-end sm:items-center overflow-hidden pt-20 pb-14 sm:pb-0">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/Heroimage.png"
            alt="Eva Bloom 18k gold botanical ring"
            className="w-full h-full object-cover object-top sm:object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-eva-surface via-eva-surface/55 to-eva-surface/10 sm:bg-gradient-to-r sm:from-eva-surface/95 sm:via-eva-surface/65 sm:to-transparent" />
        </div>

        <div className="eva-container relative z-10">
          <MotionDiv
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl"
          >
            <p className="eva-eyebrow text-eva-primary mb-4">
              Hallmarked 18k Gold &amp; Botanical Motifs
            </p>
            <h1 className="eva-display mb-5">
              Quiet gold, <br className="hidden sm:block" />
              shaped by hand.
            </h1>
            <p className="text-eva-on-surface-variant text-base sm:text-lg leading-relaxed mb-8 max-w-md">
              Fine rings, pendants, and earrings cast in small batches with recycled 18k gold and conflict-free stones.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <Link to="/shop" className="eva-btn-primary px-7 py-3.5 text-center">
                Shop the collection
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop?featured=true"
                className="eva-btn-secondary px-7 py-3.5 text-center bg-eva-surface-lowest/85 backdrop-blur-sm"
              >
                New arrivals
              </Link>
            </div>
          </MotionDiv>
        </div>
      </section>

      {/* Featured Silhouettes */}
      <section className="eva-section eva-container">
        <MotionDiv
          {...fadeUp}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14"
        >
          <div className="max-w-lg">
            <p className="eva-eyebrow mb-2">From the bench</p>
            <h2 className="eva-h1 mb-3">Three ways to start</h2>
            <p className="text-eva-on-surface-variant text-sm sm:text-base">
              Everyday weight, solid clasps, and settings made to stay comfortable from morning to night.
            </p>
          </div>
          <Link
            to="/shop"
            className="group inline-flex items-center gap-2 text-eva-primary text-xs font-semibold uppercase tracking-[0.14em] hover:text-eva-primary-hover transition-colors self-start md:self-auto"
          >
            <span>Browse all jewelry</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </MotionDiv>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
          {/* Primary Feature Card */}
          <MotionDiv {...fadeUp} className="md:col-span-7">
            <Link to={COLLECTIONS[0].to} className="group block">
              <div className="eva-card-interactive overflow-hidden p-0 mb-4">
                <div className="aspect-[4/4] sm:aspect-[16/13] md:aspect-[4/4] lg:aspect-[5/4] bg-eva-surface-low overflow-hidden relative">
                  <img
                    src={COLLECTIONS[0].image}
                    alt={COLLECTIONS[0].title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-4 px-1">
                <div>
                  <h3 className="eva-h3 group-hover:text-eva-primary transition-colors">
                    {COLLECTIONS[0].title}
                  </h3>
                  <p className="text-sm text-eva-on-surface-variant mt-1">
                    {COLLECTIONS[0].description}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-eva-outline group-hover:text-eva-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
              </div>
            </Link>
          </MotionDiv>

          {/* Secondary Stacked Cards */}
          <div className="md:col-span-5 flex flex-col gap-6 lg:gap-8">
            {COLLECTIONS.slice(1).map((item) => (
              <MotionDiv {...fadeUp} key={item.title}>
                <Link to={item.to} className="group block">
                  <div className="eva-card-interactive overflow-hidden p-0 mb-3">
                    <div className="aspect-[16/10] bg-eva-surface-low overflow-hidden relative">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 px-1">
                    <div>
                      <h3 className="font-serif text-xl font-medium text-eva-on-surface group-hover:text-eva-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-eva-on-surface-variant mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-eva-outline group-hover:text-eva-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
                  </div>
                </Link>
              </MotionDiv>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Pieces from Catalog */}
      <section className="py-12 sm:py-16 border-t border-eva-outline-variant/50 bg-eva-surface-low/50">
        <div className="eva-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="eva-eyebrow mb-2">Fresh from the studio</p>
              <h2 className="eva-h2">Recent releases</h2>
            </div>
            <Link
              to="/shop?sort=newest"
              className="group inline-flex items-center gap-2 text-eva-primary text-xs font-semibold uppercase tracking-[0.14em] hover:text-eva-primary-hover transition-colors"
            >
              <span>See all new pieces</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
              {[...Array(4)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : recentProducts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
              {recentProducts.map((item) => (
                <Link
                  to={`/product/${item.slug}`}
                  key={item.id}
                  className="group block"
                >
                  <div className="eva-card-interactive overflow-hidden mb-3">
                    <div className="aspect-[4/5] bg-eva-surface-low relative overflow-hidden">
                      {item.primaryImage ? (
                        <img
                          src={item.primaryImage}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-eva-on-surface-variant">
                          No photo
                        </div>
                      )}
                      {item.isFeatured && (
                        <span className="eva-badge eva-badge-primary absolute top-3 left-3 shadow-xs">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="px-1">
                    {item.category?.name && (
                      <p className="eva-eyebrow text-[10px] mb-1">{item.category.name}</p>
                    )}
                    <h3 className="font-serif text-base sm:text-lg font-medium text-eva-on-surface group-hover:text-eva-primary transition-colors line-clamp-1">
                      {item.name}
                    </h3>
                    <p className="text-sm text-eva-on-surface-variant eva-tabular mt-0.5">
                      {item.basePrice ? fmt(item.basePrice) : '—'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="eva-card p-8 sm:p-10 text-center max-w-xl mx-auto">
              <p className="text-eva-on-surface-variant text-sm mb-4">
                Our full catalog is available in the shop.
              </p>
              <Link to="/shop" className="eva-btn-primary">
                Go to shop
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Studio Note */}
      <section className="eva-section bg-eva-surface-low border-y border-eva-outline-variant/45">
        <MotionDiv {...fadeUp} className="eva-container max-w-3xl text-center">
          <p className="eva-eyebrow text-eva-primary mb-5">Studio Note</p>
          <blockquote className="font-serif text-2xl sm:text-3xl lg:text-4xl text-eva-on-surface leading-snug font-normal mb-8">
            &ldquo;Good jewelry shouldn&rsquo;t sit in a velvet box waiting for a special occasion. We cast every piece to handle daily wear, water, and decades of hands.&rdquo;
          </blockquote>
          <div className="w-12 h-px bg-eva-primary/60 mx-auto mb-4" />
          <p className="text-xs uppercase tracking-[0.16em] font-semibold text-eva-on-surface-variant">
            Meera Kulkarni &middot; Founder &amp; Goldsmith
          </p>
        </MotionDiv>
      </section>

      {/* Trust Strip */}
      <section className="py-12 sm:py-16 eva-container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {TRUST_ITEMS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div key={item.title} className="eva-card p-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-eva-primary-fixed text-eva-primary flex items-center justify-center flex-shrink-0">
                  <IconComponent className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-medium text-eva-on-surface mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-eva-on-surface-variant leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Home;
