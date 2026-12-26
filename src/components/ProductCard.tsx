import { ShoppingCart } from 'lucide-react';
import type { Product } from '../types';
import { formatRs } from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  showQuickAdd?: boolean;
}

export function ProductCard({
  product,
  onView,
  onAddToCart,
  showQuickAdd = true,
}: ProductCardProps) {
  return (
    <article className="group flex flex-col h-full bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-[0_10px_30px_rgba(15,23,42,0.04)] hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)] transition-all duration-200">
      <button
        type="button"
        onClick={() => onView(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 cursor-pointer text-left block"
        aria-label={`View details for ${product.title}`}
      >
        <SafeImage
          src={product.imageUrl}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
      </button>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1.5 min-w-0">
          <span className="shrink-0">{product.category}</span>
          {product.sellerName && (
            <>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="truncate text-slate-400">{product.sellerName}</span>
            </>
          )}
          {product.images && product.images.length > 1 && (
            <>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="text-slate-400 shrink-0 tabular-nums">{product.images.length} photos</span>
            </>
          )}
          {product.videoUrl && (
            <>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="text-indigo-600 font-semibold shrink-0">Video</span>
            </>
          )}
        </div>

        <h3 className="text-[17px] font-bold text-slate-900 leading-snug mb-1.5 line-clamp-1">
          {product.title}
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-4 flex-1">
          {product.description}
        </p>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 mb-3">
          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((color, idx) => (
              <span
                key={`${product.id}-color-${idx}`}
                className="w-4 h-4 rounded-full border border-slate-200"
                style={{ backgroundColor: color }}
                title={`Color ${color}`}
              />
            ))}
          </div>
          <span className="text-base font-extrabold text-indigo-600 tabular-nums whitespace-nowrap">
            {formatRs(product.price)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onView(product)}
            className="flex-1 py-2.5 px-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            View Details
          </button>
          {showQuickAdd && (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              disabled={product.stock <= 0}
              className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
              aria-label={`Add ${product.title} to shopping bag`}
              title={product.stock <= 0 ? 'Out of stock' : 'Add to bag'}
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
