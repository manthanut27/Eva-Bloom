import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCardSkeleton from '../components/shared/ProductCardSkeleton';
import { Skeleton } from '@/components/ui/skeleton';

const Home = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data to show skeletons
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);
  const featuredImage = "https://images.unsplash.com/photo-1599643478514-4a4e06263f17?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80";
  

  return (
    <div className="bg-eva-surface min-h-screen">
      {loading ? (
        <div className="pt-24 px-6 max-w-7xl mx-auto pb-24">
          <Skeleton className="h-64 w-full rounded-xl mb-16" />
          
          <h2 className="font-serif text-3xl md:text-5xl mb-8">Featured Curation</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
          
          <h2 className="font-serif text-3xl md:text-5xl mb-8">New Arrivals</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        </div>
      ) : (
        <>
      {/* Cinematic Hero */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 z-0 h-full w-full">
          <img 
            src="../images/Heroimage.png" 
            alt="Eva Bloom Hero" 
            className="w-full h-full object-cover object-top opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-eva-surface via-eva-surface/20 to-transparent"></div>
        </div>
        
        <div className="relative z-10 text-center px-6 mt-32 max-w-4xl mx-auto">
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-eva-on-surface mb-6 leading-tight tracking-tight shadow-sm drop-shadow-md">
            The Art of <br className="hidden md:block"/> Ethereal Beauty
          </h1>
          <p className="text-eva-on-surface-variant text-lg md:text-xl font-light mb-12 max-w-2xl mx-auto drop-shadow">
            Discover fine jewelry crafted for the discerning eye. A fusion of heritage techniques and contemporary minimalism.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link to="/shop" className="btn-primary w-full sm:w-auto text-center">
              Explore Collection
            </Link>
            <Link to="/shop?featured=true" className="btn-secondary w-full sm:w-auto text-center bg-eva-surface/50 backdrop-blur-sm">
              Discover New Arrivals
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Curations */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl md:text-5xl text-eva-on-surface mb-6">Curated For You</h2>
            <p className="text-eva-on-surface-variant italic font-serif">
              Pieces that speak to a profound sense of self. Each intimately designed to become a part of your daily narrative.
            </p>
          </div>
          <Link to="/shop" className="group flex items-center gap-3 text-eva-primary uppercase tracking-widest text-sm font-semibold hover:text-eva-primary-container transition-colors">
            <span>View All</span>
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {/* Large Card */}
          <Link to="/product/1" className="group block">
            <div className="bg-eva-surface-lowest ghost-border rounded p-6 shadow-sm group-hover:shadow-soft-lift transition-shadow duration-500 overflow-hidden mb-6 h-[60vh] md:h-[70vh] flex items-center justify-center relative">
              <img 
                src="https://images.unsplash.com/photo-1611591437281-460bfbe1220a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Solene Collection" 
                className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out"
              />
            </div>
            <h3 className="font-serif text-2xl text-eva-on-surface group-hover:text-eva-primary transition-colors mb-2">The Solene Collection</h3>
            <p className="text-eva-on-surface-variant font-light">Elegance in the form of sculpted gold and rare diamonds.</p>
          </Link>

          {/* Double small cards */}
          <div className="flex flex-col gap-8 md:gap-12">
            <Link to="/product/2" className="group block">
              <div className="bg-eva-surface-lowest ghost-border rounded p-6 shadow-sm group-hover:shadow-soft-lift transition-shadow duration-500 overflow-hidden mb-6 h-[40vh] md:h-[32vh] relative">
                <img 
                  src="https://images.unsplash.com/photo-1599643477877-530eb83abc8e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
                  alt="Necklaces" 
                  className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out"
                />
              </div>
              <h3 className="font-serif text-xl text-eva-on-surface group-hover:text-eva-primary transition-colors mb-1">Pendants & Necklaces</h3>
              <p className="text-eva-on-surface-variant font-light text-sm">Find your center</p>
            </Link>
            
            <Link to="/product/3" className="group block">
              <div className="bg-eva-surface-lowest ghost-border rounded p-6 shadow-sm group-hover:shadow-soft-lift transition-shadow duration-500 overflow-hidden mb-6 h-[40vh] md:h-[32vh] relative">
                <img 
                  src="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
                  alt="Earrings" 
                  className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out object-center"
                />
              </div>
              <h3 className="font-serif text-xl text-eva-on-surface group-hover:text-eva-primary transition-colors mb-1">Earrings</h3>
              <p className="text-eva-on-surface-variant font-light text-sm">Subtle refractions of light</p>
            </Link>
          </div>
        </div>
      </section>
      {/* Brand Ethos */}
      <section className="bg-eva-surface-low py-32">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="font-serif text-2xl md:text-4xl text-eva-on-surface leading-relaxed mb-12">
             "Our pieces aren't meant to simply be worn. They are meant to be felt, to be passed down, to become artifacts of your personal history."
          </p>
          <div className="w-16 h-px bg-eva-primary mx-auto mb-8"></div>
          <p className="uppercase tracking-widest text-sm font-semibold text-eva-on-surface-variant">The Founder</p>
        </div>
      </section>
      </>
      )}
    </div>
  );
};

export default Home;
