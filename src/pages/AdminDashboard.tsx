import { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Box,
  Check,
  History,
  LogOut,
  Mail,
  Menu,
  Pencil,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AdminOverviewStats,
  AuditLog,
  ContactMessage,
  NotificationItem,
  Order,
  OrderStatus,
  Product,
  SafeUser,
} from '../types';
import { apiRequest } from '../utils/api';
import { canAdminApproveSeller, formatRs } from '../utils/commerce';
import { ProductFormCard } from '../components/ProductFormCard';
import { SafeImage } from '../components/SafeImage';
import { MobileDashboardDrawer } from '../components/MobileDashboardDrawer';
import type { DoubleConfirmRequest } from '../components/DoubleConfirmModal';

type AdminTab =
  | 'overview'
  | 'products'
  | 'users'
  | 'orders'
  | 'notifications'
  | 'messages'
  | 'audit';

interface AdminDashboardProps {
  user: SafeUser;
  onCatalogChanged: () => void;
  onRequestConfirm: (req: DoubleConfirmRequest) => void;
  onLogout: () => void;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

export function AdminDashboard({
  user,
  onCatalogChanged,
  onRequestConfirm,
  onLogout,
  onToast,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [userFilter, setUserFilter] = useState<'all' | 'buyer' | 'seller' | 'pending'>('all');

  useEffect(() => {
    void loadAll();
  }, []);

  async function loadAll() {
    try {
      const [ov, pr, us, or, nt, ms, al] = await Promise.all([
        apiRequest<{ stats: AdminOverviewStats }>('/api/admin/overview'),
        apiRequest<{ products: Product[] }>('/api/products?includeInactive=true'),
        apiRequest<{ users: SafeUser[] }>('/api/admin/users'),
        apiRequest<{ orders: Order[] }>('/api/admin/orders'),
        apiRequest<{ notifications: NotificationItem[] }>('/api/admin/notifications'),
        apiRequest<{ messages: ContactMessage[] }>('/api/admin/messages'),
        apiRequest<{ logs: AuditLog[] }>('/api/admin/audit-logs'),
      ]);
      setStats(ov.stats);
      setProducts(pr.products);
      setUsers(us.users);
      setOrders(or.orders);
      setNotifications(nt.notifications);
      setMessages(ms.messages);
      setAuditLogs(al.logs);
    } catch (err) {
      onToast('Could not load admin data', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  // ==================== PRODUCT ACTIONS (DOUBLE CONFIRMED) ====================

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
    if (editingProduct) {
      onRequestConfirm({
        title: 'Update Product',
        targetLabel: editingProduct.title,
        description: 'Save changes to this product across the live Luxora catalog?',
        confirmButtonText: 'Update Product',
        tone: 'primary',
        onConfirm: async (phrase) => {
          await apiRequest(`/api/products/${editingProduct.id}`, {
            method: 'PUT',
            body: data,
            confirmPhrase: phrase,
          });
          setEditingProduct(null);
          onToast('Product updated', 'success');
          await loadAll();
          onCatalogChanged();
        },
      });
      return;
    }

    await apiRequest('/api/products', { method: 'POST', body: data });
    onToast('Product published', 'success');
    await loadAll();
    onCatalogChanged();
  }

  function requestDeleteProduct(product: Product) {
    onRequestConfirm({
      title: 'Delete Product',
      targetLabel: product.title,
      description: 'This permanently deletes the product from Luxora and records the action in the audit log.',
      confirmButtonText: 'Delete Product',
      tone: 'danger',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/products/${product.id}`, {
          method: 'DELETE',
          confirmPhrase: phrase,
        });
        onToast('Product deleted', 'success');
        await loadAll();
        onCatalogChanged();
      },
    });
  }

  // ==================== USER / SELLER ACTIONS (DOUBLE CONFIRMED, NEVER ADMIN) ====================

  function requestSellerStatus(
    target: SafeUser,
    sellerStatus: 'approved' | 'rejected' | 'suspended'
  ) {
    if (sellerStatus === 'approved' && !canAdminApproveSeller(target)) {
      onToast(
        'Email verification required',
        'error',
        `${target.email} must verify their email with the 6-digit code before you can approve this store.`
      );
      return;
    }
    const label = sellerStatus === 'approved' ? 'Approve Seller' : sellerStatus === 'rejected' ? 'Reject Seller' : 'Suspend Seller';
    onRequestConfirm({
      title: label,
      targetLabel: `${target.storeName || target.name} (${target.email})`,
      description: `Change this seller account status to "${sellerStatus}"? The seller will be notified immediately.`,
      confirmButtonText: label,
      tone: sellerStatus === 'approved' ? 'primary' : 'danger',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/admin/users/${target.id}/seller-status`, {
          method: 'PATCH',
          body: { sellerStatus },
          confirmPhrase: phrase,
        });
        onToast('Seller status updated', 'success', `${target.email} is now ${sellerStatus}.`);
        await loadAll();
      },
    });
  }

  function requestRoleChange(target: SafeUser, nextRole: 'buyer' | 'seller') {
    if (target.role === 'admin') return;
    onRequestConfirm({
      title: 'Change User Role',
      targetLabel: `${target.name} (${target.email})`,
      description: `Change this user's role from "${target.role}" to "${nextRole}"? Note: Admins can never assign the admin role.`,
      confirmButtonText: `Set as ${nextRole}`,
      tone: 'primary',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/admin/users/${target.id}/role`, {
          method: 'PATCH',
          body: { role: nextRole },
          confirmPhrase: phrase,
        });
        onToast('Role updated', 'success', `${target.email} is now a ${nextRole}.`);
        await loadAll();
      },
    });
  }

  function requestSuspendToggle(target: SafeUser) {
    if (target.role === 'admin') return;
    const nextSuspended = !target.isSuspended;
    onRequestConfirm({
      title: nextSuspended ? 'Suspend User' : 'Restore User',
      targetLabel: `${target.name} (${target.email})`,
      description: nextSuspended
        ? 'Suspended users cannot sign in or place orders until restored.'
        : 'Restore sign-in and shopping access for this user account?',
      confirmButtonText: nextSuspended ? 'Suspend Account' : 'Restore Account',
      tone: nextSuspended ? 'danger' : 'primary',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/admin/users/${target.id}/suspend`, {
          method: 'PATCH',
          body: { isSuspended: nextSuspended },
          confirmPhrase: phrase,
        });
        onToast(nextSuspended ? 'Account suspended' : 'Account restored', 'success');
        await loadAll();
      },
    });
  }

