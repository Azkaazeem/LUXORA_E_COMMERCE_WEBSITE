import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Truck, XCircle } from 'lucide-react';
import type { AppPage, CartItem, Order, Product, SafeUser } from '../types';
import { apiRequest } from '../utils/api';
import { calculateCartTotals, canBuyerPlaceOrder, DELIVERY_FEE, formatRs, PROVINCES } from '../utils/commerce';
import { SafeImage } from '../components/SafeImage';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { WarningBanner } from '../components/WarningBanner';
import { validatePhoneNumber } from '../utils/validation';

interface CheckoutPageProps {
  user: SafeUser | null;
  cartItems: CartItem[];
  buyNowItem: { product: Product; color: string; quantity: number } | null;
  onOrderComplete: (order: Order) => void;
  onNavigate: (page: AppPage) => void;
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

export function CheckoutPage({
  user,
  cartItems,
  buyNowItem,
  onOrderComplete,
  onNavigate,
  onToast,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [province, setProvince] = useState(user?.province || 'Sindh');
  const [city, setCity] = useState(user?.city || '');
  const [address, setAddress] = useState(user?.address || '');
  const [submitting, setSubmitting] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const checkoutItems = buyNowItem
    ? [
        {
          productId: buyNowItem.product.id,
          title: buyNowItem.product.title,
          price: buyNowItem.product.price,
          quantity: buyNowItem.quantity,
          color: buyNowItem.color,
          imageUrl: buyNowItem.product.imageUrl,
        },
      ]
    : cartItems.map((i) => ({
        productId: i.productId,
        title: i.product.title,
        price: i.product.price,
        quantity: i.quantity,
        color: i.color,
        imageUrl: i.product.imageUrl,
      }));

  const totals = calculateCartTotals(checkoutItems, DELIVERY_FEE);

  if (!user) {
    return (
      <main className="max-w-lg mx-auto px-5 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm">
          <h1 className="font-display font-bold text-2xl text-slate-900 mb-2">
            Sign in required
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            Please sign in to complete your order securely.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
          >
            Go to Login
          </button>
        </div>
      </main>
    );
  }

  async function handleCancelConfirmedOrder() {
    if (!confirmedOrder) return;
    setCancellingOrder(true);
    try {
      const res = await apiRequest<{ order: Order }>(`/api/orders/${confirmedOrder.id}/cancel`, {
        method: 'POST',
      });
      setConfirmedOrder(res.order);
      setCancelModalOpen(false);
      onToast('Order cancelled', 'info', `Order ${res.order.orderNumber} has been cancelled.`);
    } catch (err) {
      setCancelModalOpen(false);
      onToast('Could not cancel order', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setCancellingOrder(false);
    }
  }

  if (confirmedOrder) {
    const isCancelled = confirmedOrder.status === 'Cancelled';
    return (
      <main className="max-w-2xl mx-auto px-5 py-14">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-lg p-8 text-center">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              isCancelled ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {isCancelled ? <XCircle className="w-9 h-9" /> : <CheckCircle2 className="w-9 h-9" />}
          </div>
          <h1 className="font-display font-extrabold text-3xl text-slate-900 mb-2">
            {isCancelled ? 'Order Cancelled' : 'Order Confirmed'}
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            Order <strong className="font-mono text-indigo-600">{confirmedOrder.orderNumber}</strong>{' '}
            {isCancelled
              ? 'has been cancelled and product stock has been restored.'
              : 'has been placed and is now being prepared for shipment.'}
          </p>
          <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5 text-left mb-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Customer</span>
              <span className="font-semibold text-slate-900">{confirmedOrder.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <span className={`font-semibold ${isCancelled ? 'text-red-600' : 'text-emerald-700'}`}>
                {confirmedOrder.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Delivery Address</span>
              <span className="font-semibold text-slate-900 text-right">
                {confirmedOrder.address}, {confirmedOrder.city}, {confirmedOrder.province}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-semibold text-slate-900">Cash on Delivery</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 text-base">
              <span className="font-bold text-slate-900">Total Bill</span>
              <span className="font-extrabold text-indigo-600 tabular-nums">
                {formatRs(confirmedOrder.totalAmount)}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  user.role === 'admin'
                    ? 'admin-dashboard'
                    : user.role === 'seller'
                      ? 'seller-dashboard'
                      : 'buyer-dashboard'
                )
              }
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
            >
              View My Orders
            </button>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl cursor-pointer"
            >
              Continue Shopping
            </button>
            {!isCancelled && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="px-6 py-3 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold rounded-xl cursor-pointer"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>

        <ConfirmActionModal
          open={cancelModalOpen}
          tone="danger"
          title="Cancel this order?"
          description={`Are you sure you want to cancel order ${confirmedOrder.orderNumber}? Choose Keep Order to save it.`}
          cancelLabel="Keep Order"
          confirmLabel="Yes, Cancel Order"
          loading={cancellingOrder}
          onCancel={() => setCancelModalOpen(false)}
          onConfirm={() => void handleCancelConfirmedOrder()}
        />
      </main>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <main className="max-w-lg mx-auto px-5 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm">
          <h1 className="font-display font-bold text-2xl text-slate-900 mb-2">
            Your bag is empty
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            Add products to your shopping bag before checking out.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
          >
            Browse Products
          </button>
        </div>
      </main>
    );
  }

  const emailVerifiedForCheckout = canBuyerPlaceOrder(user);

  function handlePlaceOrderRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!emailVerifiedForCheckout) {
      onToast(
        'Email verification required',
        'error',
        'Please verify your email address with the 6-digit code sent to your inbox before placing an order.'
      );
      return;
    }
    const err = validatePhoneNumber(phone);
    if (err) {
      setPhoneError(err);
      return;
    }
    setPhoneError('');
    setConfirmOpen(true);
  }

  async function submitConfirmedOrder() {
    setSubmitting(true);
    try {
      const payload = {
        customerName,
        phone,
        province,
        city,
        address,
        paymentMethod: 'COD' as const,
        ...(buyNowItem
          ? {
              buyNowItem: {
                productId: buyNowItem.product.id,
                quantity: buyNowItem.quantity,
                color: buyNowItem.color,
              },
            }
          : {}),
      };
      const res = await apiRequest<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: payload,
      });
      setConfirmOpen(false);
      setConfirmedOrder(res.order);
      onOrderComplete(res.order);
      onToast('Order placed successfully', 'success', `Order ${res.order.orderNumber} confirmed.`);
    } catch (err) {
      setConfirmOpen(false);
      onToast('Order failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-[1140px] mx-auto px-5 py-8 md:py-10">
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mb-6">
        Checkout
      </h1>
      {!emailVerifiedForCheckout && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-950">Email verification required</p>
              <p className="text-xs text-amber-900 mt-0.5">
                Please verify your email ({user.email}) with the 6-digit code sent to your inbox
                before placing an order.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onNavigate(user.role === 'seller' ? 'seller-dashboard' : 'buyer-dashboard')
            }
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shrink-0 cursor-pointer transition-colors"
          >
            Verify Email Now
          </button>
        </div>
      )}
      <form
        onSubmit={handlePlaceOrderRequest}
        className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start"
      >
        <div className="space-y-5">
          {/* Payment Method */}
          <section className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Payment Method</h2>
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-2 border border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold text-sm px-4 py-3 rounded-xl cursor-pointer">
                <input type="radio" name="payment" checked readOnly className="accent-indigo-600" />
                <span>Cash on Delivery (COD)</span>
              </label>
              <label className="inline-flex items-center gap-2 border border-slate-200 bg-slate-50 text-slate-400 font-medium text-sm px-4 py-3 rounded-xl cursor-not-allowed">
                <input type="radio" name="payment" disabled />
                <span>Credit / Debit Card (Coming Soon)</span>
              </label>
            </div>
          </section>

          {/* Delivery Information */}
          <section className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Delivery Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="c-name" className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Full Name
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your first and last name"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
                />
              </div>
              <div>
                <label htmlFor="c-phone" className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="c-phone"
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
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="c-province" className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Province
                </label>
                <select
                  id="c-province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
                >
                  {PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="c-city" className="block text-xs font-semibold text-slate-600 mb-1.5">
                  City
                </label>
                <input
                  id="c-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Karachi, Lahore"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="c-address" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Full Street Address
              </label>
              <input
                id="c-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House#, Street#, Area, Landmark..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
              />
            </div>
          </section>

          {/* Package Items */}
          <section className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Package Details ({totals.itemCount} item{totals.itemCount === 1 ? '' : 's'})
            </h2>
            <div className="flex items-center gap-3 p-3.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-sm mb-5">
              <Truck className="w-5 h-5 shrink-0" />
              <div className="flex-1">
                <p className="font-bold text-xs">Standard Delivery</p>
                <p className="text-xs text-indigo-600/80">Estimated arrival: 3–5 business days</p>
              </div>
              <span className="font-bold tabular-nums">{formatRs(DELIVERY_FEE)}</span>
            </div>

            <div className="divide-y divide-slate-100">
              {checkoutItems.map((item) => (
                <div
                  key={`${item.productId}-${item.color}`}
                  className="py-3.5 flex items-center gap-4"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-18 h-18 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      Qty: {item.quantity} · Color: {item.color || 'Standard'}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-indigo-600 tabular-nums whitespace-nowrap">
                    {formatRs(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Summary Box */}
        <aside className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm lg:sticky lg:top-[88px]">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h2>
          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Items Total ({totals.itemCount})</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatRs(totals.subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatRs(totals.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-100 text-lg font-extrabold text-slate-900">
              <span>Total</span>
              <span className="text-indigo-600 tabular-nums">{formatRs(totals.total)}</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 text-right mt-2">VAT included where applicable</p>
          <button
            type="submit"
            disabled={submitting || !emailVerifiedForCheckout}
            className="w-full mt-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer"
          >
            {!emailVerifiedForCheckout
              ? 'Verify Email to Place Order'
              : submitting
                ? 'Placing Order...'
                : 'Place Order'}
          </button>
        </aside>
      </form>

      <ConfirmActionModal
        open={confirmOpen}
        tone="primary"
        title="Confirm your order?"
        description={`Place this Cash on Delivery order for ${totals.itemCount} item${totals.itemCount === 1 ? '' : 's'} totaling ${formatRs(totals.total)}? ${
          buyNowItem
            ? 'Click OK to confirm or Cancel to go back.'
            : 'Click OK to place the order and clear your bag, or Cancel to keep your items saved.'
        }`}
        cancelLabel="Cancel"
        confirmLabel="OK, Place Order"
        loading={submitting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void submitConfirmedOrder()}
      />
    </main>
  );
}
