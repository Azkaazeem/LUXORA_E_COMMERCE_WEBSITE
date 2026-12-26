import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Product } from '../types';
import { CATEGORIES, dedupeProductsByImage, filterAndSortProducts, formatRs } from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';

interface ProductsPageProps {
  products: Product[];
  loading: boolean;
  initialArrivalOnly?: boolean;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductsPage({
  products,
  loading,
  initialArrivalOnly = false,
  onViewProduct,
  onAddToCart,
}: ProductsPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [seller, setSeller] = useState<string>('All');
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc' | 'rating'>('newest');
  const [arrivalOnly, setArrivalOnly] = useState(initialArrivalOnly);
  const [uniquePhotosOnly, setUniquePhotosOnly] = useState(true);
  const [maxPrice, setMaxPrice] = useState(25000);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const sellers = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.sellerName).filter(Boolean))).sort()],
    [products]
  );

  const filtered = useMemo(() => {
    const base = filterAndSortProducts(products, {
      search,
      category,
      seller,
      sort,
      arrivalOnly,
      maxPrice,
    });
    const shouldDedupe = uniquePhotosOnly && category === 'All' && seller === 'All' && !search.trim();
    return shouldDedupe ? dedupeProductsByImage(base) : base;
  }, [products, search, category, seller, sort, arrivalOnly, uniquePhotosOnly, maxPrice]);

  function resetFilters() {
    setSearch('');
    setCategory('All');
    setSeller('All');
    setSort('newest');
    setArrivalOnly(false);
    setUniquePhotosOnly(true);
    setMaxPrice(25000);
  }

  return (
    <main className="max-w-[1280px] mx-auto px-5 py-6 md:py-8">
      {/* Sub-navbar matching products.html */}
      <div className="bg-white rounded-2xl border border-slate-100 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_6px_20px_rgba(15,23,42,0.04)] mb-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-indigo-600 leading-tight">
              {arrivalOnly ? 'New Arrivals' : 'All Products'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {filtered.length} product{filtered.length === 1 ? '' : 's'} shown
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileFilterOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort products"
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 focus:border-indigo-600 outline-none cursor-pointer"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Main layout: Sticky filter panel + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-6 items-start">
        <aside
          className={`bg-white rounded-2xl border border-slate-100 p-5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] lg:sticky lg:top-[88px] ${
            mobileFilterOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-indigo-600">Filter Products</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-slate-500 hover:text-indigo-600 cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="mb-6">
            <p className="text-xs font-bold text-slate-700 mb-2.5">Category</p>
            <div className="flex flex-col gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6 pt-4 border-t border-slate-100">
            <label htmlFor="seller-filter" className="block text-xs font-bold text-slate-700 mb-2">
              Seller Store
            </label>
            <select
              id="seller-filter"
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 text-slate-700 outline-none cursor-pointer"
            >
              {sellers.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Verified Stores' : s}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-6 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="max-price-range" className="text-xs font-bold text-slate-700">
                Max Price
              </label>
              <span className="text-xs font-semibold text-indigo-600 tabular-nums">
                {formatRs(maxPrice)}
              </span>
            </div>
            <input
              id="max-price-range"
              type="range"
              min={1000}
              max={25000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={uniquePhotosOnly}
                onChange={(e) => setUniquePhotosOnly(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
              <span>Unique photos only</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={arrivalOnly}
                onChange={(e) => setArrivalOnly(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
              <span>New Arrivals only</span>
            </label>
          </div>
        </aside>

        <section aria-label="Product catalog">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-100 h-[370px] animate-pulse overflow-hidden"
                >
                  <div className="aspect-[4/3] bg-slate-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 w-1/2 bg-slate-200 rounded" />
                    <div className="h-3 w-full bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
              <h3 className="text-lg font-bold text-slate-900 mb-1">No matching products</h3>
              <p className="text-sm text-slate-500 mb-5">
                Try adjusting your search query, category, or max price filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onView={onViewProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