  function requestDeleteUser(target: SafeUser) {
    if (target.role === 'admin') return;
    onRequestConfirm({
      title: 'Delete User Account',
      targetLabel: `${target.name} (${target.email})`,
      description: 'This permanently deletes the user account from the database.',
      confirmButtonText: 'Delete User',
      tone: 'danger',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/admin/users/${target.id}`, {
          method: 'DELETE',
          confirmPhrase: phrase,
        });
        onToast('User deleted', 'success');
        await loadAll();
      },
    });
  }

  // ==================== ORDERS & MESSAGES ====================

  function requestOrderStatus(order: Order, nextStatus: OrderStatus) {
    if (order.status === nextStatus) return;
    onRequestConfirm({
      title: 'Update Order Status',
      targetLabel: `${order.orderNumber} (${order.customerName})`,
      description: `Change order status from "${order.status}" to "${nextStatus}"?`,
      confirmButtonText: 'Update Status',
      tone: nextStatus === 'Cancelled' ? 'danger' : 'primary',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/orders/${order.id}/status`, {
          method: 'PATCH',
          body: { status: nextStatus },
          confirmPhrase: phrase,
        });
        onToast('Order updated', 'success', `${order.orderNumber} is now ${nextStatus}.`);
        await loadAll();
      },
    });
  }

  function requestDeleteOrder(order: Order) {
    onRequestConfirm({
      title: 'Delete Order',
      targetLabel: `${order.orderNumber} · ${formatRs(order.totalAmount)}`,
      description: 'This permanently deletes the order record.',
      confirmButtonText: 'Delete Order',
      tone: 'danger',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/admin/orders/${order.id}`, {
          method: 'DELETE',
          confirmPhrase: phrase,
        });
        onToast('Order deleted', 'success');
        await loadAll();
      },
    });
  }

  function requestDeleteMessage(msg: ContactMessage) {
    onRequestConfirm({
      title: 'Delete Inquiry',
      targetLabel: `${msg.subject} (${msg.email})`,
      description: 'Permanently delete this customer contact message?',
      confirmButtonText: 'Delete Message',
      tone: 'danger',
      onConfirm: async (phrase) => {
        await apiRequest(`/api/admin/messages/${msg.id}`, {
          method: 'DELETE',
          confirmPhrase: phrase,
        });
        onToast('Message deleted', 'success');
        await loadAll();
      },
    });
  }

  async function markAllRead() {
    await apiRequest('/api/admin/notifications/read-all', { method: 'POST' });
    await loadAll();
    onToast('Notifications marked as read', 'info');
  }

  async function toggleMessageStatus(msg: ContactMessage) {
    const status = msg.status === 'open' ? 'resolved' : 'open';
    await apiRequest(`/api/admin/messages/${msg.id}`, {
      method: 'PATCH',
      body: { status },
    });
    await loadAll();
  }

  const filteredUsers = users.filter((u) => {
    if (userFilter === 'buyer') return u.role === 'buyer';
    if (userFilter === 'seller') return u.role === 'seller';
    if (userFilter === 'pending') return u.role === 'seller' && u.sellerStatus === 'pending_approval';
    return true;
  });

  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3; count?: number }[] = [
    { id: 'overview', label: 'Analytics', icon: BarChart3 },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      count: stats?.unreadNotifications || 0,
    },
    { id: 'products', label: 'Products List', icon: Box },
    {
      id: 'users',
      label: 'Users & Sellers',
      icon: Users,
      count: stats?.pendingSellers || 0,
    },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'messages', label: 'Inquiries', icon: Mail, count: stats?.openMessages || 0 },
    { id: 'audit', label: 'Audit Log', icon: History },
  ];

  const renderAdminNav = (closeOnPick = false) => (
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
            className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </span>
            {item.count ? (
              <span className="text-[11px] font-bold bg-red-500 text-white px-2 py-0.5 rounded-full tabular-nums">
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f1f5f9] flex flex-col lg:flex-row">
      {/* Mobile Sidebar Bar */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-600 font-display font-extrabold text-base">
          <ShoppingBag className="w-5 h-5" />
          <span>Luxora Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
          aria-label="Open Luxora Admin menu"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>
      </div>

      <MobileDashboardDrawer
        open={sidebarOpen}
        title="Luxora Admin"
        onClose={() => setSidebarOpen(false)}
      >
        {renderAdminNav(true)}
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
          <span>Luxora Admin</span>
        </div>

        {renderAdminNav(false)}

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
      <main className="flex-1 p-5 sm:p-8 lg:p-10 min-w-0">
        <header className="mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
              Admin Control Center
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Signed in as {user.name} · Every critical action requires two-step verification.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl self-start">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Single-admin rule active</span>
          </div>
        </header>

        {/* OVERVIEW */}
        {tab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Revenue', value: formatRs(stats.revenue) },
                { label: 'Total Orders', value: stats.totalOrders },
                { label: 'Products (Active / All)', value: `${stats.activeProducts} / ${stats.totalProducts}` },
                { label: 'Pending Sellers', value: stats.pendingSellers },
                { label: 'Registered Buyers', value: stats.totalBuyers },
                { label: 'Registered Sellers', value: stats.totalSellers },
                { label: 'Unread Alerts', value: stats.unreadNotifications },
                { label: 'Open Inquiries', value: stats.openMessages },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-white rounded-2xl border border-slate-200 p-5"
                >
                  <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1.5 tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {stats.pendingSellers > 0 && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-indigo-900">
                    {stats.pendingSellers} seller application{stats.pendingSellers === 1 ? '' : 's'} waiting for review
                  </p>
                  <p className="text-xs text-indigo-700 mt-0.5">
                    Verify email status and approve or reject sellers in Users & Sellers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUserFilter('pending');
                    setTab('users');
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  Review Sellers
                </button>
              </div>
            )}
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="grid grid-cols-1 xl:grid-cols-[410px_1fr] gap-7 items-start">
            <ProductFormCard
              initialProduct={editingProduct}
              submitLabel={editingProduct ? 'Save Changes (Double Confirm)' : 'Publish to Store'}
              onCancel={editingProduct ? () => setEditingProduct(null) : undefined}
              onSubmit={handleSaveProduct}
              onToast={onToast}
            />

            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                All Catalog Products ({products.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {products.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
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
                          onClick={() => setEditingProduct(item)}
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
                      <p className="text-xs text-slate-500 font-medium mb-1">
                        {item.category} · {item.sellerName} ·{' '}
                        <span className={item.status === 'Active' ? 'text-emerald-600 font-semibold' : 'text-red-600 font-semibold'}>
                          {item.status}
                        </span>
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
            </section>
          </div>
        )}

        {/* USERS & SELLERS */}
        {tab === 'users' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ['all', 'All Users'],
                  ['buyer', 'Buyers'],
                  ['seller', 'Sellers'],
                  ['pending', 'Pending Approval'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setUserFilter(id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    userFilter === id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-4">User / Store</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Email Verified</th>
                    <th className="py-3.5 px-4">Seller Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">
                          {u.name} {u.isSuspended && <span className="text-red-600 text-xs">(Suspended)</span>}
                        </p>
                        <p className="text-xs text-slate-500">
                          {u.email}
                          {u.storeName ? ` · Store: ${u.storeName}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        {u.role === 'admin' ? (
                          <span className="text-xs font-bold text-indigo-700">Admin (locked)</span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) =>
                              requestRoleChange(u, e.target.value as 'buyer' | 'seller')
                            }
                            aria-label={`Change role for ${u.email}`}
                            className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 outline-none cursor-pointer"
                          >
                            <option value="buyer">Buyer</option>
                            <option value="seller">Seller</option>
                          </select>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        {u.emailVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <Check className="w-3.5 h-3.5" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 capitalize">
                        {u.role === 'seller' ? u.sellerStatus.replace('_', ' ') : '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        {u.role !== 'admin' && (
                          <div className="flex items-center justify-end gap-2">
                            {u.role === 'seller' && u.sellerStatus !== 'approved' && (
                              <button
                                type="button"
                                disabled={!canAdminApproveSeller(u)}
                                title={
                                  canAdminApproveSeller(u)
                                    ? 'Approve this verified seller store'
                                    : 'Seller must verify their email before approval'
                                }
                                onClick={() => requestSellerStatus(u, 'approved')}
                                className="px-2.5 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-lg cursor-pointer"
                              >
                                Approve
                              </button>
                            )}
                            {u.role === 'seller' && u.sellerStatus === 'pending_approval' && (
                              <button
                                type="button"
                                onClick={() => requestSellerStatus(u, 'rejected')}
                                className="px-2.5 py-1.5 text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-lg cursor-pointer"
                              >
                                Reject
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => requestSuspendToggle(u)}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
                            >
                              {u.isSuspended ? 'Restore' : 'Suspend'}
                            </button>
                            <button
                              type="button"
                              onClick={() => requestDeleteUser(u)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              aria-label={`Delete ${u.email}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                        No users match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <section className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No orders placed yet.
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
                        {order.customerName} ({order.customerEmail}) · {order.city}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          requestOrderStatus(order, e.target.value as OrderStatus)
                        }
                        aria-label={`Status for ${order.orderNumber}`}
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 cursor-pointer"
                      >
                        {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                      <button
                        type="button"
                        onClick={() => requestDeleteOrder(order)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label={`Delete order ${order.orderNumber}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="text-slate-600">
                      {order.items.map((i) => `${i.title} ×${i.quantity}`).join(', ')}
                    </span>
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      {formatRs(order.totalAmount)}
                    </span>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* NOTIFICATIONS */}
        {tab === 'notifications' && (
          <section className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void markAllRead()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 rounded-xl cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Mark all read</span>
              </button>
            </div>
            {notifications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No notifications yet. Seller requests, orders, and inquiries appear here.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`bg-white rounded-2xl border p-4 ${
                    n.read ? 'border-slate-200' : 'border-indigo-300 bg-indigo-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{n.title}</p>
                      <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* CONTACT MESSAGES */}
        {tab === 'messages' && (
          <section className="space-y-4">
            {messages.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No contact inquiries yet.
              </div>
            ) : (
              messages.map((msg) => (
                <article
                  key={msg.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{msg.subject}</h3>
                      <p className="text-xs text-slate-500">
                        {msg.name} · {msg.email} · {msg.status}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void toggleMessageStatus(msg)}
                        className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
                      >
                        {msg.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteMessage(msg)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label={`Delete message ${msg.subject}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{msg.message}</p>
                </article>
              ))
            )}
          </section>
        )}

        {/* AUDIT LOG */}
        {tab === 'audit' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Target</th>
                  <th className="py-3.5 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-indigo-700">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 text-slate-900 font-medium">{log.targetLabel}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{log.details}</td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                      No critical admin actions logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
