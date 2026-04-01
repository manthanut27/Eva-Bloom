import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Filter, ChevronDown } from 'lucide-react';
import api from '../lib/api';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating' },
];

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState('');  // '' = All
  const [sort, setSort] = useState('newest');
  const [showSortMenu, setShowSortMenu] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({ limit: '50', sort });
        if (activeCategory) params.set('category', activeCategory);

        const { data } = await api.get(`/products?${params}`);
        const list = data.data ?? [];
        setProducts(list);

        // Build unique category names from results for filtering
        const cats = [...new Set(list.map((p) => p.category?.name).filter(Boolean))];
        setCategories(cats);
      } catch {
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProducts();
  }, [activeCategory, sort]);

  const sortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label ?? 'Sort';

  return (
    <div className="bg-eva-surface min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6">

        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif text-eva-on-surface mb-4">The Atelier</h1>
          <p className="text-eva-on-surface-variant max-w-xl mx-auto font-sans">
            Explore our curated collections. Each piece is crafted to transcend time, bearing the hallmark of uncompromising quality.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-12">
          {/* Sidebar / Filters */}
          <aside className="w-full md:w-56 flex-shrink-0">
            <div className="sticky top-28">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-eva-outline/20">
                <h3 className="font-serif text-lg text-eva-on-surface">Filters</h3>
                <Filter className="w-4 h-4 text-eva-on-surface-variant" />
              </div>

              <div className="mb-8">
                <h4 className="text-xs uppercase tracking-widest text-eva-on-surface-variant mb-4 font-semibold">Category</h4>
                <ul className="space-y-3">
                  <li>
                    <button
                      onClick={() => setActiveCategory('')}
                      className={`text-sm transition-colors ${activeCategory === '' ? 'text-eva-primary font-medium' : 'text-eva-on-surface hover:text-eva-primary'}`}
                    >
                      All
                    </button>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat}>
                      <button
                        onClick={() => setActiveCategory(cat.toLowerCase())}
                        className={`text-sm transition-colors ${activeCategory === cat.toLowerCase() ? 'text-eva-primary font-medium' : 'text-eva-on-surface hover:text-eva-primary'}`}
                      >
                        {cat}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-grow">
            <div className="flex justify-between items-center mb-8">
              <p className="text-sm text-eva-on-surface-variant font-sans">
                {isLoading ? 'Loading…' : `${products.length} Results`}
              </p>

              {/* Sort dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowSortMenu((v) => !v)}
                  className="flex items-center space-x-2 text-sm text-eva-on-surface hover:text-eva-primary transition-colors"
                >
                  <span>{sortLabel}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {showSortMenu && (
                  <div className="absolute right-0 top-8 bg-eva-surface-container-lowest border border-eva-outline-variant/30 shadow-lg z-20 w-52">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => { setSort(opt.value); setShowSortMenu(false); }}
                        className={`block w-full text-left px-4 py-3 text-sm font-sans transition-colors hover:bg-eva-surface-container-low ${sort === opt.value ? 'text-eva-primary' : 'text-eva-on-surface'}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-eva-surface-container-low rounded-lg h-[350px] mb-4" />
                    <div className="h-4 bg-eva-surface-container-low rounded w-3/4 mx-auto mb-2" />
                    <div className="h-3 bg-eva-surface-container-low rounded w-1/2 mx-auto" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24">
                <p className="text-eva-on-surface-variant font-sans text-lg mb-2">No products found.</p>
                {activeCategory && (
                  <button onClick={() => setActiveCategory('')} className="text-eva-primary text-sm hover:underline">
                    Clear filter
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map((item) => (
                  <Link to={`/product/${item.slug}`} key={item.id} className="group cursor-pointer block">
                    <div className="bg-eva-surface-container-low p-6 rounded-lg mb-4 shadow-sm group-hover:shadow-lg transition-shadow duration-500 min-h-[300px] flex items-center justify-center relative overflow-hidden">
                      {item.primaryImage ? (
                        <img
                          src={item.primaryImage}
                          alt={item.name}
                          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                        />
                      ) : (
                        <div className="text-eva-on-surface-variant text-xs font-sans">No image</div>
                      )}
                      {item.isFeatured && (
                        <span className="absolute top-3 left-3 px-2 py-1 text-xs font-sans uppercase tracking-widest bg-eva-primary text-eva-on-primary">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="text-center">
                      <h3 className="font-serif text-lg text-eva-on-surface mb-1">{item.name}</h3>
                      {item.material && (
                        <p className="text-xs text-eva-on-surface-variant font-sans uppercase tracking-widest mb-1">{item.material}</p>
                      )}
                      <p className="text-eva-on-surface-variant font-medium font-sans">
                        {item.basePrice ? fmt(item.basePrice) : '—'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;
