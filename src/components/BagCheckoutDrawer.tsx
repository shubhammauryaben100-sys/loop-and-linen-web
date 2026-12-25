import { ArrowLeft, CheckCircle2, Gift, Lock, Minus, Plus, ShieldCheck, Trash2, WifiOff, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { createOrderRecord } from '../services/orderService';
import type {
  CartItem,
  DeliverySpeed,
  PaymentFormInput,
  ShippingFormInput,
  StoredOrder,
} from '../types/shop';
import {
  calculateCartTotals,
  EXPRESS_GIFT_SHIPPING_FEE,
  extractCardLast4,
  formatCardNumberDisplay,
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  MAX_GIFT_NOTE_LENGTH,
  validatePaymentForm,
  validateShippingForm,
} from '../utils/shopLogic';

type CheckoutStep = 'bag' | 'shipping' | 'payment' | 'confirmed';

interface BagCheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  user: User | null;
  isOnline: boolean;
  onClose: () => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onOrderConfirmed: (order: StoredOrder) => void;
  onOpenTrackOrder: () => void;
  onSignIn: () => Promise<void>;
}

const EMPTY_SHIPPING: ShippingFormInput = {
  customerName: '',
  customerEmail: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  deliverySpeed: 'standard',
  giftNote: '',
};

const EMPTY_PAYMENT: PaymentFormInput = {
  method: 'card_demo',
  cardName: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvv: '',
};

