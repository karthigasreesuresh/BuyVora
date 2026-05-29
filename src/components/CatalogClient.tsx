'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { Search, SlidersHorizontal, RotateCcw, X, Star } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  rating: number;
  stock: number;
}

interface CatalogClientProps {
  products: Product[];
  categories: string[];
}

export default function CatalogClient({ products, categories }: CatalogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read current parameters from URL
  const currentSearch = searchParams.get('search') || '';
  const currentCategory = searchParams.get('category') || 'All';
  const currentPriceMin = searchParams.get('priceMin') || '';
  const currentPriceMax = searchParams.get('priceMax') || '';
  const currentRatingMin = searchParams.get('ratingMin') || '';
  const currentSortBy = searchParams.get('sortBy') || '';

  // Local filter states
  const [searchVal, setSearchVal] = useState(currentSearch);
  const [priceMinVal, setPriceMinVal] = useState(currentPriceMin);
  const [priceMaxVal, setPriceMaxVal] = useState(currentPriceMax);
  const [ratingMinVal, setRatingMinVal] = useState(currentRatingMin);
  const [sortByVal, setSortByVal] = useState(currentSortBy);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync state if URL changes directly
  useEffect(() => {
    setSearchVal(currentSearch);
  }, [currentSearch]);

  // Apply filters by pushing to router
  const applyFilters = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    
    // Process updates
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === 'All' || (key === 'sortBy' && value === '')) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    router.push(`${pathname}?${params.toString()}`);
  };

  // Trigger search on submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({ search: searchVal });
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchVal('');
    setPriceMinVal('');
    setPriceMaxVal('');
    setRatingMinVal('');
    setSortByVal('');
    router.push(pathname);
    setShowMobileFilters(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Page Title */}
      <div className="mb-10 text-center sm:text-left">
        <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
          The Storefront
        </h1>
        <p className="text-sm text-stone-500 font-light mt-2">
          Discover our curated collection of contemporary luxury pieces.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 items-start">
        
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block space-y-8 sticky top-28 bg-white dark:bg-[#171715] p-6 rounded-2xl border border-stone-200/50 dark:border-stone-850/50">
          <div className="flex justify-between items-center pb-4 border-b border-stone-100 dark:border-stone-800/40">
            <h3 className="text-sm font-semibold tracking-wider text-stone-800 dark:text-stone-200 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#c5a880]" />
              FILTERS
            </h3>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold tracking-wider text-stone-400 hover:text-[#c5a880] flex items-center gap-1 focus:outline-none"
            >
              <RotateCcw className="w-3 h-3" />
              RESET
            </button>
          </div>

          {/* Category Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-450">Category</h4>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => applyFilters({ category: 'All' })}
                className={`text-left text-sm py-1 px-2 rounded-lg font-light transition-all ${
                  currentCategory === 'All'
                    ? 'bg-[#c5a880]/15 text-[#c5a880] font-medium'
                    : 'text-stone-600 dark:text-stone-450 hover:text-[#c5a880] dark:hover:text-white'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => applyFilters({ category: cat })}
                  className={`text-left text-sm py-1 px-2 rounded-lg font-light transition-all ${
                    currentCategory === cat
                      ? 'bg-[#c5a880]/15 text-[#c5a880] font-medium'
                      : 'text-stone-600 dark:text-stone-450 hover:text-[#c5a880] dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-450">Price Range</h4>
            <div className="flex items-center gap-3">
              <input
                type="number"
                placeholder="Min ($)"
                value={priceMinVal}
                onChange={(e) => setPriceMinVal(e.target.value)}
                onBlur={() => applyFilters({ priceMin: priceMinVal })}
                className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-lg text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
              <span className="text-stone-400 font-light">-</span>
              <input
                type="number"
                placeholder="Max ($)"
                value={priceMaxVal}
                onChange={(e) => setPriceMaxVal(e.target.value)}
                onBlur={() => applyFilters({ priceMax: priceMaxVal })}
                className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-lg text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
            </div>
          </div>

          {/* Rating Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-450">Minimum Rating</h4>
            <div className="flex flex-col gap-2">
              {[4.5, 4.0, 3.5].map((stars) => (
                <button
                  key={stars}
                  onClick={() => {
                    const val = stars.toString();
                    setRatingMinVal(ratingMinVal === val ? '' : val);
                    applyFilters({ ratingMin: ratingMinVal === val ? '' : val });
                  }}
                  className={`text-left text-sm py-1.5 px-2 rounded-lg font-light flex items-center gap-2 transition-all ${
                    currentRatingMin === stars.toString()
                      ? 'bg-[#c5a880]/15 text-[#c5a880] font-medium'
                      : 'text-stone-600 dark:text-stone-450 hover:text-[#c5a880]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${currentRatingMin === stars.toString() ? 'fill-[#c5a880] text-[#c5a880]' : 'text-stone-400'}`} />
                  <span>{stars.toFixed(1)}+ Stars</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Catalog Main Content */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* Top Bar with Search & Sort */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-[#171715] p-4 rounded-2xl border border-stone-200/50 dark:border-stone-850/50">
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-xs">
              <input
                type="text"
                placeholder="Search products..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
              {searchVal && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchVal('');
                    applyFilters({ search: '' });
                  }}
                  className="absolute right-3 top-3 text-stone-400 hover:text-stone-600 focus:outline-none"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setShowMobileFilters(true)}
                className="flex lg:hidden items-center gap-1.5 px-4 py-2 border border-stone-200 dark:border-stone-800 rounded-xl text-sm font-medium hover:text-[#c5a880]"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>

              {/* Sort Dropdown */}
              <select
                value={sortByVal}
                onChange={(e) => {
                  setSortByVal(e.target.value);
                  applyFilters({ sortBy: e.target.value });
                }}
                className="px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              >
                <option value="">Sort By: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Rating: High to Low</option>
              </select>
            </div>
          </div>

          {/* Active Filters Bubbles */}
          {(currentSearch || currentCategory !== 'All' || currentPriceMin || currentPriceMax || currentRatingMin) && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs text-stone-400 font-light">Active filters:</span>
              {currentCategory !== 'All' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-full text-xs font-light">
                  {currentCategory}
                  <X className="w-3 h-3 cursor-pointer hover:text-red-500" onClick={() => applyFilters({ category: 'All' })} />
                </span>
              )}
              {currentSearch && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-full text-xs font-light">
                  Search: "{currentSearch}"
                  <X className="w-3 h-3 cursor-pointer hover:text-red-500" onClick={() => { setSearchVal(''); applyFilters({ search: '' }); }} />
                </span>
              )}
              {(currentPriceMin || currentPriceMax) && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-full text-xs font-light">
                  Price: ${currentPriceMin || '0'} - ${currentPriceMax || '∞'}
                  <X
                    className="w-3 h-3 cursor-pointer hover:text-red-500"
                    onClick={() => {
                      setPriceMinVal('');
                      setPriceMaxVal('');
                      applyFilters({ priceMin: '', priceMax: '' });
                    }}
                  />
                </span>
              )}
              {currentRatingMin && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-full text-xs font-light">
                  {currentRatingMin}+ Stars
                  <X className="w-3 h-3 cursor-pointer hover:text-red-500" onClick={() => { setRatingMinVal(''); applyFilters({ ratingMin: '' }); }} />
                </span>
              )}
            </div>
          )}

          {/* Product Grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-20 bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 p-8">
              <div className="w-16 h-16 bg-[#c5a880]/15 rounded-full flex items-center justify-center text-[#c5a880] mx-auto mb-6">
                <SlidersHorizontal className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-medium tracking-wide text-stone-800 dark:text-stone-200 mb-2">
                No Masterpieces Found
              </h3>
              <p className="text-sm text-stone-400 font-light max-w-sm mx-auto mb-6">
                No products match your current filtering selections. Try resetting the filters to browse the entire collection.
              </p>
              <button
                onClick={resetFilters}
                className="px-6 py-3 bg-[#c5a880] hover:bg-stone-900 hover:text-white text-stone-950 font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-300"
              >
                RESET ALL FILTERS
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Mobile Drawer Filter Modal */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 overflow-y-auto block lg:hidden">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs" onClick={() => setShowMobileFilters(false)}></div>
          
          {/* Drawer Body */}
          <div className="relative min-h-screen w-80 max-w-xs bg-white dark:bg-[#171715] ml-auto p-6 flex flex-col justify-between shadow-2xl border-l border-stone-200/30 dark:border-stone-850/30">
            <div className="space-y-8">
              <div className="flex justify-between items-center pb-4 border-b border-stone-100 dark:border-stone-800/40">
                <h3 className="text-sm font-semibold tracking-wider text-stone-800 dark:text-stone-200">
                  FILTERS
                </h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 hover:text-[#c5a880] dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Category Filter */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-450">Category</h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => applyFilters({ category: 'All' })}
                    className={`text-xs py-1.5 px-3 rounded-lg font-light transition-all border ${
                      currentCategory === 'All'
                        ? 'bg-[#c5a880] text-stone-950 border-[#c5a880] font-medium'
                        : 'border-stone-250 dark:border-stone-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    All
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => applyFilters({ category: cat })}
                      className={`text-xs py-1.5 px-3 rounded-lg font-light transition-all border ${
                        currentCategory === cat
                          ? 'bg-[#c5a880] text-stone-950 border-[#c5a880] font-medium'
                          : 'border-stone-250 dark:border-stone-800 text-stone-600 dark:text-stone-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-450">Price Range</h4>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    placeholder="Min ($)"
                    value={priceMinVal}
                    onChange={(e) => setPriceMinVal(e.target.value)}
                    onBlur={() => applyFilters({ priceMin: priceMinVal })}
                    className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-lg text-[#1c1917] dark:text-[#f5f5f4]"
                  />
                  <span className="text-stone-400 font-light">-</span>
                  <input
                    type="number"
                    placeholder="Max ($)"
                    value={priceMaxVal}
                    onChange={(e) => setPriceMaxVal(e.target.value)}
                    onBlur={() => applyFilters({ priceMax: priceMaxVal })}
                    className="w-full px-3 py-2 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-lg text-[#1c1917] dark:text-[#f5f5f4]"
                  />
                </div>
              </div>

              {/* Rating Filter */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-450">Minimum Rating</h4>
                <div className="flex flex-col gap-2">
                  {[4.5, 4.0, 3.5].map((stars) => (
                    <button
                      key={stars}
                      onClick={() => {
                        const val = stars.toString();
                        setRatingMinVal(ratingMinVal === val ? '' : val);
                        applyFilters({ ratingMin: ratingMinVal === val ? '' : val });
                      }}
                      className={`text-left text-sm py-1.5 px-2 rounded-lg font-light flex items-center gap-2 transition-all ${
                        currentRatingMin === stars.toString()
                          ? 'bg-[#c5a880]/15 text-[#c5a880] font-medium'
                          : 'text-stone-600 dark:text-stone-400'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${currentRatingMin === stars.toString() ? 'fill-[#c5a880] text-[#c5a880]' : 'text-stone-400'}`} />
                      <span>{stars.toFixed(1)}+ Stars</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-8 flex gap-4">
              <button
                onClick={resetFilters}
                className="w-full py-3 border border-stone-200 dark:border-stone-850 hover:bg-stone-50 text-stone-600 dark:text-stone-400 text-xs font-semibold tracking-wider uppercase rounded-xl transition-all"
              >
                Clear
              </button>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-full py-3 bg-[#c5a880] text-stone-950 text-xs font-semibold tracking-wider uppercase rounded-xl transition-all"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
