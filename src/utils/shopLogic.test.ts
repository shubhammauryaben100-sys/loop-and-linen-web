import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog';
import {
  addItemToCart,
  calculateBundlePricing,
  calculateCartTotals,
  estimateCustomOrderPrice,
  extractCardLast4,
  filterAndSortProducts,
  formatPrice,
  getNextShippingPreviewStatus,
  getShippingStageIndex,
  mergeGuestAndCloudCart,
  updateCartItemQuantity,
  validateCustomOrder,
  validatePaymentForm,
  validateShippingForm,
} from './shopLogic';

test('filterAndSortProducts filters by category, device model query, and sorts by price', () => {
  const hairClips = filterAndSortProducts(PRODUCTS, 'hairclip', '', 'featured');
  assert.ok(hairClips.length >= 2);
  assert.ok(hairClips.every((p) => p.category === 'hairclip'));

  const byDevice = filterAndSortProducts(PRODUCTS, 'all', 'sony wf', 'featured');
  assert.equal(byDevice.length, 1);
  assert.equal(byDevice[0].id, 'petal-earphone-case');

  const ascending = filterAndSortProducts(PRODUCTS, 'all', '', 'price-asc');
  assert.ok(ascending[0].price <= ascending[ascending.length - 1].price);

  const descending = filterAndSortProducts(PRODUCTS, 'all', '', 'price-desc');
  assert.ok(descending[0].price >= descending[descending.length - 1].price);
});

test('calculateBundlePricing applies automatic 15% discount for 3-piece matching set', () => {
  const incomplete = calculateBundlePricing([1899, 699]);
  assert.equal(incomplete.qualifies, false);
  assert.equal(incomplete.discount, 0);

  const full = calculateBundlePricing([1899, 699, 799]);
  assert.equal(full.qualifies, true);
  assert.equal(full.rawSubtotal, 3397);
  assert.equal(full.discount, Math.round(3397 * 0.15));
  assert.equal(full.bundleTotal, 3397 - Math.round(3397 * 0.15));
});

test('cart math merges duplicate variants, handles delivery speed, and preserves INR totals', () => {
  assert.equal(formatPrice(1899), '₹1,899');
  assert.equal(formatPrice(699), '₹699');

  let cart = addItemToCart([], {
    productId: 'petal-earphone-case',
    name: 'Petal Earphone Case Cover',
    categoryLabel: 'Earphone Cases',
    price: 699,
    image: '/img.jpg',
    size: 'AirPods Pro 2',
    colorName: 'Soft Peach',
    colorHex: '#F0B99E',
  });
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);

  cart = addItemToCart(cart, {
    productId: 'petal-earphone-case',
    name: 'Petal Earphone Case Cover',
    categoryLabel: 'Earphone Cases',
    price: 699,
    image: '/img.jpg',
    size: 'AirPods Pro 2',
    colorName: 'Soft Peach',
    colorHex: '#F0B99E',
  });
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);

  const underThreshold = calculateCartTotals(cart, 'standard');
  assert.equal(underThreshold.subtotal, 1398);
  assert.equal(underThreshold.shipping, 99);
  assert.equal(underThreshold.freeShippingRemaining, 101);

  // Express Gift Box adds ₹199 regardless of threshold
  const express = calculateCartTotals(cart, 'express_gift');
  assert.equal(express.shipping, 199);

  // Bump to 3 => ₹2,097 subtotal => free standard shipping unlocked
  cart = updateCartItemQuantity(cart, cart[0].key, 3);
  const freeShip = calculateCartTotals(cart, 'standard');
  assert.equal(freeShip.subtotal, 2097);
  assert.equal(freeShip.shipping, 0);
  assert.equal(freeShip.freeShippingRemaining, 0);
  assert.equal(freeShip.tax, Math.round(2097 * 0.05));
  assert.equal(freeShip.total, 2097 + Math.round(2097 * 0.05));

  // Merge guest & cloud bag combines quantities
  const merged = mergeGuestAndCloudCart(cart, cart);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].quantity, 6);

  cart = updateCartItemQuantity(cart, cart[0].key, 0);
  assert.equal(cart.length, 0);
});

test('validateShippingForm checks address and gift note length', () => {
  const invalidErrors = validateShippingForm({
    customerName: 'A',
    customerEmail: 'bad-email',
    phone: '12',
    address: 'No',
    city: '',
    postalCode: '!',
    giftNote: 'x'.repeat(185),
  });
  assert.ok(invalidErrors.customerName);
  assert.ok(invalidErrors.customerEmail);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.address);
  assert.ok(invalidErrors.city);
  assert.ok(invalidErrors.postalCode);
  assert.ok(invalidErrors.giftNote);

  const validErrors = validateShippingForm({
    customerName: 'Maya Patel',
    customerEmail: 'maya@example.com',
    phone: '+91 98765 43210',
    address: '214 Meadow Lane Apt 3B',
    city: 'Bengaluru',
    postalCode: '560001',
    giftNote: 'Happy Birthday, Anaya!',
  });
  assert.equal(Object.keys(validErrors).length, 0);
});

test('validatePaymentForm, custom order estimator, and shipping stage progression work properly', () => {
  assert.equal(
    Object.keys(
      validatePaymentForm({ method: 'cod', cardName: '', cardNumber: '', cardExpiry: '', cardCvv: '' })
    ).length,
    0
  );
  assert.equal(extractCardLast4('4242 4242 4242 4242'), '4242');

  assert.equal(estimateCustomOrderPrice('Laptop Cover', 'Waffle Knit'), 2399);
  assert.equal(estimateCustomOrderPrice('Earphone Case', 'Scallop Shell'), 799);

  const errors = validateCustomOrder({
    itemType: 'Laptop Cover',
    deviceModel: '',
    primaryColor: 'Soft Peach',
    accentColor: 'Buttercream',
    stitchStyle: 'Waffle Knit',
    notes: 'Short',
    customerName: 'M',
    customerEmail: 'nope',
    targetDate: '',
  });
  assert.ok(errors.deviceModel);
  assert.ok(errors.notes);
  assert.ok(errors.customerName);
  assert.ok(errors.customerEmail);

  assert.equal(getShippingStageIndex('confirmed'), 0);
  assert.equal(getShippingStageIndex('crafting'), 1);
  assert.equal(getShippingStageIndex('wrapped'), 2);
  assert.equal(getShippingStageIndex('shipped'), 3);
  assert.equal(getNextShippingPreviewStatus('confirmed'), 'crafting');
  assert.equal(getNextShippingPreviewStatus('crafting'), 'wrapped');
});
