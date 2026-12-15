import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, Search, X } from 'lucide-react';
import api from '../lib/api';
import ProductCardSkeleton from '../components/shared/ProductCardSkeleton';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating' },
];

const Shop = () => {
  const { category: routeCategory } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const initialCategory = routeCategory
    ? routeCategory.toLowerCase()
    : (searchParams.get('category') || '').toLowerCase();

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [featuredOnly, setFeaturedOnly] = useState(searchParams.get('featured') === 'true');
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('search') || searchParams.get('q') || ''
  );
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Sync if URL route param or query params change (e.g. Navbar search)
  useEffect(() => {
    if (routeCategory !== undefined) {
      setActiveCategory(routeCategory.toLowerCase());
    }
  }, [routeCategory]);

  useEffect(() => {
    const q = searchParams.get('search') ?? searchParams.get('q');
    if (q !== null) setSearchQuery(q);
    if (searchParams.has('featured')) {
      setFeaturedOnly(searchParams.get('featured') === 'true');
    }
    if (searchParams.has('sort')) {
      setSort(searchParams.get('sort') || 'newest');
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({ limit: '50', sort });
        if (activeCategory) params.set('category', activeCategory);

        const { data } = await api.get(`/products?${params}`);
        if (!active) return;

        const list = data.data ?? [];
        setProducts(list);

        // Preserve known categories so switching filters doesn't hide sibling options
        const cats = [...new Set(list.map((p) => p.category?.name).filter(Boolean))];
        setCategories((prev) => [...new Set([...prev, ...cats])]);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    fetchProducts();
    return () => {
      active = false;
    };
  }, [activeCategory, sort]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      if (featuredOnly && !item.isFeatured) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchName = item.name?.toLowerCase().includes(q);
        const matchMaterial = item.material?.toLowerCase().includes(q);
        const matchCategory = item.category?.name?.toLowerCase().includes(q);
        if (!matchName && !matchMaterial && !matchCategory) return false;
      }
      return true;
    });
  }, [products, featuredOnly, searchQuery]);

  const sortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label ?? 'Sort';
  const hasActiveFilters = Boolean(activeCategory || featuredOnly || searchQuery.trim());

  const clearAllFilters = () => {
    setActiveCategory('');
    setFeaturedOnly(false);
    setSearchQuery('');
    setSearchParams({});
  };

  return (
    <div className="bg-eva-surface min-h-screen pt-24 sm:pt-28 pb-12 sm:pb-16">
      <div className="eva-container">
        {/* Header */}
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="eva-eyebrow mb-2">Catalogue</p>
          <h1 className="eva-h1 mb-3 capitalize">
            {activeCategory || (featuredOnly ? 'New & Featured' : 'All Jewelry')}
          </h1>
          <p className="text-eva-on-surface-variant text-sm sm:text-base">
            Solid 18k gold, sterling silver, and natural stones. Filter by category or sort by price.
          </p>
        </div>

        {/* Mobile Category Pills + Search */}
        <div className="flex flex-col gap-4 mb-8 md:hidden">
          <div className="relative">
            <Search className="w-4 h-4 text-eva-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rings, gold, pendants..."
              aria-label="Search jewelry"
              className="eva-input pl-10"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveCategory('')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                activeCategory === ''
                  ? 'bg-eva-primary text-eva-on-primary border-eva-primary'
                  : 'bg-eva-surface-lowest text-eva-on-surface-variant border-eva-outline-variant'
              }`}
            >
              All
            </button>
            {categories.map((cat) => {
              const val = cat.toLowerCase();
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(val)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                    activeCategory === val
                      ? 'bg-eva-primary text-eva-on-primary border-eva-primary'
                      : 'bg-eva-surface-lowest text-eva-on-surface-variant border-eva-outline-variant'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden md:block w-56 flex-shrink-0">
            <div className="sticky top-28 space-y-8">
              <div className="flex items-center justify-between pb-3 border-b border-eva-outline-variant/60">
                <h2 className="font-serif text-lg font-medium text-eva-on-surface">Filters</h2>
                <SlidersHorizontal className="w-4 h-4 text-eva-on-surface-variant" />
              </div>

              {/* Search */}
              <div>
                <label htmlFor="shop-search" className="eva-label">Search</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-eva-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="shop-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ring, 18k, pearl..."
                    className="eva-input pl-9 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <h3 className="eva-eyebrow mb-3">Category</h3>
                <ul className="space-y-1.5">
                  <li>
                    <button
                      onClick={() => setActiveCategory('')}
                      className={`w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors ${
                        activeCategory === ''
                          ? 'bg-eva-primary-fixed text-eva-primary font-medium'
                          : 'text-eva-on-surface-variant hover:text-eva-on-surface hover:bg-eva-surface-low'
                      }`}
                    >
                      All pieces
                    </button>
                  </li>
                  {categories.map((cat) => {
                    const val = cat.toLowerCase();
                    return (
                      <li key={cat}>
                        <button
                          onClick={() => setActiveCategory(val)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors ${
                            activeCategory === val
                              ? 'bg-eva-primary-fixed text-eva-primary font-medium'
                              : 'text-eva-on-surface-variant hover:text-eva-on-surface hover:bg-eva-surface-low'
                          }`}
                        >
                          {cat}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Featured toggle */}
              <div className="pt-2 border-t border-eva-outline-variant/50">
                <label className="flex items-center gap-2.5 cursor-pointer text-sm text-eva-on-surface">
                  <input
                    type="checkbox"
                    checked={featuredOnly}
                    onChange={(e) => setFeaturedOnly(e.target.checked)}
                    className="rounded border-eva-outline-variant text-eva-primary focus:ring-eva-primary"
                  />
                  <span>Featured pieces only</span>
                </label>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-eva-primary hover:text-eva-primary-hover transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear all filters
                </button>
              )}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-grow min-w-0">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6 pb-4 border-b border-eva-outline-variant/50">
              <p className="text-sm text-eva-on-surface-variant">
                {isLoading
                  ? 'Loading pieces…'
                  : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'piece' : 'pieces'}`}
              </p>

              {/* Sort dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowSortMenu((v) => !v)}
                  aria-expanded={showSortMenu}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-eva-outline-variant bg-eva-surface-lowest text-sm text-eva-on-surface hover:border-eva-primary transition-colors"
                >
                  <span className="text-eva-on-surface-variant">Sort:</span>
                  <span className="font-medium">{sortLabel}</span>
                  <ChevronDown className="w-4 h-4 text-eva-on-surface-variant" />
                </button>
                {showSortMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowSortMenu(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 top-11 bg-eva-surface-lowest border border-eva-outline-variant rounded-xl shadow-soft-lift z-20 w-52 py-1 overflow-hidden">
                      {SORT_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => {
                            setSort(opt.value);
                            setShowSortMenu(false);
                          }}
                          className={`block w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-eva-surface-low ${
                            sort === opt.value
                              ? 'text-eva-primary font-medium bg-eva-primary-fixed/40'
                              : 'text-eva-on-surface'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                {[...Array(8)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="eva-card text-center py-16 px-6">
                <h2 className="eva-h3 mb-2">Nothing matches those filters.</h2>
                <p className="text-sm text-eva-on-surface-variant mb-6 max-w-md mx-auto">
                  Try another category or clear your search to see the full catalog.
                </p>
                {hasActiveFilters && (
                  <button onClick={clearAllFilters} className="eva-btn-secondary">
                    Show all pieces
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                {filteredProducts.map((item) => (
                  <Link
                    to={`/product/${item.slug}`}
                    key={item.id}
                    className="group block"
                  >
                    <div className="eva-card-interactive overflow-hidden mb-3">
                      <div className="aspect-[4/5] bg-eva-surface-low relative overflow-hidden flex items-center justify-center">
                        {item.primaryImage ? (
                          <img
                            src={item.primaryImage}
                            alt={item.name}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <span className="text-eva-on-surface-variant text-xs">No image</span>
                        )}
                        {item.isFeatured && (
                          <span className="eva-badge eva-badge-primary absolute top-3 left-3 shadow-xs">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="px-1">
                      {item.material && (
                        <p className="eva-eyebrow text-[10px] mb-1 truncate">{item.material}</p>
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;
