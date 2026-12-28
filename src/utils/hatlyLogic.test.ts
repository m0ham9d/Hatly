import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_CART,
  addItemToCart,
  calculateCartPricing,
  computeSelectionUnitPrice,
  decrementItemInCart,
  filterRestaurants,
  formatCartLineSummary,
  generateOrderId,
  getItemQuantityInCart,
  getPaymentMethodLabel,
  incrementItemInCart,
  replaceCartLine,
  validateCheckoutForm,
  validateOrderRating,
  validatePromoCode,
} from './hatlyLogic';
import { RESTAURANTS, SAMPLE_PAST_ORDER } from '../data/aswanData';

const defaultFilters = {
  originalPriceOnly: false,
  hasDiscountOnly: false,
  fastDeliveryOnly: false,
  sortBy: 'recommended' as const,
};

test('calculateCartPricing computes subtotal, HATLY30 discount, and 0 platform fee', () => {
  const rest = RESTAURANTS[0]; // Abu Salim: first item 240, delivery 15
  let state = addItemToCart(INITIAL_CART, rest, rest.menu[0]).cart; // 240
  state = incrementItemInCart(state, rest.menu[0].id); // 480
  state = { ...state, promoCode: 'HATLY30' };

  const pricing = calculateCartPricing(state);
  assert.equal(pricing.subtotal, 480);
  assert.equal(pricing.discount, 144); // 30% of 480
  assert.equal(pricing.deliveryFee, rest.deliveryFee); // 15
  assert.equal(pricing.platformFee, 0);
  assert.equal(pricing.total, 480 - 144 + 15);
  assert.equal(pricing.itemCount, 2);
});

test('variant and add-on customization updates unit price and combines item badge count', () => {
  const rest = RESTAURANTS[0];
  const kebab = rest.menu[0];
  const quarter = kebab.variants![0]; // 130
  const half = kebab.variants![1]; // 240
  const tahini = kebab.addons![0]; // 15

  assert.equal(computeSelectionUnitPrice(kebab, half, [tahini]), 255);

  let state = addItemToCart(INITIAL_CART, rest, kebab, {
    variant: quarter,
    addons: [tahini],
    quantity: 1,
  }).cart;
  state = addItemToCart(state, rest, kebab, {
    variant: half,
    quantity: 2,
  }).cart;

  assert.equal(state.items.length, 2);
  assert.equal(getItemQuantityInCart(state, rest.id, kebab.id), 3);
  assert.equal(calculateCartPricing(state).subtotal, 145 + 480);

  // Decrement removes most recent selection unit by unit
  state = decrementItemInCart(state, kebab.id);
  assert.equal(getItemQuantityInCart(state, rest.id, kebab.id), 2);
});

test('addItemToCart requests confirmation when adding from a different restaurant', () => {
  const restA = RESTAURANTS[0];
  const restB = RESTAURANTS[1];

  const first = addItemToCart(INITIAL_CART, restA, restA.menu[0]);
  assert.equal(first.requiresConfirm, false);

  const conflict = addItemToCart(first.cart, restB, restB.menu[0]);
  assert.equal(conflict.requiresConfirm, true);
  assert.equal(conflict.cart.restaurantId, restA.id);

  const forced = addItemToCart(first.cart, restB, restB.menu[0], true);
  assert.equal(forced.requiresConfirm, false);
  assert.equal(forced.cart.restaurantId, restB.id);
  assert.equal(forced.cart.items.length, 1);
});

test('decrementItemInCart removes item and resets restaurant when empty', () => {
  const rest = RESTAURANTS[1];
  const added = addItemToCart(INITIAL_CART, rest, rest.menu[0]).cart;
  const emptied = decrementItemInCart(added, rest.menu[0].id);

  assert.equal(emptied.items.length, 0);
  assert.equal(emptied.restaurantId, null);
  assert.equal(calculateCartPricing(emptied).total, 0);
});

