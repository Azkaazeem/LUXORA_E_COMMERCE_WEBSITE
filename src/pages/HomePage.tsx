import { ArrowRight } from 'lucide-react';
import type { AppPage, Product } from '../types';
import { dedupeProductsByImage, formatRs } from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  products: Product[];
  loading: boolean;
  onNavigate: (page: AppPage, opts?: { arrivalOnly?: boolean }) => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function HomePage({
  products,
  loading,
  onNavigate,
  onViewProduct,
  onAddToCart,
}: HomePageProps) {
  const uniqueProducts = dedupeProductsByImage(products);
  const storeCount = new Set(products.map((p) => p.sellerName)).size;
  const heroProduct =
    products.find((p) => p.isNewArrival && p.imageUrl.includes('aesthetic_gift_box')) ||
    uniqueProducts[0] ||
    products[0];

  return (
    <main>
      {/* Hero Section — matches original Luxora split hero with floating indigo card */}
      <section className="max-w-[1200px] mx-auto px-5 pt-10 pb-14 md:pt-14 md:pb-20 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-center">
        <div className="text-center lg:text-left">
          <h1 className="font-display font-extrabold text-[36px] sm:text-[46px] lg:text-[54px] leading-[1.08] tracking-tight text-slate-900 mb-5 [text-wrap:balance]">
            Premium Products
            <br />
            For Modern Living
          </h1>
          <p className="text-base sm:text-lg text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed mb-8">
            Discover stylish, high-quality products curated for modern lifestyles. Clean design, trusted quality, and seamless delivery across Pakistan.
          </p>
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-semibold rounded-xl shadow-[0_12px_28px_rgba(79,70,229,0.28)] transition-all cursor-pointer"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Floating Indigo New Arrival Card */}
        <div className="max-w-md mx-auto lg:max-w-none w-full">
          <button
            type="button"
            onClick={() => heroProduct && onViewProduct(heroProduct)}
            className="w-full text-left bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-[28px] p-6 text-white shadow-[0_30px_60px_rgba(79,70,229,0.32)] animate-luxora-float cursor-pointer block"
          >
            <div className="flex items-center justify-between mb-4">
              <strong className="text-base font-bold tracking-tight">New Arrival</strong>
              {heroProduct && (
                <span className="text-sm font-semibold text-indigo-100 tabular-nums">
                  {formatRs(heroProduct.price)}
                </span>
              )}
            </div>
            <div className="aspect-[4/3] w-full rounded-[18px] overflow-hidden bg-white/10">
              {heroProduct ? (
                <SafeImage
                  src={heroProduct.imageUrl}
                  alt={heroProduct.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-indigo-400/30 animate-pulse" />
              )}
            </div>
            {heroProduct && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-base font-bold truncate">{heroProduct.title}</span>
                <span className="text-xs font-medium text-indigo-100 whitespace-nowrap shrink-0">
                  {heroProduct.category}
                </span>
              </div>
            )}
          </button>
        </div>
      </section>

      {/* Full Products Showcase on Home Page */}
      <section className="max-w-[1200px] mx-auto px-5 py-10 md:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-bold text-3xl text-indigo-600 tracking-tight">
              Featured Products
            </h2>
            <p className="text-slate-500 text-sm sm:text-base mt-1.5 tabular-nums">
              {uniqueProducts.length > 0
                ? `${uniqueProducts.length} unique featured items · ${products.length} total listings across ${storeCount} verified stores`
                : 'Hand-picked items from our latest collection'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <span>View All {products.length} Listings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden h-[380px] animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-slate-200 rounded" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded" />
                  <div className="h-3 w-full bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-base font-semibold text-slate-800">No products published yet</p>
            <p className="text-sm text-slate-500 mt-1">
              Check back soon or sign in as an approved seller to list new arrivals.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {uniqueProducts.map((product) => (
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

      {/* CTA Banner — matches original dark slate Luxora CTA */}
      <section className="max-w-[1200px] mx-auto px-5 py-10">
        <div className="bg-[#0f172a] rounded-[30px] px-6 py-14 sm:px-14 text-center text-white">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-3 [text-wrap:balance]">
            Upgrade Your Style Today
          </h2>
          <p className="text-slate-300 text-base max-w-lg mx-auto mb-7">
            Quality products trusted by thousands of customers. Browse as a guest or create an account to shop and sell.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Shop Now
          </button>
        </div>
      </section>

      <footer className="max-w-[1200px] mx-auto px-5 pt-8 pb-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/70 mt-6">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/logo_8fb9f933.png"
            alt="Luxora logo"
            className="h-9 w-auto object-contain"
          />
          <span className="text-sm text-slate-500">© 2026 Luxora Store. All rights reserved.</span>
        </div>
        <div className="flex items-center gap-5 text-sm text-slate-500">
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="hover:text-indigo-600 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hover:text-indigo-600 cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className="hover:text-indigo-600 cursor-pointer"
          >
            Become a Seller
          </button>
        </div>
      </footer>
    </main>
  );
}
