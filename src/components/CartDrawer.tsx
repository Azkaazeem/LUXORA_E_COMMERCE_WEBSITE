import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, SafeUser } from '../types';
import { formatRs } from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  user: SafeUser | null;
  items: CartItem[];
  subtotal: number;
  onClose: () => void;
  onUpdateQty: (productId: string, color: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
  onSignIn: () => void;
}

export function CartDrawer({
  open,
  user,
  items,
  subtotal,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onSignIn,
}: CartDrawerProps) {
  const [rendered, setRendered] = useState(open);

  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!rendered) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className={`absolute inset-0 bg-slate-900/45 backdrop-blur-[2px] ${
          open ? 'luxora-backdrop-in' : 'luxora-backdrop-out'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`relative w-full max-w-[410px] h-full bg-white shadow-2xl flex flex-col sm:rounded-l-3xl overflow-hidden ${
          open ? 'luxora-drawer-right-in' : 'luxora-drawer-right-out'
        }`}
        aria-label="Shopping Bag"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h2 className="text-xl font-extrabold text-slate-900">Shopping Bag</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!user ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <ShoppingBag className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-slate-900 mb-1">
                Sign in to use your bag
              </h3>
              <p className="text-sm text-slate-500 mb-5 leading-relaxed">
                Guests can browse the full Luxora collection. Sign in or create a buyer account to add items and place orders.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignIn();
                }}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Sign In to Shop
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <ShoppingBag className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-base font-semibold text-slate-700">Your bag is empty</p>
              <p className="text-sm text-slate-400 mt-1">
                Add products from the collection to get started.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.color}`}
                  className="grid grid-cols-[76px_1fr_auto] gap-3.5 items-center p-3.5 rounded-2xl border border-slate-100 bg-white hover:border-indigo-200 transition-colors"
                >
                  <SafeImage
                    src={item.product.imageUrl}
                    alt={item.product.title}
                    className="w-[76px] h-[76px] rounded-xl object-cover bg-slate-50"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {item.product.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums flex items-center gap-1.5">
                      <span>{formatRs(item.product.price)}</span>
                      {item.color && (
                        <span
                          className="inline-block w-3 h-3 rounded-full border border-slate-200"
                          style={{ backgroundColor: item.color }}
                          title={`Color ${item.color}`}
                        />
                      )}
                    </p>
                    <div className="inline-flex items-center gap-1 bg-slate-100 rounded-full p-0.5 mt-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQty(item.productId, item.color, item.quantity - 1)
                        }
                        className="w-7 h-7 rounded-full bg-white text-indigo-600 flex items-center justify-center shadow-xs hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                        aria-label={`Decrease quantity of ${item.product.title}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-slate-900 tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQty(item.productId, item.color, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.product.stock}
                        className="w-7 h-7 rounded-full bg-white text-indigo-600 flex items-center justify-center shadow-xs hover:bg-indigo-600 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                        aria-label={`Increase quantity of ${item.product.title}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between h-full py-0.5">
                    <span className="text-sm font-extrabold text-indigo-600 tabular-nums whitespace-nowrap">
                      {formatRs(item.product.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId)}
                      className="text-slate-300 hover:text-red-500 p-1 cursor-pointer transition-colors"
                      aria-label={`Remove ${item.product.title} from bag`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {user && items.length > 0 && (
          <div className="px-6 py-5 border-t border-slate-100 bg-white">
            <div className="flex items-center justify-between text-base font-bold text-slate-900 mb-4">
              <span>Subtotal</span>
              <span className="tabular-nums text-indigo-600">{formatRs(subtotal)}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onCheckout();
              }}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