test('validatePromoCode normalizes lowercase and rejects invalid codes', () => {
  const ok = validatePromoCode('  hatly30 ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'HATLY30');

  const bad = validatePromoCode('FAKE99');
  assert.equal(bad.valid, false);

  const empty = validatePromoCode('   ');
  assert.equal(empty.valid, false);
});

test('filterRestaurants filters by category, Arabic search query, and fast delivery', () => {
  const kosharyOnly = filterRestaurants(RESTAURANTS, 'koshary', '', defaultFilters);
  assert.equal(kosharyOnly.length, 1);
  assert.equal(kosharyOnly[0].id, 'koshary-elzaeem');

  const searchMenu = filterRestaurants(RESTAURANTS, 'all', 'بيبروني', defaultFilters);
  assert.equal(searchMenu.length, 1);
  assert.equal(searchMenu[0].id, 'nile-oven-pizza');

  const fastOnly = filterRestaurants(RESTAURANTS, 'all', '', {
    ...defaultFilters,
    fastDeliveryOnly: true,
    sortBy: 'fastest',
  });
  assert.ok(fastOnly.every((r) => r.minDeliveryMinutes <= 25));
  assert.equal(fastOnly[0].id, 'koshary-elzaeem');
});

test('generateOrderId increments cleanly above base #HT-2048', () => {
  assert.equal(generateOrderId([]), '#HT-2048');
  assert.equal(generateOrderId([SAMPLE_PAST_ORDER]), '#HT-2048');
  assert.equal(
    generateOrderId([
      { ...SAMPLE_PAST_ORDER, id: '#HT-2048' },
      { ...SAMPLE_PAST_ORDER, id: '#HT-2052' },
    ]),
    '#HT-2053'
  );
});

test('validateCheckoutForm validates required Arabic address and Egyptian phone', () => {
  const invalidErrors = validateCheckoutForm({
    recipientName: '',
    phone: '12345',
    district: '',
    addressLine: 'أ',
    landmark: '',
    deliveryNote: '',
    paymentMethod: 'vodafone_cash',
    walletNumber: '0999',
    instapayHandle: '',
  });

  assert.ok(invalidErrors.recipientName);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.district);
  assert.ok(invalidErrors.addressLine);
  assert.ok(invalidErrors.walletNumber);

  const validErrors = validateCheckoutForm({
    recipientName: 'محمد مجدي',
    phone: '01012345678',
    district: 'أسوان - ميدان الجزيرة',
    addressLine: 'شارع النيل، عمارة 12، شقة 4',
    landmark: 'بجوار صيدلية الجزيرة',
    deliveryNote: '',
    paymentMethod: 'instapay',
    walletNumber: '',
    instapayHandle: 'mohamed@instapay',
  });
  assert.equal(Object.keys(validErrors).length, 0);
});

test('replaceCartLine updates customization and formats summary cleanly', () => {
  const rest = RESTAURANTS[0];
  const kebab = rest.menu[0];
  const quarter = kebab.variants![0];
  const half = kebab.variants![1];
  const tahini = kebab.addons![0];

  const added = addItemToCart(INITIAL_CART, rest, kebab, {
    variant: quarter,
    quantity: 1,
  }).cart;
  const oldLineId = added.items[0].lineId;

  const updated = replaceCartLine(added, oldLineId, kebab, {
    variant: half,
    addons: [tahini],
    quantity: 2,
    itemNote: 'بدون بصل',
  });

  assert.equal(updated.items.length, 1);
  assert.equal(updated.items[0].quantity, 2);
  assert.equal(updated.items[0].unitPrice, 255);
  assert.equal(formatCartLineSummary(updated.items[0]), 'نص كيلو • سلطة طحينة زيادة');
  assert.equal(calculateCartPricing(updated).subtotal, 510);
});

test('getPaymentMethodLabel supports meeza and validateOrderRating enforces 1..5 stars', () => {
  assert.equal(getPaymentMethodLabel('meeza'), 'بطاقة ميزة (Meeza)');
  assert.equal(getPaymentMethodLabel('instapay'), 'إنستاباي (InstaPay)');
  assert.ok(validateOrderRating(0, 5));
  assert.ok(validateOrderRating(4, 0));
  assert.equal(validateOrderRating(4, 5), null);
});
