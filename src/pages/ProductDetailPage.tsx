import { useEffect, useState } from 'react';
import { ArrowLeft, Heart, Play, ShoppingCart, Star } from 'lucide-react';
import type { Product, SafeUser } from '../types';
import { formatRs } from '../utils/commerce';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  user: SafeUser | null;
  onBack: () => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product, color: string, quantity: number) => void;
  onBuyNow: (product: Product, color: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onSubmitReview: (productId: string, rating: number, comment: string) => Promise<void>;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  user,
  onBack,
  onViewProduct,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onSubmitReview,
}: ProductDetailPageProps) {
  const galleryImages =
    product.images && product.images.length > 0
      ? product.images.slice(0, 4)
      : [product.imageUrl];
  const hasVideo = Boolean(product.videoUrl);

  const [selectedColor, setSelectedColor] = useState(product.colors[0] || '#4f46e5');
  const [selectedMedia, setSelectedMedia] = useState<number | 'video'>(0);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedColor(product.colors[0] || '#4f46e5');
    setSelectedMedia(0);
    setQuantity(1);
  }, [product.id]);

  const activeImage =
    typeof selectedMedia === 'number'
      ? galleryImages[selectedMedia] || galleryImages[0]
      : galleryImages[0];

  const isWishlisted = Boolean(user?.wishlist?.includes(product.id));

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      await onSubmitReview(product.id, rating, comment.trim());
      setComment('');
      setRating(5);
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <main className="max-w-[1200px] mx-auto px-5 py-8 md:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-600 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Products</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        {/* Product Media Gallery (up to 4 photos + optional short video) */}
        <div className="space-y-3 lg:sticky lg:top-[88px]">
          <div className="bg-white rounded-[28px] overflow-hidden border border-slate-100 shadow-[0_20px_50px_rgba(15,23,42,0.06)]">
            <div className="aspect-[4/3] w-full bg-slate-100 flex items-center justify-center">
              {selectedMedia === 'video' && hasVideo ? (
                <video
                  src={product.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <SafeImage
                  src={activeImage}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>

          {(galleryImages.length > 1 || hasVideo) && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${product.id}-thumb-${idx}`}
                  type="button"
                  onClick={() => setSelectedMedia(idx)}
                  aria-label={`Show photo ${idx + 1} of ${galleryImages.length}`}
                  className={`relative w-20 aspect-[4/3] rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                    selectedMedia === idx
                      ? 'border-indigo-600 ring-2 ring-indigo-100'
                      : 'border-slate-200 hover:border-indigo-300 opacity-85 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={imgUrl} alt={`${product.title} view ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
              {hasVideo && (
                <button
                  type="button"
                  onClick={() => setSelectedMedia('video')}
                  aria-label="Play product video"
                  className={`relative w-20 aspect-[4/3] rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer bg-slate-900 flex flex-col items-center justify-center text-white transition-all ${
                    selectedMedia === 'video'
                      ? 'border-indigo-600 ring-2 ring-indigo-100'
                      : 'border-slate-200 hover:border-indigo-400'
                  }`}
                >
                  <Play className="w-5 h-5 fill-white mb-0.5" />
                  <span className="text-[10px] font-semibold tracking-wide">Video</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Purchase Module */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>Sold by {product.sellerName}</span>
            {product.isNewArrival && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-indigo-600">New Arrival</span>
              </>
            )}
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 leading-tight mb-3">
            {product.title}
          </h1>

          <div className="flex items-center gap-4 mb-5">
            <span className="text-3xl font-extrabold text-indigo-600 tabular-nums">
              {formatRs(product.price)}
            </span>
            <span className="text-sm text-slate-500 flex items-center gap-1 tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'New'} (
              {product.reviews.length} review{product.reviews.length === 1 ? '' : 's'})
            </span>
          </div>

          <p className="text-base text-slate-600 leading-relaxed mb-6">{product.description}</p>

          <div className="mb-6">
            <p className="text-xs font-bold text-slate-700 mb-2.5">
              Available Colors ({product.colors.length})
            </p>
            <div className="flex items-center gap-3">
              {product.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Select color ${color}`}
                  aria-pressed={selectedColor === color}
                  className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                    selectedColor === color
                      ? 'border-indigo-600 scale-110 ring-2 ring-indigo-200'
                      : 'border-white shadow-sm'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div>
              <p className="text-xs font-bold text-slate-700 mb-1.5">Quantity</p>
              <div className="inline-flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2 text-base font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-bold text-slate-900 tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="px-3.5 py-2 text-base font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
            <p className="text-sm font-medium text-slate-600 mt-5 tabular-nums">
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => onAddToCart(product, selectedColor, quantity)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className={`inline-flex items-center justify-center gap-2 py-4 px-5 rounded-xl font-semibold border transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : 'bg-slate-100 border-transparent text-slate-800 hover:bg-slate-200'
              }`}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
            </button>
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => onBuyNow(product, selectedColor, quantity)}
            className="w-full py-4 px-6 bg-white hover:bg-slate-50 border border-slate-200 text-slate-900 font-extrabold text-base rounded-2xl shadow-sm transition-colors cursor-pointer"
          >
            Buy Now
          </button>

          {!user && (
            <p className="text-xs text-slate-500 mt-3 text-center">
              You are browsing as a guest. Sign in to add to cart, save wishlist items, or order.
            </p>
          )}
        </div>
      </div>

      {/* Specifications & Shipping */}
      <section className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-display font-bold text-xl text-slate-900 mb-2">
            Product Specifications
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Designed for the modern professional, every Luxora product undergoes quality checks before listing. Crafted with durable finishes, dependable hardware, and clean everyday ergonomics.
          </p>
        </div>
        <div>
          <h2 className="font-display font-bold text-xl text-slate-900 mb-2">
            Shipping & Returns
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Standard nationwide Cash on Delivery takes 3–5 business days with a flat Rs. 140 delivery fee. Returns are accepted within 7 days of delivery in original packaging.
          </p>
        </div>
      </section>

      {/* Reviews */}
      <section className="mt-12 pt-10 border-t border-slate-200">
        <div className="flex flex-col lg:flex-row gap-10 items-start">
          <div className="flex-1 w-full">
            <h2 className="font-display font-bold text-2xl text-slate-900 mb-5">
              Customer Reviews ({product.reviews.length})
            </h2>
            {product.reviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-sm text-slate-500">
                No reviews yet. Be the first to share feedback on this product.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {product.reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="bg-white rounded-2xl border border-slate-100 p-5"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-slate-900">{rev.userName}</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="w-full lg:w-[360px] bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
          >
            <h3 className="text-base font-bold text-slate-900 mb-3">Write a Review</h3>
            <label htmlFor="review-rating" className="block text-xs font-semibold text-slate-600 mb-1">
              Rating
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl mb-3 bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
            >
              <option value={5}>5 Stars — Excellent</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Needs Work</option>
            </select>
            <label htmlFor="review-comment" className="block text-xs font-semibold text-slate-600 mb-1">
              Your feedback
            </label>
            <textarea
              id="review-comment"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={user ? 'Share your experience...' : 'Sign in to leave a review...'}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none mb-4 resize-none"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              {submittingReview ? 'Submitting...' : user ? 'Submit Review' : 'Sign In to Review'}
            </button>
          </form>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-14 pt-10 border-t border-slate-200">
          <h2 className="font-display font-bold text-2xl text-slate-900 mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.slice(0, 3).map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onView={onViewProduct}
                onAddToCart={(p) => onAddToCart(p, p.colors[0] || '#4f46e5', 1)}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
