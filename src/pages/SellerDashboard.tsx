import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LogOut,
  MailCheck,
  Menu,
  Package,
  Pencil,
  PlusCircle,
  ShoppingCart,
  Store,
  Trash2,
} from 'lucide-react';
import type { Order, OrderStatus, Product, SafeUser } from '../types';
import { apiRequest } from '../utils/api';
import { canSellerPublish, formatRs } from '../utils/commerce';
import { ProductFormCard } from '../components/ProductFormCard';
import { SafeImage } from '../components/SafeImage';
import { AvatarEditor } from '../components/AvatarEditor';
import { MobileDashboardDrawer } from '../components/MobileDashboardDrawer';
import type { DoubleConfirmRequest } from '../components/DoubleConfirmModal';

interface SellerDashboardProps {
  user: SafeUser;
  devVerificationCode?: string;
  onUserUpdated: (user: SafeUser) => void;
  onCatalogChanged: () => void;
  onRequestConfirm: (req: DoubleConfirmRequest) => void;
  onLogout: () => void;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

export function SellerDashboard({
  user,
  devVerificationCode,
  onUserUpdated,
  onCatalogChanged,
  onRequestConfirm,
  onLogout,
  onToast,
}: SellerDashboardProps) {
  const [tab, setTab] = useState<'products' | 'orders' | 'store'>('products');
  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [previewCode, setPreviewCode] = useState(devVerificationCode || '');
  const [verifying, setVerifying] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [storeName, setStoreName] = useState(user.storeName);
  const [storeDescription, setStoreDescription] = useState(user.storeDescription);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');

  const canSell = canSellerPublish(user);

  useEffect(() => {
    if (canSell) {
      void loadSellerData();
    }
  }, [canSell]);

  async function loadSellerData() {
    try {
      const [prodRes, ordRes] = await Promise.all([
        apiRequest<{ products: Product[] }>('/api/products?mine=true&includeInactive=true'),
        apiRequest<{ orders: Order[] }>('/api/orders/seller'),
      ]);
      setMyProducts(prodRes.products);
      setOrders(ordRes.orders);
    } catch (err) {
      onToast('Could not load seller data', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  async function handleVerifyEmail(e: React.FormEvent) {
    e.preventDefault();
    setVerifying(true);
    try {
      const res = await apiRequest<{ user: SafeUser; message: string }>('/api/auth/verify-email', {
        method: 'POST',
        body: { code: verifyCode },
      });
      onUserUpdated(res.user);
      setPreviewCode('');
      onToast('Email verified', 'success', 'The admin has been notified to review your seller store.');
    } catch (err) {
      onToast('Verification failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setVerifying(false);
    }
  }

  async function handleResendCode() {
    try {
      const res = await apiRequest<{ message: string; devVerificationCode?: string }>(
        '/api/auth/resend-verification',
        { method: 'POST' }
      );
      if (res.devVerificationCode) setPreviewCode(res.devVerificationCode);
      onToast('Code sent', 'info', res.message);
    } catch (err) {
      onToast('Error', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  async function handleSaveProduct(data: {
    title: string;
    description: string;
    price: number;
    category: string;
    imageUrl: string;
    imageName: string;
    images: string[];
    videoUrl: string;
    videoName: string;
    colors: string[];
    stock: number;
    status: 'Active' | 'Inactive';
    isNewArrival: boolean;
  }) {
    if (editing) {
      await apiRequest(`/api/products/${editing.id}`, { method: 'PUT', body: data });
      setEditing(null);
      onToast('Product updated', 'success');
    } else {
      await apiRequest('/api/products', { method: 'POST', body: data });
      onToast('Product published', 'success', 'Your item is now live on Luxora.');
    }
    await loadSellerData();
    onCatalogChanged();
  }

  function requestDeleteProduct(product: Product) {
    onRequestConfirm({
      title: 'Delete Product',
      targetLabel: product.title,
      description: 'This permanently removes the product from your store and the Luxora catalog.',
      confirmButtonText: 'Delete Product',
      tone: 'danger',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/products/${product.id}`, {
          method: 'DELETE',
          confirmPhrase: phrase,
        });
        onToast('Product deleted', 'success');
        await loadSellerData();
        onCatalogChanged();
      },
    });
  }

  async function handleUpdateOrderStatus(orderId: string, status: OrderStatus) {
    try {
      await apiRequest(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      onToast('Order updated', 'success', `Status set to ${status}.`);
      await loadSellerData();
    } catch (err) {
      onToast('Update failed', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  async function handleSaveStore(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await apiRequest<{ user: SafeUser }>('/api/auth/profile', {
        method: 'PATCH',
        body: { storeName, storeDescription, avatarUrl },
      });
      onUserUpdated(res.user);
      onToast('Store profile saved', 'success');
    } catch (err) {
      onToast('Save failed', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  const renderSellerNav = (closeOnPick = false) => (
    <nav className="flex flex-col gap-1 flex-1">
      <button
        type="button"
        onClick={() => {
          setTab('products');
          if (closeOnPick) setSidebarOpen(false);
        }}
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
          tab === 'products' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'
        }`}
      >
        <PlusCircle className="w-4 h-4" />
        <span>Products</span>
      </button>
      <button
        type="button"
        onClick={() => {
          setTab('orders');
          if (closeOnPick) setSidebarOpen(false);
        }}
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
          tab === 'orders' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'
        }`}
      >
        <ShoppingCart className="w-4 h-4" />
        <span>Store Orders</span>
      </button>
      <button
        type="button"
        onClick={() => {
          setTab('store');
          if (closeOnPick) setSidebarOpen(false);
        }}
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
          tab === 'store' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'
        }`}
      >
        <Package className="w-4 h-4" />
        <span>Store Profile</span>
      </button>
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f1f5f9] flex flex-col lg:flex-row">
      {/* Mobile Sidebar Bar */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-600 font-display font-extrabold text-base">
          <Store className="w-5 h-5" />
          <span>Seller Studio</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
          aria-label="Open Seller Studio menu"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>
      </div>

      <MobileDashboardDrawer
        open={sidebarOpen}
        title="Seller Studio"
        onClose={() => setSidebarOpen(false)}
      >
        {renderSellerNav(true)}
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            onLogout();
          }}
          className="mt-4 flex items-center justify-center gap-2 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm rounded-xl cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </MobileDashboardDrawer>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] bg-white border-r border-slate-200 p-5 flex-col shrink-0">
        <div className="flex items-center gap-2.5 text-indigo-600 font-display font-extrabold text-xl px-2 mb-5">
          <Store className="w-6 h-6" />
          <span>Seller Studio</span>
        </div>

        {renderSellerNav(false)}

        <button
          type="button"
          onClick={onLogout}
          className="mt-4 flex items-center justify-center gap-2 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm rounded-xl cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </aside>

      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        <header className="mb-7">
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
            {user.storeName || `${user.name}'s Store`}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {user.email} · Seller Status:{' '}
            <strong className="text-slate-800">{user.sellerStatus.replace('_', ' ')}</strong>
          </p>
        </header>

        {/* APPROVAL & EMAIL VERIFICATION GATE */}
        {!canSell ? (
          <div className="max-w-2xl space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 mb-2">
                Seller Activation Checklist
              </h2>
              <p className="text-sm text-slate-600 mb-5">
                You must complete both steps below before you can list and sell products on Luxora.
              </p>

              {/* Step 1: Email Verification */}
              <div className="flex items-start gap-3 pb-5 mb-5 border-b border-slate-100">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    user.emailVerified
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-indigo-50 text-indigo-600'
                  }`}
                >
                  {user.emailVerified ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <MailCheck className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">
                    1. Email Verification — {user.emailVerified ? 'Completed' : 'Pending'}
                  </p>
                  {!user.emailVerified ? (
                    <div className="mt-3 space-y-3">
                      {previewCode && (
                        <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                          Local preview code (SMTP not configured in this environment):{' '}
                          <strong className="font-mono text-sm">{previewCode}</strong>
                        </div>
                      )}
                      <form onSubmit={handleVerifyEmail} className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={verifyCode}
                          onChange={(e) => setVerifyCode(e.target.value)}
                          placeholder="6-digit code"
                          aria-label="Email verification code"
                          className="w-40 px-3.5 py-2 text-sm font-mono tracking-widest border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
                        />
                        <button
                          type="submit"
                          disabled={verifying}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
                        >
                          {verifying ? 'Verifying...' : 'Verify Email'}
                        </button>
                        <button
                          type="button"
                          onClick={handleResendCode}
                          className="px-3 py-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                        >
                          Resend Code
                        </button>
                      </form>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Your email address has been verified successfully.
                    </p>
                  )}
                </div>
              </div>

              {/* Step 2: Admin Approval */}
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    user.sellerStatus === 'approved'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    2. Admin Approval — {user.sellerStatus.replace('_', ' ')}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {user.sellerStatus === 'rejected'
                      ? 'Your seller application was rejected by the administrator. Please contact support for details.'
                      : user.sellerStatus === 'suspended'
                        ? 'Your seller account is currently suspended.'
                        : 'The Luxora admin has been notified of your application. Once approved, your product listing tools will unlock automatically.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : tab === 'products' ? (
          <div className="grid grid-cols-1 xl:grid-cols-[420px_1fr] gap-7 items-start">
            <ProductFormCard
              initialProduct={editing}
              submitLabel={editing ? 'Save Product Changes' : 'Publish to Store'}
              onCancel={editing ? () => setEditing(null) : undefined}
              onSubmit={handleSaveProduct}
              onToast={onToast}
            />

            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                Your Listings ({myProducts.length})
              </h2>
              {myProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  No products published yet. Use the form on the left to add your first item.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {myProducts.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col"
                    >
                      <div className="relative aspect-[4/3] bg-slate-100">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2.5 right-2.5 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing(item)}
                            className="w-8 h-8 rounded-lg bg-white text-indigo-600 shadow-sm flex items-center justify-center hover:bg-indigo-50 cursor-pointer"
                            aria-label={`Edit ${item.title}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => requestDeleteProduct(item)}
                            className="w-8 h-8 rounded-lg bg-white text-red-600 shadow-sm flex items-center justify-center hover:bg-red-50 cursor-pointer"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <p className="text-xs font-semibold text-indigo-600 mb-1">
                          {item.category} · {item.status}
                        </p>
                        <h3 className="text-base font-bold text-slate-900 truncate">{item.title}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1 mb-3 flex-1">
                          {item.description}
                        </p>
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-sm">
                          <span className="font-bold text-indigo-600 tabular-nums">
                            {formatRs(item.price)}
                          </span>
                          <span className="text-xs text-slate-500 tabular-nums">
                            Stock: {item.stock}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : tab === 'orders' ? (
          <section className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No customer orders for your store yet.
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-100">
                    <div>
                      <span className="font-mono text-sm font-bold text-indigo-600">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs text-slate-500 ml-2">
                        {order.customerName} · {order.city}
                      </span>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        void handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Order status for ${order.orderNumber}`}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 outline-none cursor-pointer"
                    >
                      {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                        (st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="text-sm text-slate-600 space-y-1">
                    {order.items
                      .filter((i) => i.sellerId === user.id)
                      .map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {item.title} × {item.quantity}
                          </span>
                          <span className="tabular-nums font-semibold">
                            {formatRs(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                  </div>
                </article>
              ))
            )}
          </section>
        ) : (
          <form
            onSubmit={handleSaveStore}
            className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900">Store Profile</h2>
            <AvatarEditor
              name={user.name}
              value={avatarUrl}
              onChange={setAvatarUrl}
              onToast={onToast}
            />
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Store Name</label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Store Description
              </label>
              <textarea
                rows={4}
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none resize-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
            >
              Save Store Profile
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
