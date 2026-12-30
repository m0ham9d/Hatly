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
import {
  isSafeImageUrl,
  sanitizePhoneInput,
  sanitizePromoInput,
  sanitizeSearchQuery,
  sanitizeTextInput,
  validateCustomDistrict,
  validateProfileInput,
} from './validation';
import {
  STORAGE_KEY,
  getDefaultPersistedState,
  loadPersistedState,
  savePersistedState,
} from './storage';
import { RESTAURANTS, SAMPLE_PAST_ORDER } from '../data/aswanData';

const defaultFilters = {
  originalPriceOnly: false,
  hasDiscountOnly: false,
  fastDeliveryOnly: false,
  sortBy: 'recommended' as const,
};

test('calculateCartPricing computes subtotal, HATLY30 discount, and 0 platform fee', () => {
  const rest = RESTAURANTS[0];
  let state = addItemToCart(INITIAL_CART, rest, rest.menu[0]).cart;
  state = incrementItemInCart(state, rest.menu[0].id);
  state = { ...state, promoCode: 'HATLY30' };

  const pricing = calculateCartPricing(state);
  assert.equal(pricing.subtotal, 480);
  assert.equal(pricing.discount, 144);
  assert.equal(pricing.deliveryFee, rest.deliveryFee);
  assert.equal(pricing.platformFee, 0);
  assert.equal(pricing.total, 480 - 144 + 15);
  assert.equal(pricing.itemCount, 2);
});

test('variant and add-on customization updates unit price and combines item badge count', () => {
  const rest = RESTAURANTS[0];
  const kebab = rest.menu[0];
  const quarter = kebab.variants![0];
  const half = kebab.variants![1];
  const tahini = kebab.addons![0];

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

  assert.equal(validatePromoCode('FAKE99').valid, false);
  assert.equal(validatePromoCode('   ').valid, false);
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

test('validateCheckoutForm validates required Arabic address, Egyptian phone, and instapay', () => {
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

  const badInsta = validateCheckoutForm({
    recipientName: 'محمد مجدي',
    phone: '01012345678',
    district: 'أسوان - ميدان الجزيرة',
    addressLine: 'شارع النيل، عمارة 12، شقة 4',
    landmark: '',
    deliveryNote: '',
    paymentMethod: 'instapay',
    walletNumber: '',
    instapayHandle: '<script>alert(1)</script>',
  });
  assert.ok(badInsta.instapayHandle);

  const validErrors = validateCheckoutForm({
    recipientName: 'محمد مجدي',
    phone: '+20 101 234 5678',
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

test('validation helpers sanitize XSS-like strings, URLs, districts, and profiles', () => {
  assert.equal(sanitizeTextInput('كشري <script>alert(1)</script>'), 'كشري scriptalert(1)/script');
  assert.equal(sanitizeSearchQuery('  برجر   <img/>  '), ' برجر img/ ');
  assert.equal(sanitizePhoneInput('010abc1234-5678'), '0101234-5678');
  assert.equal(sanitizePromoInput('hatly-30<script>'), 'HATLY-30SCRIPT');

  assert.equal(isSafeImageUrl('/assets/food/kebab.jpg'), true);
  assert.equal(isSafeImageUrl('https://images.unsplash.com/photo-123'), true);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('//evil.example/x.png'), false);
  assert.equal(isSafeImageUrl('data:text/html,<svg onload=alert(1)>'), false);

  assert.equal(validateCustomDistrict('أ').valid, false);
  assert.equal(validateCustomDistrict('شارع الشواربي').value, 'أسوان - شارع الشواربي');

  assert.ok(validateProfileInput({ name: 'م', phone: '099' }).name);
  assert.ok(validateProfileInput({ name: 'محمد', phone: '099' }).phone);
  assert.equal(Object.keys(validateProfileInput({ name: 'محمد مجدي', phone: '01012345678' })).length, 0);
});

test('storage helpers recover safely from corrupted JSON and persist valid state', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  map.set(STORAGE_KEY, '{corrupted json');
  const recovered = loadPersistedState(mockStorage);
  assert.equal(recovered.orders.length, 1);
  assert.equal(recovered.cart.items.length, 0);

  map.set(
    STORAGE_KEY,
    JSON.stringify({
      hasCompletedIntro: true,
      address: 'أسوان - السد العالي',
      cart: { restaurantId: 'x', items: [{ bad: true }] },
      favorites: ['abusalim-grills', 42],
      orders: [{ broken: true }],
      profile: { name: 'سارة', phone: '01011112222' },
    })
  );
  const sanitized = loadPersistedState(mockStorage);
  assert.equal(sanitized.hasCompletedIntro, true);
  assert.equal(sanitized.cart.items.length, 0);
  assert.deepEqual(sanitized.favorites, ['abusalim-grills']);
  assert.equal(sanitized.orders.length, 1);
  assert.equal(sanitized.profile.name, 'سارة');

  const defaults = getDefaultPersistedState();
  assert.equal(savePersistedState(defaults, mockStorage), true);
  assert.equal(loadPersistedState(mockStorage).address, defaults.address);
});
