import type {
  CartItem,
  CustomItemType,
  CustomOrderInput,
  DeliverySpeed,
  OrderStatus,
  PaymentFormInput,
  Product,
  ProductCategory,
  ShippingFormInput,
  SortOption,
} from '../types/shop';

export const FREE_SHIPPING_THRESHOLD = 1499;
export const FLAT_SHIPPING_FEE = 99;
export const EXPRESS_GIFT_SHIPPING_FEE = 199;
export const BUNDLE_DISCOUNT_RATE = 0.15;
export const TAX_RATE = 0.05;
export const MAX_CART_ITEMS = 20;
export const MAX_GIFT_NOTE_LENGTH = 180;

// Validation constants synced verbatim with firebase-blueprint.json
export const VALIDATION_LIMITS = {
  customerName: { min: 2, max: 80 },
  customerEmail: { min: 5, max: 120 },
  phone: { min: 7, max: 24, pattern: /^[0-9+\-()\s]{7,24}$/ },
  address: { min: 5, max: 180 },
  city: { min: 2, max: 80 },
  postalCode: { min: 3, max: 20, pattern: /^[A-Za-z0-9\-\s]{3,20}$/ },
  deviceModel: { min: 2, max: 80 },
  notes: { min: 10, max: 600 },
  giftNote: { max: MAX_GIFT_NOTE_LENGTH },
  targetDate: { max: 20, pattern: /^[0-9\-]{0,20}$/ },
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
};

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function roundCurrency(value: number): number {
  return Math.round(value);
}

export function formatPrice(amount: number): string {
  return INR_FORMATTER.format(roundCurrency(amount));
}

export function filterAndSortProducts(
  products: Product[],
  category: ProductCategory,
  searchQuery: string,
  sortBy: SortOption
): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      product.name,
      product.categoryLabel,
      product.tagline,
      product.description,
      ...product.tags,
      ...product.sizes,
      ...product.sizeOptions.map((o) => o.label),
      ...product.swatches.map((s) => s.name),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  if (sortBy === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  }
  return sorted;
}

export function makeCartKey(productId: string, size: string, colorName: string, giftNote = ''): string {
  const noteKey = giftNote.trim().slice(0, 24).replace(/\s+/g, '_');
  return `${productId}__${size}__${colorName}${noteKey ? `__${noteKey}` : ''}`.toLowerCase();
}

export function addItemToCart(
  current: CartItem[],
  incoming: Omit<CartItem, 'key' | 'quantity'>,
  qty = 1
): CartItem[] {
  const safeQty = Math.max(1, Math.min(10, Math.floor(qty)));
  const key = makeCartKey(incoming.productId, incoming.size, incoming.colorName, incoming.giftNote);
  const existingIndex = current.findIndex((item) => item.key === key);

  if (existingIndex >= 0) {
    return current.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: Math.min(10, item.quantity + safeQty) }
        : item
    );
  }

  if (current.length >= MAX_CART_ITEMS) {
    return current;
  }

  return [...current, { ...incoming, key, quantity: safeQty }];
}

export function updateCartItemQuantity(current: CartItem[], key: string, nextQty: number): CartItem[] {
  if (nextQty <= 0) {
    return current.filter((item) => item.key !== key);
  }
  return current.map((item) =>
    item.key === key ? { ...item, quantity: Math.min(10, Math.floor(nextQty)) } : item
  );
}

export function mergeGuestAndCloudCart(guestItems: CartItem[], cloudItems: CartItem[]): CartItem[] {
  let merged = [...cloudItems];
  for (const item of guestItems) {
    const existing = merged.find((c) => c.key === item.key);
    if (!existing) {
      if (merged.length < MAX_CART_ITEMS) {
        merged.push(item);
      }
    } else {
      merged = merged.map((c) =>
        c.key === item.key ? { ...c, quantity: Math.min(10, c.quantity + item.quantity) } : c
      );
    }
  }
  return merged;
}

export function calculateBundlePricing(prices: number[]): {
  rawSubtotal: number;
  discount: number;
  bundleTotal: number;
  qualifies: boolean;
} {
  const rawSubtotal = roundCurrency(prices.reduce((sum, p) => sum + p, 0));
  const qualifies = prices.length === 3 && rawSubtotal > 0;
  const discount = qualifies ? roundCurrency(rawSubtotal * BUNDLE_DISCOUNT_RATE) : 0;
  const bundleTotal = roundCurrency(rawSubtotal - discount);
  return { rawSubtotal, discount, bundleTotal, qualifies };
}

export function calculateCartTotals(
  items: CartItem[],
  deliverySpeed: DeliverySpeed = 'standard'
): {
  itemCount: number;
  subtotal: number;
  bundleSavings: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
} {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundCurrency(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const bundleSavings = roundCurrency(
    items.reduce((sum, item) => sum + (item.bundleDiscount || 0) * item.quantity, 0)
  );
  const shipping =
    subtotal === 0
      ? 0
      : deliverySpeed === 'express_gift'
        ? EXPRESS_GIFT_SHIPPING_FEE
        : subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : FLAT_SHIPPING_FEE;
  const tax = roundCurrency(subtotal * TAX_RATE);
  const total = roundCurrency(subtotal + shipping + tax);
  const freeShippingRemaining = roundCurrency(Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal));

  return { itemCount, subtotal, bundleSavings, shipping, tax, total, freeShippingRemaining };
}

