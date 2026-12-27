import { useEffect, useState } from 'react';
import { Bell, Heart, LogOut, Menu, Package, ShoppingBag, Store, User } from 'lucide-react';
import type { AppPage, NotificationItem, Order, Product, SafeUser } from '../types';
import { apiRequest } from '../utils/api';
import { formatRs, PROVINCES } from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';
import { AvatarEditor } from '../components/AvatarEditor';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { MobileDashboardDrawer } from '../components/MobileDashboardDrawer';
import { WarningBanner } from '../components/WarningBanner';
import { EmailVerificationCard } from '../components/EmailVerificationCard';
import { validatePhoneNumber } from '../utils/validation';

interface BuyerDashboardProps {
  user: SafeUser;
  devVerificationCode?: string;
  allProducts: Product[];
  onUserUpdated: (user: SafeUser) => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

export function BuyerDashboard({
  user,
  devVerificationCode,
  allProducts,
  onUserUpdated,
  onViewProduct,
  onAddToCart,
  onNavigate,
  onLogout,
  onToast,
}: BuyerDashboardProps) {
  const [tab, setTab] = useState<'orders' | 'wishlist' | 'notifications' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingCancelOrder, setPendingCancelOrder] = useState<Order | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState(false);

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [province, setProvince] = useState(user.province || 'Sindh');
  const [city, setCity] = useState(user.city || '');
  const [address, setAddress] = useState(user.address || '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
  const [phoneError, setPhoneError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const wishlistProducts = allProducts.filter((p) => user.wishlist.includes(p.id));

  useEffect(() => {
    void loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [ordRes, ntfRes] = await Promise.all([
        apiRequest<{ orders: Order[] }>('/api/orders/my'),
        apiRequest<{ notifications: NotificationItem[] }>('/api/notifications/my'),
      ]);
      setOrders(ordRes.orders);
      setNotifications(ntfRes.notifications);
    } catch (err) {
      onToast('Could not load dashboard', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const err = validatePhoneNumber(phone);
    if (err) {
      setPhoneError(err);
      return;
    }
    setPhoneError('');
    setSavingProfile(true);
    try {
      const res = await apiRequest<{ user: SafeUser }>('/api/auth/profile', {
        method: 'PATCH',
        body: { name, phone, province, city, address, avatarUrl },
      });
      onUserUpdated(res.user);
      onToast('Profile updated', 'success');
    } catch (err) {
      onToast('Update failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setSavingProfile(false);
    }
  }

  async function confirmCancelOrder() {
    if (!pendingCancelOrder) return;
    setCancellingOrder(true);
    try {
      const res = await apiRequest<{ order: Order }>(`/api/orders/${pendingCancelOrder.id}/cancel`, {
        method: 'POST',
      });
      setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      onToast('Order cancelled', 'info', `Order ${res.order.orderNumber} has been cancelled.`);
    } catch (err) {
      onToast('Could not cancel order', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setCancellingOrder(false);
      setPendingCancelOrder(null);
    }
  }

  const navItems = [
    { id: 'orders' as const, label: 'My Orders', icon: Package },
    { id: 'wishlist' as const, label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
    { id: 'notifications' as const, label: 'Alerts', icon: Bell },
    { id: 'profile' as const, label: 'Profile Settings', icon: User },
  ];

  const renderNavLinks = (closeOnPick = false) => (
    <nav className="flex flex-col gap-1 flex-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              if (closeOnPick) setSidebarOpen(false);
            }}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => {
          if (closeOnPick) setSidebarOpen(false);
          onNavigate('products');
        }}
        className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Store className="w-4 h-4" />
        <span>Continue Shopping</span>
      </button>
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f1f5f9] flex flex-col lg:flex-row">
      {/* Mobile Sidebar Bar */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-600 font-display font-extrabold text-base">
          <ShoppingBag className="w-5 h-5" />
          <span>Buyer Account</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
          aria-label="Open Buyer Account menu"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>
      </div>

      <MobileDashboardDrawer
        open={sidebarOpen}
        title="Buyer Account"
        onClose={() => setSidebarOpen(false)}
      >
        {renderNavLinks(true)}
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            onLogout();
          }}
          className="mt-4 flex items-center justify-center gap-2 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm rounded-xl cursor-pointer transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </MobileDashboardDrawer>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] bg-white border-r border-slate-200 p-5 flex-col shrink-0">
        <div className="flex items-center gap-2.5 text-indigo-600 font-display font-extrabold text-xl px-2 mb-5">
          <ShoppingBag className="w-6 h-6" />
          <span>Buyer Account</span>
        </div>

        {renderNavLinks(false)}

        <button
          type="button"
          onClick={onLogout}
          className="mt-4 flex items-center justify-center gap-2 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm rounded-xl cursor-pointer transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-5xl">
        <header className="mb-7">
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {user.email} · Buyer Account ·{' '}
            <span className={user.emailVerified ? 'text-emerald-600 font-semibold' : 'text-amber-600 font-semibold'}>
              {user.emailVerified ? 'Email Verified' : 'Email Unverified'}
            </span>
          </p>
        </header>

        <EmailVerificationCard
          user={user}
          devVerificationCode={devVerificationCode}
          onUserUpdated={onUserUpdated}
          onToast={onToast}
        />

        {tab === 'orders' && (
          <section className="space-y-4">
            {loading ? (
              <div className="bg-white rounded-2xl p-8 text-sm text-slate-500">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <p className="text-base font-bold text-slate-900 mb-1">No orders yet</p>
                <p className="text-sm text-slate-500 mb-5">
                  Explore Luxora products and place your first order.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  Shop Now
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                    <div>
                      <span className="font-mono text-sm font-bold text-indigo-600">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs text-slate-400 mx-2">·</span>
                      <span className="text-xs text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="font-semibold text-slate-700">Status: {order.status}</span>
                      <span className="font-extrabold text-slate-900 tabular-nums">
                        {formatRs(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-sm text-slate-600">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-4">
                        <span className="truncate">
                          {item.title} × {item.quantity}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {formatRs(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500">
                      Delivering to: {order.address}, {order.city}, {order.province} ({order.paymentMethod})
                    </p>
                    {['Pending', 'Confirmed', 'Processing'].includes(order.status) && (
                      <button
                        type="button"
                        onClick={() => setPendingCancelOrder(order)}
                        className="px-3.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {tab === 'wishlist' && (
          <section>
            {wishlistProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <p className="text-base font-bold text-slate-900 mb-1">Your wishlist is empty</p>
                <p className="text-sm text-slate-500">
                  Save products from any product detail page to find them here later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {wishlistProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onView={onViewProduct}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'notifications' && (
          <section className="space-y-3">
            {notifications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                No order notifications yet.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4"
                >
                  <p className="text-sm font-bold text-slate-900">{n.title}</p>
                  <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </section>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900">Profile & Shipping Details</h2>
            <AvatarEditor
              name={name}
              value={avatarUrl}
              onChange={setAvatarUrl}
              onToast={onToast}
            />
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (phoneError) setPhoneError('');
                  }}
                  placeholder="0300-4829173"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:bg-white outline-none ${
                    phoneError || (phone.replace(/\D/g, '').length >= 10 && validatePhoneNumber(phone))
                      ? 'border-amber-400 bg-amber-50/40 focus:border-amber-500'
                      : 'border-slate-200 bg-slate-50 focus:border-indigo-600'
                  }`}
                />
                {(phoneError || (phone.replace(/\D/g, '').length >= 10 && validatePhoneNumber(phone))) && (
                  <WarningBanner
                    message={phoneError || validatePhoneNumber(phone)!}
                    compact
                  />
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Province</label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}
      </main>

      <ConfirmActionModal
        open={Boolean(pendingCancelOrder)}
        tone="danger"
        title="Cancel this order?"
        description={`Are you sure you want to cancel order ${pendingCancelOrder?.orderNumber || ''}? Choose Keep Order to save it.`}
        cancelLabel="Keep Order"
        confirmLabel="Yes, Cancel Order"
        loading={cancellingOrder}
        onCancel={() => setPendingCancelOrder(null)}
        onConfirm={() => void confirmCancelOrder()}
      />
    </div>
  );
}
