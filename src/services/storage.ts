import {
  ASWAN_DISTRICTS,
  INITIAL_NOTIFICATIONS,
  SAMPLE_PAST_ORDER,
} from '../data/aswanData';
import type {
  AppNotification,
  CartItem,
  CartState,
  OrderRecord,
  OrderStatusStep,
  PaymentMethod,
  UserProfile,
} from '../types/hatly';
import { INITIAL_CART } from './hatlyLogic';
import { sanitizeTextInput } from './validation';

export const STORAGE_KEY = 'hatly_aswan_mvp_v1';

export interface PersistedState {
  hasCompletedIntro: boolean;
  address: string;
  cart: CartState;
  favorites: string[];
  orders: OrderRecord[];
  profile: UserProfile;
  notifications: AppNotification[];
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'محمد مجدي',
  phone: '01012345678',
  defaultDistrict: ASWAN_DISTRICTS[0],
  addressLine: 'شارع كورنيش النيل، عمارة 14، الدور الثالث',
  landmark: 'بجوار صيدلية الجزيرة',
};

const VALID_PAYMENT_METHODS: ReadonlySet<string> = new Set<PaymentMethod>([
  'cash',
  'vodafone_cash',
  'instapay',
  'meeza',
]);

export function getDefaultPersistedState(): PersistedState {
  return {
    hasCompletedIntro: false,
    address: ASWAN_DISTRICTS[0],
    cart: { ...INITIAL_CART, items: [] },
    favorites: ['abusalim-grills'],
    orders: [SAMPLE_PAST_ORDER],
    profile: { ...DEFAULT_PROFILE },
    notifications: [...INITIAL_NOTIFICATIONS],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;
  const item = value.item;
  if (!isRecord(item)) return false;
  return (
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    value.quantity > 0 &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price)
  );
}

function sanitizeCart(value: unknown, fallback: CartState): CartState {
  if (!isRecord(value) || !Array.isArray(value.items)) return fallback;
  const validItems = value.items.filter(isValidCartItem);
  if (validItems.length === 0) {
    return {
      ...INITIAL_CART,
      promoCode: typeof value.promoCode === 'string' ? value.promoCode : null,
      note: typeof value.note === 'string' ? sanitizeTextInput(value.note, 200) : '',
    };
  }
  return {
    restaurantId: typeof value.restaurantId === 'string' ? value.restaurantId : null,
    restaurantName: typeof value.restaurantName === 'string' ? value.restaurantName : null,
    deliveryFee:
      typeof value.deliveryFee === 'number' && Number.isFinite(value.deliveryFee) && value.deliveryFee >= 0
        ? value.deliveryFee
        : 0,
    items: validItems,
    promoCode: typeof value.promoCode === 'string' ? value.promoCode : null,
    note: typeof value.note === 'string' ? sanitizeTextInput(value.note, 200) : '',
  };
}

function isValidOrder(value: unknown): value is OrderRecord {
  if (!isRecord(value)) return false;
  const step = value.statusStep;
  return (
    typeof value.id === 'string' &&
    typeof value.restaurantId === 'string' &&
    typeof value.restaurantName === 'string' &&
    typeof value.total === 'number' &&
    Number.isFinite(value.total) &&
    Array.isArray(value.items) &&
    typeof value.paymentMethod === 'string' &&
    VALID_PAYMENT_METHODS.has(value.paymentMethod) &&
    (step === 0 || step === 1 || step === 2 || step === 3)
  );
}

function sanitizeOrderStatus(value: OrderRecord): OrderRecord {
  const step: OrderStatusStep =
    value.statusStep === 0 || value.statusStep === 1 || value.statusStep === 2 || value.statusStep === 3
      ? value.statusStep
      : 0;
  return { ...value, statusStep: step };
}

function sanitizeProfile(value: unknown, fallback: UserProfile): UserProfile {
  if (!isRecord(value)) return fallback;
  const name = typeof value.name === 'string' ? sanitizeTextInput(value.name, 60).trim() : '';
  if (!name) return fallback;
  return {
    name,
    phone: typeof value.phone === 'string' ? value.phone.slice(0, 16) : fallback.phone,
    defaultDistrict:
      typeof value.defaultDistrict === 'string' && value.defaultDistrict.trim()
        ? sanitizeTextInput(value.defaultDistrict, 60).trim()
        : fallback.defaultDistrict,
    addressLine:
      typeof value.addressLine === 'string'
        ? sanitizeTextInput(value.addressLine, 160)
        : fallback.addressLine,
    landmark:
      typeof value.landmark === 'string'
        ? sanitizeTextInput(value.landmark, 120)
        : fallback.landmark,
  };
}

function isValidNotification(value: unknown): value is AppNotification {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.message === 'string' &&
    typeof value.timeAgo === 'string' &&
    typeof value.read === 'boolean'
  );
}

/**
 * Safely reads, parses, and validates persisted app state from localStorage.
 * Always falls back cleanly if JSON is corrupted, missing, or fails shape checks.
 */
export function loadPersistedState(
  storage: Pick<Storage, 'getItem'> | null =
    typeof window !== 'undefined' ? window.localStorage : null
): PersistedState {
  const fallback = getDefaultPersistedState();
  if (!storage) return fallback;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return fallback;

    const favorites = Array.isArray(parsed.favorites)
      ? parsed.favorites.filter((id): id is string => typeof id === 'string')
      : fallback.favorites;

    const orders = Array.isArray(parsed.orders)
      ? parsed.orders.filter(isValidOrder).map(sanitizeOrderStatus)
      : fallback.orders;

    const notifications = Array.isArray(parsed.notifications)
      ? parsed.notifications.filter(isValidNotification)
      : fallback.notifications;

    return {
      hasCompletedIntro: Boolean(parsed.hasCompletedIntro),
      address:
        typeof parsed.address === 'string' && parsed.address.trim()
          ? sanitizeTextInput(parsed.address, 60).trim()
          : fallback.address,
      cart: sanitizeCart(parsed.cart, fallback.cart),
      favorites,
      orders: orders.length > 0 ? orders : fallback.orders,
      profile: sanitizeProfile(parsed.profile, fallback.profile),
      notifications: notifications.length > 0 ? notifications : fallback.notifications,
    };
  } catch {
    return fallback;
  }
}

/**
 * Safely serializes and persists app state to localStorage, ignoring quota or privacy-mode errors.
 */
export function savePersistedState(
  payload: PersistedState,
  storage: Pick<Storage, 'setItem'> | null =
    typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState(
  storage: Pick<Storage, 'removeItem'> | null =
    typeof window !== 'undefined' ? window.localStorage : null
): void {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