export function validateShippingForm(input: ShippingFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.customerName.trim();
  const email = input.customerEmail.trim();
  const phone = input.phone.trim();
  const address = input.address.trim();
  const city = input.city.trim();
  const postalCode = input.postalCode.trim();

  if (name.length < VALIDATION_LIMITS.customerName.min || name.length > VALIDATION_LIMITS.customerName.max) {
    errors.customerName = 'Please enter your full name (2–80 characters).';
  }
  if (
    email.length < VALIDATION_LIMITS.customerEmail.min ||
    email.length > VALIDATION_LIMITS.customerEmail.max ||
    !VALIDATION_LIMITS.emailPattern.test(email)
  ) {
    errors.customerEmail = 'Please enter a valid email address for your receipt.';
  }
  if (!VALIDATION_LIMITS.phone.pattern.test(phone)) {
    errors.phone = 'Please enter a valid contact phone number.';
  }
  if (address.length < VALIDATION_LIMITS.address.min || address.length > VALIDATION_LIMITS.address.max) {
    errors.address = 'Please enter your street shipping address.';
  }
  if (city.length < VALIDATION_LIMITS.city.min || city.length > VALIDATION_LIMITS.city.max) {
    errors.city = 'Please enter your city.';
  }
  if (!VALIDATION_LIMITS.postalCode.pattern.test(postalCode)) {
    errors.postalCode = 'Please enter a valid postal or PIN code.';
  }
  if ((input.giftNote || '').length > VALIDATION_LIMITS.giftNote.max) {
    errors.giftNote = `Keep gift notes under ${VALIDATION_LIMITS.giftNote.max} characters.`;
  }

  return errors;
}

export function validatePaymentForm(input: PaymentFormInput): Record<string, string> {
  if (input.method === 'cod') {
    return {};
  }
  const errors: Record<string, string> = {};
  const digits = input.cardNumber.replace(/\D/g, '');
  if (input.cardName.trim().length < 2) {
    errors.cardName = 'Enter the name printed on the card.';
  }
  if (digits.length < 13 || digits.length > 19) {
    errors.cardNumber = 'Enter a valid card number (13–19 digits).';
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(input.cardExpiry.trim())) {
    errors.cardExpiry = 'Use MM/YY format.';
  }
  if (!/^\d{3,4}$/.test(input.cardCvv.trim())) {
    errors.cardCvv = 'Enter 3 or 4 security digits.';
  }
  return errors;
}

export function extractCardLast4(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  return digits.length >= 4 ? digits.slice(-4) : '';
}

export function formatCardNumberDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function estimateCustomOrderPrice(itemType: CustomItemType, stitchStyle: string): number {
  const baseMap: Record<CustomItemType, number> = {
    'Laptop Cover': 2199,
    'Earphone Case': 799,
    'Hair Clip Set': 899,
    'Tablet Sleeve': 1699,
    'Phone Pouch': 1199,
    'Gift Bundle': 2899,
  };
  const stitchAddon = stitchStyle === 'Puffy Daisy' || stitchStyle === 'Waffle Knit' ? 200 : 0;
  return baseMap[itemType] + stitchAddon;
}

export function validateCustomOrder(input: CustomOrderInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.deviceModel.trim().length < VALIDATION_LIMITS.deviceModel.min || input.deviceModel.trim().length > VALIDATION_LIMITS.deviceModel.max) {
    errors.deviceModel = 'Please enter your device model or preferred size.';
  }
  if (input.notes.trim().length < VALIDATION_LIMITS.notes.min || input.notes.trim().length > VALIDATION_LIMITS.notes.max) {
    errors.notes = 'Please share a short description (10–600 characters).';
  }
  if (
    input.customerName.trim().length < VALIDATION_LIMITS.customerName.min ||
    input.customerName.trim().length > VALIDATION_LIMITS.customerName.max
  ) {
    errors.customerName = 'Please enter your full name.';
  }
  if (
    input.customerEmail.trim().length < VALIDATION_LIMITS.customerEmail.min ||
    input.customerEmail.trim().length > VALIDATION_LIMITS.customerEmail.max ||
    !VALIDATION_LIMITS.emailPattern.test(input.customerEmail.trim())
  ) {
    errors.customerEmail = 'Please enter a valid email address.';
  }
  if (input.targetDate && !VALIDATION_LIMITS.targetDate.pattern.test(input.targetDate)) {
    errors.targetDate = 'Please select a valid target date.';
  }
  return errors;
}

export const SHIPPING_STAGES: { id: OrderStatus; label: string; detail: string }[] = [
  { id: 'confirmed', label: 'Order Placed', detail: 'Received by our studio' },
  { id: 'crafting', label: 'Hand-Crocheting', detail: 'Stitched in combed cotton' },
  { id: 'wrapped', label: 'Wrapped & Checked', detail: 'Steam-blocked & boxed' },
  { id: 'shipped', label: 'Shipped / Delivered', detail: 'On the way to your door' },
];

export function getShippingStageIndex(status: OrderStatus): number {
  if (status === 'cancelled') return -1;
  if (status === 'delivered' || status === 'shipped') return 3;
  if (status === 'wrapped') return 2;
  if (status === 'crafting') return 1;
  return 0;
}

export function getNextShippingPreviewStatus(status: OrderStatus): OrderStatus {
  if (status === 'confirmed') return 'crafting';
  if (status === 'crafting') return 'wrapped';
  if (status === 'wrapped') return 'shipped';
  if (status === 'shipped') return 'delivered';
  return 'confirmed';
}

export function generateReferenceCode(prefix: 'LL' | 'PC' | 'CR'): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * alphabet.length);
    suffix += alphabet[idx];
  }
  return `${prefix}-${suffix}`;
}