export function BagCheckoutDrawer({
  open,
  items,
  user,
  isOnline,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderConfirmed,
  onOpenTrackOrder,
  onSignIn,
}: BagCheckoutDrawerProps) {
  const [step, setStep] = useState<CheckoutStep>('bag');
  const [shipping, setShipping] = useState<ShippingFormInput>(EMPTY_SHIPPING);
  const [payment, setPayment] = useState<PaymentFormInput>(EMPTY_PAYMENT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<StoredOrder | null>(null);

  useEffect(() => {
    if (open && user) {
      setShipping((prev) => ({
        ...prev,
        customerName: prev.customerName || user.displayName || '',
        customerEmail: prev.customerEmail || user.email || '',
      }));
    }
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const deliverySpeed: DeliverySpeed = shipping.deliverySpeed || 'standard';
  const totals = calculateCartTotals(items, deliverySpeed);
  const progressPct = Math.min(100, Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const handleShippingSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateShippingForm(shipping);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setPayment((prev) => ({
      ...prev,
      cardName: prev.cardName || shipping.customerName,
    }));
    setStep('payment');
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validation = validatePaymentForm(payment);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmitting(true);

    try {
      const saved = await createOrderRecord({
        user,
        shipping,
        paymentMethod: payment.method,
        cardLast4: extractCardLast4(payment.cardNumber),
        items,
        subtotal: totals.subtotal,
        bundleDiscount: totals.bundleSavings,
        shippingFee: totals.shipping,
        tax: totals.tax,
        total: totals.total,
        deliverySpeed,
        giftNote: shipping.giftNote,
      });
      setConfirmedOrder(saved);
      onOrderConfirmed(saved);
      onClearCart();
      setPayment(EMPTY_PAYMENT);
      setStep('confirmed');
    } catch (err) {
      console.error('Order creation failed:', err);
      setSubmitError('Could not complete your order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3B281E]/40 backdrop-blur-[2px] animate-fade"
      onClick={handleClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag and demo checkout"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FFF9F0] border-l border-[#E8D5C0] shadow-2xl flex flex-col animate-drawer"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E8D5C0] flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2.5">
            {(step === 'shipping' || step === 'payment') && (
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setStep(step === 'payment' ? 'shipping' : 'bag');
                }}
                aria-label="Go back"
                className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-[#FCECD8] text-[#3B281E] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-display text-xl font-medium text-[#3B281E]">
              {step === 'bag' && `Your Bag (${totals.itemCount})`}
              {step === 'shipping' && 'Shipping & Gift'}
              {step === 'payment' && 'Demo Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-[#FCECD8] text-[#3B281E] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Offline Connectivity Banner */}
        {!isOnline && (
          <div className="px-6 py-2.5 bg-[#FFF3E4] border-b border-[#E8D5C0] flex items-center gap-2 text-xs text-[#6E4F3A]">
            <WifiOff className="w-4 h-4 text-[#C97450] shrink-0" aria-hidden="true" />
            <span>You&rsquo;re offline — we&rsquo;ll sync your order as soon as you reconnect.</span>
          </div>
        )}

        {/* Step Indicator */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-6 py-2.5 border-b border-[#E8D5C0] bg-[#FFF3E4] flex items-center gap-2 text-xs text-[#876A56]">
            <span className={step === 'bag' ? 'font-semibold text-[#3B281E]' : ''}>1. Bag</span>
            <span aria-hidden="true">/</span>
            <span className={step === 'shipping' ? 'font-semibold text-[#3B281E]' : ''}>2. Shipping</span>
            <span aria-hidden="true">/</span>
            <span className={step === 'payment' ? 'font-semibold text-[#3B281E]' : ''}>3. Payment</span>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'bag' && (
            <>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-display text-2xl text-[#3B281E] mb-2">Your bag is empty</p>
                  <p className="text-sm text-[#6E4F3A] max-w-[28ch] mb-6">
                    Explore buttercream and peach laptop sleeves, earphone covers, and floral hair clips.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-6 py-2.5 text-sm font-semibold rounded-full bg-[#E89D7A] text-[#3B281E] hover:bg-[#DC8D68] transition-colors cursor-pointer"
                  >
                    Browse Collection
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Free shipping threshold progress */}
                  <div className="bg-white rounded-2xl border border-[#E8D5C0] p-4">
                    <p className="text-xs text-[#6E4F3A] mb-2 tabular-nums">
                      {totals.freeShippingRemaining > 0
                        ? `Add ${formatPrice(totals.freeShippingRemaining)} more for free Standard Studio Mail.`
                        : 'Free Standard Studio Mail unlocked on this order.'}
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-[#FCECD8] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#6E8F6B] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Line items */}
                  <ul className="divide-y divide-[#E8D5C0]">
                    {items.map((item) => (
                      <li key={item.key} className="py-4 flex gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded-xl object-cover bg-[#FCECD8] border border-[#E8D5C0] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-medium text-[#3B281E] truncate">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name} from bag`}
                              className="p-1 text-[#876A56] hover:text-[#B5564F] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <p className="mt-0.5 text-xs text-[#6E4F3A] flex items-center gap-1.5">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: item.colorHex }}
                            />
                            <span className="truncate">{item.colorName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{item.size}</span>
                          </p>

                          {item.bundleItems && item.bundleItems.length > 0 && (
                            <p className="mt-1 text-[11px] text-[#6E8F6B]">
                              15% Matching Set savings included (−{formatPrice(item.bundleDiscount || 0)})
                            </p>
                          )}

                          {item.giftNote && (
                            <p className="mt-1 text-[11px] italic text-[#876A56] inline-flex items-center gap-1 truncate max-w-full">
                              <Gift className="w-3 h-3 shrink-0 text-[#C97450]" aria-hidden="true" />
                              <span className="truncate">&ldquo;{item.giftNote}&rdquo;</span>
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E8D5C0] bg-white rounded-full px-0.5 py-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                                aria-label={`Decrease quantity for ${item.name}`}
                                className="w-7 h-7 inline-flex items-center justify-center rounded-full hover:bg-[#FCECD8] text-[#3B281E] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <span className="w-7 text-center text-xs font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                                aria-label={`Increase quantity for ${item.name}`}
                                className="w-7 h-7 inline-flex items-center justify-center rounded-full hover:bg-[#FCECD8] text-[#3B281E] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                            <span className="text-sm font-medium text-[#3B281E] tabular-nums">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {step === 'shipping' && (
            <form id="shipping-form" onSubmit={handleShippingSubmit} noValidate className="space-y-4">
              {!user && (
                <div className="bg-white rounded-2xl border border-[#E8D5C0] p-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-[#6E4F3A]">
                    Sign in to sync orders across devices, or check out as a guest below.
                  </p>
                  <button
                    type="button"
                    onClick={() => void onSignIn()}
                    className="px-3.5 py-1.5 text-xs font-medium rounded-full bg-[#FCECD8] text-[#3B281E] hover:bg-[#E89D7A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign in
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="ship-name" className="block text-xs font-medium text-[#3B281E] mb-1">
                  Full name
                </label>
                <input
                  id="ship-name"
                  type="text"
                  autoComplete="name"
                  value={shipping.customerName}
                  onChange={(e) => setShipping({ ...shipping, customerName: e.target.value })}
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:outline-none ${
                    errors.customerName ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                  }`}
                />
                {errors.customerName && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.customerName}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ship-email" className="block text-xs font-medium text-[#3B281E] mb-1">
                    Email
                  </label>
                  <input
                    id="ship-email"
                    type="email"
                    autoComplete="email"
                    value={shipping.customerEmail}
                    onChange={(e) => setShipping({ ...shipping, customerEmail: e.target.value })}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:outline-none ${
                      errors.customerEmail ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                    }`}
                  />
                  {errors.customerEmail && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.customerEmail}</p>}
                </div>
                <div>
                  <label htmlFor="ship-phone" className="block text-xs font-medium text-[#3B281E] mb-1">
                    Phone
                  </label>
                  <input
                    id="ship-phone"
                    type="tel"
                    autoComplete="tel"
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:outline-none ${
                      errors.phone ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                    }`}
                  />
                  {errors.phone && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="ship-address" className="block text-xs font-medium text-[#3B281E] mb-1">
                  Street address
                </label>
                <input
                  id="ship-address"
                  type="text"
                  autoComplete="street-address"
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:outline-none ${
                    errors.address ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                  }`}
                />
                {errors.address && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ship-city" className="block text-xs font-medium text-[#3B281E] mb-1">
                    City
                  </label>
                  <input
                    id="ship-city"
                    type="text"
                    autoComplete="address-level2"
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:outline-none ${
                      errors.city ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                    }`}
                  />
                  {errors.city && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.city}</p>}
                </div>
                <div>
                  <label htmlFor="ship-postal" className="block text-xs font-medium text-[#3B281E] mb-1">
                    PIN / Postal code
                  </label>
                  <input
                    id="ship-postal"
                    type="text"
                    autoComplete="postal-code"
                    value={shipping.postalCode}
                    onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:outline-none ${
                      errors.postalCode ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                    }`}
                  />
                  {errors.postalCode && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.postalCode}</p>}
                </div>
              </div>

              {/* Delivery speed selector */}
              <fieldset className="pt-2 space-y-2">
                <legend className="text-xs font-medium text-[#3B281E] mb-1.5">Delivery speed</legend>
                <label
                  className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer ${
                    deliverySpeed === 'standard' ? 'bg-white border-[#C97450]' : 'bg-white/60 border-[#E8D5C0]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-medium text-[#3B281E]">
                    <input
                      type="radio"
                      name="deliverySpeed"
                      checked={deliverySpeed === 'standard'}
                      onChange={() => setShipping({ ...shipping, deliverySpeed: 'standard' })}
                    />
                    Standard Studio Mail (4–7 days)
                  </span>
                  <span className="text-xs text-[#6E4F3A] tabular-nums">
                    {totals.subtotal >= FREE_SHIPPING_THRESHOLD ? 'Free' : '₹99'}
                  </span>
                </label>
                <label
                  className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer ${
                    deliverySpeed === 'express_gift' ? 'bg-white border-[#C97450]' : 'bg-white/60 border-[#E8D5C0]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-medium text-[#3B281E]">
                    <input
                      type="radio"
                      name="deliverySpeed"
                      checked={deliverySpeed === 'express_gift'}
                      onChange={() => setShipping({ ...shipping, deliverySpeed: 'express_gift' })}
                    />
                    Express Gift Box (2–4 days)
                  </span>
                  <span className="text-xs text-[#6E4F3A] tabular-nums">{formatPrice(EXPRESS_GIFT_SHIPPING_FEE)}</span>
                </label>
              </fieldset>

              <div>
                <label htmlFor="ship-gift-note" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B281E] mb-1">
                  <Gift className="w-3.5 h-3.5 text-[#C97450]" aria-hidden="true" />
                  <span>Handwritten gift note (optional)</span>
                </label>
                <textarea
                  id="ship-gift-note"
                  rows={2}
                  maxLength={MAX_GIFT_NOTE_LENGTH}
                  value={shipping.giftNote || ''}
                  onChange={(e) => setShipping({ ...shipping, giftNote: e.target.value })}
                  placeholder="Included inside our linen-wrapped box..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#E8D5C0] rounded-xl focus:border-[#C97450] focus:outline-none resize-none"
                />
                {errors.giftNote && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.giftNote}</p>}
              </div>
            </form>
          )}

          {step === 'payment' && (
            <form id="payment-form" onSubmit={handlePlaceOrder} noValidate className="space-y-5">
              <div className="bg-[#E9F0E8] rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-[#2F462D]">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#6E8F6B]" aria-hidden="true" />
                <p>
                  <strong>Demo Checkout — No real payment charged.</strong> Raw card numbers and CVVs are never stored; only the last 4 digits appear on your receipt.
                </p>
              </div>

              <fieldset className="space-y-2.5">
                <legend className="text-xs font-medium text-[#3B281E] mb-2">Payment method</legend>

                <label
                  className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                    payment.method === 'card_demo'
                      ? 'bg-white border-[#C97450]'
                      : 'bg-white/60 border-[#E8D5C0]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-[#3B281E]">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card_demo"
                      checked={payment.method === 'card_demo'}
                      onChange={() => {
                        setErrors({});
                        setPayment({ ...payment, method: 'card_demo' });
                      }}
                    />
                    Credit or Debit Card (Demo)
                  </span>
                  <Lock className="w-3.5 h-3.5 text-[#876A56]" aria-hidden="true" />
                </label>

                <label
                  className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                    payment.method === 'cod'
                      ? 'bg-white border-[#C97450]'
                      : 'bg-white/60 border-[#E8D5C0]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-[#3B281E]">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={payment.method === 'cod'}
                      onChange={() => {
                        setErrors({});
                        setPayment({ ...payment, method: 'cod' });
                      }}
                    />
                    Cash on Delivery (COD)
                  </span>
                  <span className="text-xs text-[#876A56]">Pay at door</span>
                </label>
              </fieldset>

              {payment.method === 'card_demo' && (
                <div className="space-y-3.5">
                  <div>
                    <label htmlFor="card-name" className="block text-xs font-medium text-[#3B281E] mb-1">
                      Name on card
                    </label>
                    <input
                      id="card-name"
                      type="text"
                      value={payment.cardName}
                      onChange={(e) => setPayment({ ...payment, cardName: e.target.value })}
                      className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl focus:outline-none ${
                        errors.cardName ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                      }`}
                    />
                    {errors.cardName && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.cardName}</p>}
                  </div>

                  <div>
                    <label htmlFor="card-number" className="block text-xs font-medium text-[#3B281E] mb-1">
                      Card number
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      placeholder="4242 4242 4242 4242"
                      value={payment.cardNumber}
                      onChange={(e) =>
                        setPayment({ ...payment, cardNumber: formatCardNumberDisplay(e.target.value) })
                      }
                      className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl tabular-nums focus:outline-none ${
                        errors.cardNumber ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                      }`}
                    />
                    {errors.cardNumber && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.cardNumber}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="card-expiry" className="block text-xs font-medium text-[#3B281E] mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        placeholder="08/29"
                        maxLength={5}
                        value={payment.cardExpiry}
                        onChange={(e) => setPayment({ ...payment, cardExpiry: e.target.value })}
                        className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl tabular-nums focus:outline-none ${
                          errors.cardExpiry ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                        }`}
                      />
                      {errors.cardExpiry && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.cardExpiry}</p>}
                    </div>
                    <div>
                      <label htmlFor="card-cvv" className="block text-xs font-medium text-[#3B281E] mb-1">
                        Security code
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="123"
                        value={payment.cardCvv}
                        onChange={(e) =>
                          setPayment({ ...payment, cardCvv: e.target.value.replace(/\D/g, '') })
                        }
                        className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl tabular-nums focus:outline-none ${
                          errors.cardCvv ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                        }`}
                      />
                      {errors.cardCvv && <p role="alert" className="mt-1 text-xs text-[#B5564F]">{errors.cardCvv}</p>}
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-[#E8D5C0] p-4 text-xs text-[#6E4F3A] space-y-1">
                <p className="font-medium text-[#3B281E]">Delivering to</p>
                <p>{shipping.customerName} · {shipping.phone}</p>
                <p>{shipping.address}, {shipping.city} {shipping.postalCode}</p>
                {shipping.giftNote && <p className="italic mt-1">Gift note: &ldquo;{shipping.giftNote}&rdquo;</p>}
              </div>

              {submitError && (
                <p role="alert" className="text-xs text-[#B5564F]">
                  {submitError}
                </p>
              )}
            </form>
          )}

          {step === 'confirmed' && confirmedOrder && (
            <div className="py-6 text-center space-y-5 animate-fade">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#E9F0E8] flex items-center justify-center text-[#6E8F6B]">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-medium text-[#3B281E]">
                  Order {confirmedOrder.orderNumber} confirmed
                </h3>
                <p className="mt-1.5 text-sm text-[#6E4F3A]">
                  Thank you, {confirmedOrder.customerName}. Hand-checking yarn lots and preparing your box.
                </p>
              </div>

              <div className="text-left bg-white rounded-2xl border border-[#E8D5C0] p-4 space-y-3 text-xs">
                <div className="flex justify-between text-[#6E4F3A]">
                  <span>Tracking ID</span>
                  <span className="text-[#3B281E] font-medium tabular-nums">{confirmedOrder.trackingNumber}</span>
                </div>
                <div className="flex justify-between text-[#6E4F3A]">
                  <span>Payment</span>
                  <span className="text-[#3B281E] font-medium">
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery'
                      : `Demo Card •••• ${confirmedOrder.cardLast4}`}
                  </span>
                </div>
                <div className="flex justify-between text-[#6E4F3A]">
                  <span>ETA</span>
                  <span className="text-[#3B281E] font-medium">{confirmedOrder.etaLabel}</span>
                </div>
                <div className="border-t border-[#E8D5C0] pt-2.5 space-y-1.5">
                  {confirmedOrder.items.map((item, idx) => (
                    <div key={`${item.name}-${idx}`} className="flex justify-between text-[#6E4F3A]">
                      <span className="truncate pr-2">
                        {item.quantity}× {item.name} ({item.colorName})
                      </span>
                      <span className="tabular-nums font-medium text-[#3B281E] shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#E8D5C0] pt-2.5 flex justify-between text-sm font-semibold text-[#3B281E]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(confirmedOrder.total)}</span>
                </div>
              </div>

              <p className="text-[11px] text-[#876A56]">
                Care tip: Hand-wash cool &amp; dry flat to keep stitches plush for years.
              </p>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenTrackOrder();
                  }}
                  className="w-full py-3 rounded-full bg-[#E89D7A] text-[#3B281E] text-sm font-semibold hover:bg-[#DC8D68] transition-colors cursor-pointer"
                >
                  Track Order
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 rounded-full bg-[#FCECD8] text-[#3B281E] text-sm font-medium hover:bg-[#F5DEC4] transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-6 py-4 bg-white border-t border-[#E8D5C0] space-y-3">
            <div className="space-y-1.5 text-xs text-[#6E4F3A]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#3B281E]">{formatPrice(totals.subtotal)}</span>
              </div>
              {totals.bundleSavings > 0 && (
                <div className="flex justify-between text-[#6E8F6B] font-medium">
                  <span>Bundle savings included</span>
                  <span className="tabular-nums">−{formatPrice(totals.bundleSavings)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{deliverySpeed === 'express_gift' ? 'Express Gift Box' : 'Standard Studio Mail'}</span>
                <span className="tabular-nums text-[#3B281E]">
                  {totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated GST (5%)</span>
                <span className="tabular-nums text-[#3B281E]">{formatPrice(totals.tax)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F4E8DA] text-sm font-semibold text-[#3B281E]">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(totals.total)}</span>
              </div>
            </div>

            {step === 'bag' && (
              <button
                type="button"
                onClick={() => setStep('shipping')}
                className="w-full py-3 rounded-full bg-[#E89D7A] text-[#3B281E] text-sm font-semibold hover:bg-[#DC8D68] transition-colors cursor-pointer min-h-[44px]"
              >
                Proceed to Checkout
              </button>
            )}

            {step === 'shipping' && (
              <button
                type="submit"
                form="shipping-form"
                className="w-full py-3 rounded-full bg-[#3B281E] text-[#FFF9F0] text-sm font-medium hover:bg-[#52392B] transition-colors cursor-pointer min-h-[44px]"
              >
                Continue to Payment
              </button>
            )}

            {step === 'payment' && (
              <button
                type="submit"
                form="payment-form"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#E89D7A] text-[#3B281E] text-sm font-semibold hover:bg-[#DC8D68] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
              >
                {submitting
                  ? 'Confirming order...'
                  : payment.method === 'cod'
                    ? `Place Order (COD) · ${formatPrice(totals.total)}`
                    : `Complete Demo Order · ${formatPrice(totals.total)}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
