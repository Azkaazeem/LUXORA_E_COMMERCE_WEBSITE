import { useEffect, useState } from 'react';
import {
  LogOut,
  Menu,
  ShoppingCart,
  UserCircle2,
  X,
} from 'lucide-react';
import type { AppPage, SafeUser } from '../types';
import { getInitials } from './AvatarEditor';

interface NavbarProps {
  page: AppPage;
  user: SafeUser | null;
  cartCount: number;
  onNavigate: (page: AppPage, opts?: { arrivalOnly?: boolean }) => void;
  onOpenCart: () => void;
  onLogout: () => void;
}

export function Navbar({
  page,
  user,
  cartCount,
  onNavigate,
  onOpenCart,
  onLogout,
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerRendered, setDrawerRendered] = useState(false);

  useEffect(() => {
    if (drawerOpen) {
      setDrawerRendered(true);
      return;
    }
    const timer = window.setTimeout(() => setDrawerRendered(false), 220);
    return () => window.clearTimeout(timer);
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const dashboardPage: AppPage =
    user?.role === 'admin'
      ? 'admin-dashboard'
      : user?.role === 'seller'
        ? 'seller-dashboard'
        : 'buyer-dashboard';

  const navItems: { label: string; page: AppPage; arrivalOnly?: boolean }[] = [
    { label: 'Home', page: 'home' },
    { label: 'Shop All', page: 'products' },
    { label: 'New Arrivals', page: 'products', arrivalOnly: true },
    { label: 'About Us', page: 'about' },
    { label: 'Contact', page: 'contact' },
  ];

  function go(target: AppPage, opts?: { arrivalOnly?: boolean }) {
    setDrawerOpen(false);
    onNavigate(target, opts);
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-8 px-5 h-[68px]">
        {/* Left: Mobile hamburger + Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="md:hidden p-2 -ml-2 text-slate-700 hover:text-indigo-600 cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => go('home')}
            className="font-display font-extrabold text-[24px] tracking-tight text-indigo-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Luxora
          </button>
        </div>

        {/* Center: Clean single-line text links */}
        <nav
          className="hidden md:flex items-center gap-7"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const isActive =
              page === item.page && (!item.arrivalOnly || page === 'products');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  go(item.page, item.arrivalOnly ? { arrivalOnly: true } : undefined)
                }
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive && !item.arrivalOnly
                    ? 'text-indigo-600 border-indigo-600'
                    : 'text-slate-600 border-transparent hover:text-indigo-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Primary action & cart trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="relative p-2 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0"
            aria-label={`Shopping bag with ${cartCount} items`}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => go(dashboardPage)}
                className="w-10 h-10 rounded-full overflow-hidden border-2 border-indigo-200 hover:border-indigo-600 bg-indigo-50 text-indigo-700 flex items-center justify-center transition-colors shrink-0 cursor-pointer shadow-xs"
                aria-label={`Open ${user.role === 'admin' ? 'Admin' : user.role === 'seller' ? 'Seller' : 'Account'} dashboard for ${user.name}`}
                title={`${user.name} (${user.role === 'admin' ? 'Admin' : user.role === 'seller' ? 'Seller' : 'Buyer'})`}
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-extrabold">{getInitials(user.name)}</span>
                )}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => go('login')}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile Slide-Out Drawer */}
      {drawerRendered && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className={`absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] ${
              drawerOpen ? 'luxora-backdrop-in' : 'luxora-backdrop-out'
            }`}
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            className={`relative w-[290px] max-w-[85vw] h-full bg-white flex flex-col shadow-2xl ${
              drawerOpen ? 'luxora-drawer-left-in' : 'luxora-drawer-left-out'
            }`}
          >
            <div className="bg-indigo-600 text-white px-5 py-7 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-white/60 shrink-0"
                  />
                ) : user ? (
                  <div className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center text-xs font-extrabold shrink-0">
                    {getInitials(user.name)}
                  </div>
                ) : (
                  <UserCircle2 className="w-9 h-9 shrink-0 opacity-90" />
                )}
                <div className="min-w-0">
                  <p className="text-xs text-indigo-100">Welcome to Luxora</p>
                  <p className="text-sm font-bold truncate">
                    {user ? user.name : 'Guest Shopper'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1 text-white/90 hover:text-white cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 p-4 flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() =>
                    go(item.page, item.arrivalOnly ? { arrivalOnly: true } : undefined)
                  }
                  className="text-left px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <div className="my-2 border-t border-slate-100" />
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => go(dashboardPage)}
                    className="text-left px-4 py-3 rounded-xl text-sm font-semibold text-indigo-600 bg-indigo-50 cursor-pointer"
                  >
                    Open {user.role === 'admin' ? 'Admin' : user.role === 'seller' ? 'Seller' : 'Buyer'} Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onLogout();
                    }}
                    className="text-left px-4 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => go('login')}
                    className="text-left px-4 py-3 rounded-xl text-sm font-semibold text-indigo-600 bg-indigo-50 cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => go('signup')}
                    className="text-left px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Create Account
                  </button>
                </>
              )}
            </nav>
          </aside>
        </div>
      )}
    </header>
  );
}
