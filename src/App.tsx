import { useCallback, useEffect, useState } from 'react';
import type {
  AppPage,
  CartItem,
  HealthInfo,
  Order,
  Product,
  SafeUser,
} from './types';
import { apiRequest, setAccessToken } from './utils/api';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { AuthPromptModal } from './components/AuthPromptModal';
import { LogoutConfirmModal } from './components/LogoutConfirmModal';
import { ConfirmActionModal } from './components/ConfirmActionModal';
import {
  DoubleConfirmModal,
  type DoubleConfirmRequest,
} from './components/DoubleConfirmModal';
import { ToastStack, type ToastItem, type ToastTone } from './components/ToastStack';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AuthPages } from './pages/AuthPages';
import { BuyerDashboard } from './pages/BuyerDashboard';
import { SellerDashboard } from './pages/SellerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

export default function App() {
  const [page, setPage] = useState<AppPage>('home');
  const [arrivalFilter, setArrivalFilter] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [buyNowItem, setBuyNowItem] = useState<{
    product: Product;
    color: string;
    quantity: number;
  } | null>(null);

  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [user, setUser] = useState<SafeUser | null>(null);
  const [devVerifyCode, setDevVerifyCode] = useState<string | undefined>(undefined);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [pendingCartRemove, setPendingCartRemove] = useState<{
    productId: string;
    title: string;
  } | null>(null);
  const [removingCartItem, setRemovingCartItem] = useState(false);
  const [confirmRequest, setConfirmRequest] = useState<DoubleConfirmRequest | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((title: string, tone: ToastTone, description?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, tone, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await apiRequest<{ products: Product[] }>('/api/products');
      setProducts(res.products);
      setSelectedProduct((prev) =>
        prev ? res.products.find((p) => p.id === prev.id) || prev : null
      );
    } catch {
      pushToast('Could not load products', 'error');
    } finally {
      setLoadingProducts(false);
    }
  }, [pushToast]);

  const loadCart = useCallback(async () => {
    try {
      const res = await apiRequest<{ items: CartItem[]; subtotal: number }>('/api/cart');
      setCartItems(res.items);
      setCartSubtotal(res.subtotal);
    } catch {
      setCartItems([]);
      setCartSubtotal(0);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
    void apiRequest<HealthInfo>('/api/health')
      .then((info) => setHealth(info))
      .catch(() => {});

    // Attempt silent session restore via HttpOnly cookie without triggering 401 console error
    void apiRequest<{ token: string | null; user: SafeUser | null }>('/api/auth/session')
      .then((res) => {
        if (res.token && res.user) {
          setAccessToken(res.token);
          setUser(res.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => {
        setUser(null);
      });
  }, [loadProducts]);

  useEffect(() => {
    if (user) {
      void loadCart();
    } else {
      setCartItems([]);
      setCartSubtotal(0);
    }
  }, [user, loadCart]);

  function navigate(target: AppPage, opts?: { arrivalOnly?: boolean }) {
    if (target === 'products') {
      setArrivalFilter(Boolean(opts?.arrivalOnly));
    }
    if (target !== 'checkout') {
      setBuyNowItem(null);
    }
    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleViewProduct(product: Product) {
    setSelectedProduct(product);
    setPage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleAuthSuccess(loggedInUser: SafeUser, devCode?: string) {
    setUser(loggedInUser);
    setDevVerifyCode(devCode);
    void apiRequest<HealthInfo>('/api/health')
      .then((info) => setHealth(info))
      .catch(() => {});
    if (loggedInUser.role === 'admin') {
      pushToast('Welcome Admin', 'success', 'Signed in to the Admin Control Center.');
      navigate('admin-dashboard');
    } else if (loggedInUser.role === 'seller') {
      pushToast(
        'Welcome Seller',
        'success',
        loggedInUser.sellerStatus === 'approved'
          ? 'Your Seller Studio is ready.'
          : 'Complete email verification and wait for admin approval to list products.'
      );
      navigate('seller-dashboard');
    } else {
      if (!loggedInUser.emailVerified) {
        pushToast(
          'Verify your email address',
          'info',
          `Enter the 6-digit code sent to ${loggedInUser.email} to start placing orders.`
        );
        navigate('buyer-dashboard');
      } else {
        pushToast(`Welcome, ${loggedInUser.name}`, 'success', 'You can now shop and place orders.');
        navigate('home');
      }
    }
  }

  function requestLogout() {
    setLogoutModalOpen(true);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore logout error
    } finally {
      setLoggingOut(false);
      setLogoutModalOpen(false);
    }
    setAccessToken(null);
    setUser(null);
    setDevVerifyCode(undefined);
    setCartItems([]);
    setCartSubtotal(0);
    setCartOpen(false);
    pushToast('Signed out', 'info', 'You are now browsing as a guest.');
    navigate('home');
  }

  async function handleAddToCart(product: Product, color?: string, quantity = 1) {
    if (!user) {
      setAuthPromptOpen(true);
      return;
    }
    try {
      const res = await apiRequest<{ items: CartItem[]; subtotal: number }>('/api/cart', {
        method: 'POST',
        body: {
          productId: product.id,
          color: color || product.colors[0] || '',
          quantity,
        },
      });
      setCartItems(res.items);
      setCartSubtotal(res.subtotal);
      pushToast('Added to bag', 'success', `${product.title} × ${quantity}`);
      setCartOpen(true);
    } catch (err) {
      pushToast('Could not add item', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  async function handleUpdateCartQty(productId: string, color: string, quantity: number) {
    if (quantity <= 0) {
      requestRemoveCartItem(productId);
      return;
    }
    try {
      const res = await apiRequest<{ items: CartItem[]; subtotal: number }>(
        `/api/cart/${productId}`,
        {
          method: 'PATCH',
          body: { color, quantity },
        }
      );
      setCartItems(res.items);
      setCartSubtotal(res.subtotal);
    } catch (err) {
      pushToast('Could not update bag', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  function requestRemoveCartItem(productId: string) {
    const target = cartItems.find((item) => item.productId === productId);
    setPendingCartRemove({
      productId,
      title: target?.product.title || 'this item',
    });
  }

  async function confirmRemoveCartItem() {
    if (!pendingCartRemove) return;
    setRemovingCartItem(true);
    try {
      const res = await apiRequest<{ items: CartItem[]; subtotal: number }>(
        `/api/cart/${pendingCartRemove.productId}`,
        { method: 'DELETE' }
      );
      setCartItems(res.items);
      setCartSubtotal(res.subtotal);
      pushToast('Removed from bag', 'info', `${pendingCartRemove.title} was removed.`);
    } catch (err) {
      pushToast('Could not remove item', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setRemovingCartItem(false);
      setPendingCartRemove(null);
    }
  }

  function handleBuyNow(product: Product, color: string, quantity: number) {
    if (!user) {
      setAuthPromptOpen(true);
      return;
    }
    setBuyNowItem({ product, color, quantity });
    setPage('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleToggleWishlist(productId: string) {
    if (!user) {
      setAuthPromptOpen(true);
      return;
    }
    const exists = user.wishlist.includes(productId);
    try {
      const res = await apiRequest<{ wishlist: string[] }>(`/api/wishlist/${productId}`, {
        method: exists ? 'DELETE' : 'POST',
      });
      setUser({ ...user, wishlist: res.wishlist });
      pushToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'success');
    } catch (err) {
      pushToast('Wishlist error', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  async function handleSubmitReview(productId: string, rating: number, comment: string) {
    if (!user) {
      setAuthPromptOpen(true);
      return;
    }
    try {
      const res = await apiRequest<{ product: Product }>(`/api/products/${productId}/reviews`, {
        method: 'POST',
        body: { rating, comment },
      });
      setSelectedProduct(res.product);
      setProducts((prev) => prev.map((p) => (p.id === res.product.id ? res.product : p)));
      pushToast('Review submitted', 'success', 'Thank you for your feedback.');
    } catch (err) {
      pushToast('Review failed', 'error', err instanceof Error ? err.message : undefined);
    }
  }

  function handleOrderComplete(_order: Order) {
    setBuyNowItem(null);
    void loadCart();
    void loadProducts();
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Full-bleed auth pages matching login.css / style.css
  if (page === 'login' || page === 'signup' || page === 'forgot') {
    return (
      <>
        <AuthPages
          mode={page}
          health={health}
          onAuthSuccess={handleAuthSuccess}
          onNavigate={navigate}
          onToast={pushToast}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900 flex flex-col">
      <Navbar
        page={page}
        user={user}
        cartCount={cartCount}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onLogout={requestLogout}
      />

      <div className="flex-1">
        {page === 'home' && (
          <HomePage
            products={products}
            loading={loadingProducts}
            onNavigate={navigate}
            onViewProduct={handleViewProduct}
            onAddToCart={(p) => void handleAddToCart(p)}
          />
        )}

        {page === 'products' && (
          <ProductsPage
            key={`products-${arrivalFilter ? 'new' : 'all'}`}
            products={products}
            loading={loadingProducts}
            initialArrivalOnly={arrivalFilter}
            onViewProduct={handleViewProduct}
            onAddToCart={(p) => void handleAddToCart(p)}
          />
        )}

        {page === 'detail' && selectedProduct && (
          <ProductDetailPage
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={products.filter(
              (p) => p.id !== selectedProduct.id && p.category === selectedProduct.category
            )}
            user={user}
            onBack={() => navigate('products')}
            onViewProduct={handleViewProduct}
            onAddToCart={(p, c, q) => void handleAddToCart(p, c, q)}
            onBuyNow={handleBuyNow}
            onToggleWishlist={(id) => void handleToggleWishlist(id)}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {page === 'about' && <AboutPage />}

        {page === 'contact' && <ContactPage onToast={pushToast} />}

        {page === 'checkout' && (
          <CheckoutPage
            user={user}
            cartItems={cartItems}
            buyNowItem={buyNowItem}
            onOrderComplete={handleOrderComplete}
            onNavigate={navigate}
            onToast={pushToast}
          />
        )}

        {page === 'buyer-dashboard' && user && (
          <BuyerDashboard
            user={user}
            devVerificationCode={devVerifyCode}
            allProducts={products}
            onUserUpdated={setUser}
            onViewProduct={handleViewProduct}
            onAddToCart={(p) => void handleAddToCart(p)}
            onNavigate={navigate}
            onLogout={requestLogout}
            onToast={pushToast}
          />
        )}

        {page === 'seller-dashboard' && user && (
          <SellerDashboard
            user={user}
            devVerificationCode={devVerifyCode}
            onUserUpdated={setUser}
            onCatalogChanged={() => void loadProducts()}
            onRequestConfirm={setConfirmRequest}
            onLogout={requestLogout}
            onToast={pushToast}
          />
        )}

        {page === 'admin-dashboard' && user && user.role === 'admin' && (
          <AdminDashboard
            user={user}
            onCatalogChanged={() => void loadProducts()}
            onRequestConfirm={setConfirmRequest}
            onLogout={requestLogout}
            onToast={pushToast}
          />
        )}
      </div>

      <CartDrawer
        open={cartOpen}
        user={user}
        items={cartItems}
        subtotal={cartSubtotal}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(pid, col, qty) => void handleUpdateCartQty(pid, col, qty)}
        onRemoveItem={requestRemoveCartItem}
        onCheckout={() => {
          setBuyNowItem(null);
          navigate('checkout');
        }}
        onSignIn={() => navigate('login')}
      />

      <AuthPromptModal
        open={authPromptOpen}
        onClose={() => setAuthPromptOpen(false)}
        onLogin={() => navigate('login')}
        onSignup={() => navigate('signup')}
      />

      <DoubleConfirmModal
        request={confirmRequest}
        onClose={() => setConfirmRequest(null)}
      />

      <ConfirmActionModal
        open={Boolean(pendingCartRemove)}
        tone="danger"
        title="Remove item from bag?"
        description={`Are you sure you want to remove "${pendingCartRemove?.title || 'this item'}" from your shopping bag? Choose Cancel to keep it saved.`}
        cancelLabel="Cancel"
        confirmLabel="OK, Remove"
        loading={removingCartItem}
        onCancel={() => setPendingCartRemove(null)}
        onConfirm={() => void confirmRemoveCartItem()}
      />

      <LogoutConfirmModal
        open={logoutModalOpen}
        userName={user?.name}
        loading={loggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={() => void handleLogout()}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
