import type {
  CartItem,
  CartState,
  CategoryId,
  CheckoutFormData,
  FilterState,
  ItemAddon,
  ItemVariant,
  MenuItem,
  OrderRecord,
  PaymentMethod,
  PricingBreakdown,
  Restaurant,
} from '../types/hatly';

export const PROMO_CODES: Record<string, { discountRate: number; maxDiscount: number; label: string }> = {
  HATLY30: {
    discountRate: 0.3,
    maxDiscount: 150,
    label: 'خصم 30% على أول أوردر',
  },
};

export const INITIAL_CART: CartState = {
  restaurantId: null,
  restaurantName: null,
  deliveryFee: 0,
  items: [],
  promoCode: null,
  note: '',
};

export interface AddCartSelectionOptions {
  variant?: ItemVariant;
  addons?: ItemAddon[];
  quantity?: number;
  itemNote?: string;
  forceReplace?: boolean;
}

export function formatEGP(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe} ج.م`;
}

export function getCartLineUnitPrice(entry: CartItem): number {
  if (typeof entry.unitPrice === 'number' && Number.isFinite(entry.unitPrice)) {
    return entry.unitPrice;
  }
  return entry.item.price;
}

export function computeSelectionUnitPrice(
  item: MenuItem,
  variant?: ItemVariant,
  addons: ItemAddon[] = []
): number {
  const base = variant ? variant.price : item.price;
  const addonsSum = addons.reduce((sum, addon) => sum + addon.price, 0);
  return base + addonsSum;
}

export function buildCartLineId(
  itemId: string,
  variant?: ItemVariant,
  addons: ItemAddon[] = [],
  itemNote?: string
): string {
  const variantKey = variant ? variant.id : 'base';
  const addonKey = addons
    .map((a) => a.id)
    .sort()
    .join(',');
  const noteKey = (itemNote ?? '').trim();
  return `${itemId}__${variantKey}__${addonKey}__${noteKey}`;
}

export function formatCartLineSummary(entry: CartItem): string {
  const parts: string[] = [];
  if (entry.selectedVariant?.label) {
    parts.push(entry.selectedVariant.label);
  }
  if (entry.selectedAddons && entry.selectedAddons.length > 0) {
    parts.push(...entry.selectedAddons.map((a) => a.label));
  }
  return parts.join(' • ');
}

export function normalizePromoCode(code: string): string {
  return code.trim().toUpperCase();
}

export function validatePromoCode(code: string): { valid: boolean; normalized: string; message: string } {
  const normalized = normalizePromoCode(code);
  if (!normalized) {
    return { valid: false, normalized: '', message: 'اكتب كود الخصم أولاً' };
  }
  const entry = PROMO_CODES[normalized];
  if (!entry) {
    return { valid: false, normalized, message: 'كود الخصم غير صحيح، جرّب HATLY30' };
  }
  return { valid: true, normalized, message: `تم تطبيق الكود (${entry.label})` };
}

export function calculateCartPricing(cart: CartState): PricingBreakdown {
  const subtotal = cart.items.reduce(
    (sum, entry) => sum + getCartLineUnitPrice(entry) * entry.quantity,
    0
  );
  const itemCount = cart.items.reduce((sum, entry) => sum + entry.quantity, 0);
  const deliveryFee = itemCount > 0 ? cart.deliveryFee : 0;
  const platformFee = 0; // Guaranteed original menu price - no hidden fees

  let discount = 0;
  if (cart.promoCode && PROMO_CODES[cart.promoCode] && subtotal > 0) {
    const promo = PROMO_CODES[cart.promoCode];
    discount = Math.min(Math.round(subtotal * promo.discountRate), promo.maxDiscount);
  }

  const total = Math.max(0, subtotal - discount + deliveryFee + platformFee);
  return { subtotal, discount, deliveryFee, platformFee, total, itemCount };
}

export function getItemQuantityInCart(cart: CartState, restaurantId: string, itemId: string): number {
  if (cart.restaurantId !== restaurantId) return 0;
  return cart.items
    .filter((entry) => entry.item.id === itemId)
    .reduce((sum, entry) => sum + entry.quantity, 0);
}

export function addItemToCart(
  cart: CartState,
  restaurant: Pick<Restaurant, 'id' | 'name' | 'deliveryFee'>,
  item: MenuItem,
  forceReplaceOrOptions: boolean | AddCartSelectionOptions = false
): { cart: CartState; requiresConfirm: boolean } {
  const options: AddCartSelectionOptions =
    typeof forceReplaceOrOptions === 'boolean'
      ? { forceReplace: forceReplaceOrOptions }
      : forceReplaceOrOptions;

  const forceReplace = Boolean(options.forceReplace);
  const selectedVariant = options.variant;
  const selectedAddons = options.addons ?? [];
  const addQty = Math.max(1, options.quantity ?? 1);
  const itemNote = options.itemNote?.trim() || undefined;
  const unitPrice = computeSelectionUnitPrice(item, selectedVariant, selectedAddons);
  const lineId = buildCartLineId(item.id, selectedVariant, selectedAddons, itemNote);

  if (
    cart.restaurantId &&
    cart.restaurantId !== restaurant.id &&
    cart.items.length > 0 &&
    !forceReplace
  ) {
    return { cart, requiresConfirm: true };
  }

  const newLine: CartItem = {
    lineId,
    item,
    quantity: addQty,
    selectedVariant,
    selectedAddons: selectedAddons.length > 0 ? selectedAddons : undefined,
    unitPrice,
    itemNote,
  };

  if (cart.restaurantId !== restaurant.id || forceReplace) {
    return {
      requiresConfirm: false,
      cart: {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        deliveryFee: restaurant.deliveryFee,
        items: [newLine],
        promoCode: cart.promoCode,
        note: '',
      },
    };
  }

  const existingIndex = cart.items.findIndex(
    (entry) => (entry.lineId || entry.item.id) === lineId
  );
  const nextItems: CartItem[] =
    existingIndex >= 0
      ? cart.items.map((entry, idx) =>
          idx === existingIndex ? { ...entry, quantity: entry.quantity + addQty } : entry
        )
      : [...cart.items, newLine];

  return {
    requiresConfirm: false,
    cart: {
      ...cart,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      deliveryFee: restaurant.deliveryFee,
      items: nextItems,
    },
  };
}

export function decrementItemInCart(cart: CartState, targetId: string): CartState {
  // Match exact lineId first; otherwise decrement the most recently added line for that item.id
  let matchIdx = cart.items.findIndex((entry) => entry.lineId === targetId);
  if (matchIdx === -1) {
    for (let i = cart.items.length - 1; i >= 0; i -= 1) {
      if (cart.items[i].item.id === targetId) {
        matchIdx = i;
        break;
      }
    }
  }
  if (matchIdx === -1) return cart;

  const nextItems = cart.items
    .map((entry, idx) =>
      idx === matchIdx ? { ...entry, quantity: entry.quantity - 1 } : entry
    )
    .filter((entry) => entry.quantity > 0);

  if (nextItems.length === 0) {
    return {
      ...INITIAL_CART,
      promoCode: cart.promoCode,
    };
  }

  return { ...cart, items: nextItems };
}

export function incrementItemInCart(cart: CartState, targetId: string): CartState {
  let matchIdx = cart.items.findIndex((entry) => entry.lineId === targetId);
  if (matchIdx === -1) {
    for (let i = cart.items.length - 1; i >= 0; i -= 1) {
      if (cart.items[i].item.id === targetId) {
        matchIdx = i;
        break;
      }
    }
  }
  if (matchIdx === -1) return cart;

  const nextItems = cart.items.map((entry, idx) =>
    idx === matchIdx ? { ...entry, quantity: entry.quantity + 1 } : entry
  );
  return { ...cart, items: nextItems };
}

export function replaceCartLine(
  cart: CartState,
  oldLineId: string,
  item: MenuItem,
  options: {
    variant?: ItemVariant;
    addons?: ItemAddon[];
    quantity: number;
    itemNote?: string;
  }
): CartState {
  const selectedAddons = options.addons ?? [];
  const itemNote = options.itemNote?.trim() || undefined;
  const qty = Math.max(1, options.quantity);
  const unitPrice = computeSelectionUnitPrice(item, options.variant, selectedAddons);
  const newLineId = buildCartLineId(item.id, options.variant, selectedAddons, itemNote);

  const updatedLine: CartItem = {
    lineId: newLineId,
    item,
    quantity: qty,
    selectedVariant: options.variant,
    selectedAddons: selectedAddons.length > 0 ? selectedAddons : undefined,
    unitPrice,
    itemNote,
  };

  // Merge if newLineId collides with a different existing line
  const filtered: CartItem[] = [];
  let merged = false;
  for (const entry of cart.items) {
    const key = entry.lineId || entry.item.id;
    if (key === oldLineId) {
      if (!merged) {
        filtered.push(updatedLine);
        merged = true;
      }
      continue;
    }
    if (key === newLineId) {
      if (merged) {
        const idx = filtered.findIndex((f) => f.lineId === newLineId);
        if (idx >= 0) {
          filtered[idx] = { ...filtered[idx], quantity: filtered[idx].quantity + entry.quantity };
        }
      } else {
        filtered.push({ ...updatedLine, quantity: updatedLine.quantity + entry.quantity });
        merged = true;
      }
      continue;
    }
    filtered.push(entry);
  }

  return { ...cart, items: filtered };
}

export function filterRestaurants(
  restaurants: Restaurant[],
  category: CategoryId,
  searchQuery: string,
  filters: FilterState
): Restaurant[] {
  const query = searchQuery.trim().toLowerCase();

  const filtered = restaurants.filter((rest) => {
    if (category !== 'all' && rest.category !== category) return false;
    if (filters.originalPriceOnly && !rest.isOriginalPrice) return false;
    if (filters.hasDiscountOnly && !rest.discountBadge) return false;
    if (filters.fastDeliveryOnly && rest.minDeliveryMinutes > 25) return false;

    if (query) {
      const inName = rest.name.toLowerCase().includes(query);
      const inSubtitle = rest.subtitle.toLowerCase().includes(query);
      const inCategory = rest.categoryLabel.toLowerCase().includes(query);
      const inMenu = rest.menu.some(
        (m) => m.name.toLowerCase().includes(query) || m.description.toLowerCase().includes(query)
      );
      if (!inName && !inSubtitle && !inCategory && !inMenu) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (filters.sortBy === 'rating') {
    sorted.sort((a, b) => b.rating - a.rating);
  } else if (filters.sortBy === 'fastest') {
    sorted.sort((a, b) => a.minDeliveryMinutes - b.minDeliveryMinutes);
  } else if (filters.sortBy === 'lowest_fee') {
    sorted.sort((a, b) => a.deliveryFee - b.deliveryFee);
  }

  return sorted;
}

export function generateOrderId(existingOrders: OrderRecord[]): string {
  const baseNumber = 2048;
  const maxExisting = existingOrders.reduce((max, order) => {
    const match = order.id.match(/\d+/);
    const num = match ? parseInt(match[0], 10) : 0;
    return Number.isFinite(num) && num > max ? num : max;
  }, baseNumber - 1);
  return `#HT-${maxExisting + 1}`;
}

export function validateCheckoutForm(
  form: CheckoutFormData
): Partial<Record<keyof CheckoutFormData, string>> {
  const errors: Partial<Record<keyof CheckoutFormData, string>> = {};

  if (!form.recipientName.trim() || form.recipientName.trim().length < 2) {
    errors.recipientName = 'اكتب اسمك الكامل للتواصل عند التوصيل';
  }

  const normalizedPhone = form.phone.replace(/[\s-]/g, '');
  if (!/^01[0125]\d{8}$/.test(normalizedPhone)) {
    errors.phone = 'أدخل رقم موبايل مصري صحيح مكون من 11 رقم (يبدأ بـ 01)';
  }

  if (!form.district.trim()) {
    errors.district = 'اختر المنطقة في أسوان';
  }

  if (!form.addressLine.trim() || form.addressLine.trim().length < 5) {
    errors.addressLine = 'اكتب اسم الشارع ورقم العمارة أو الشقة';
  }

  if (form.paymentMethod === 'vodafone_cash' && form.walletNumber.trim()) {
    const normWallet = form.walletNumber.replace(/[\s-]/g, '');
    if (!/^01[0125]\d{8}$/.test(normWallet)) {
      errors.walletNumber = 'رقم محفظة فودافون كاش غير صحيح';
    }
  }

  return errors;
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'cash':
      return 'كاش عند الاستلام';
    case 'vodafone_cash':
      return 'فودافون كاش';
    case 'instapay':
      return 'إنستاباي (InstaPay)';
    case 'meeza':
      return 'بطاقة ميزة (Meeza)';
  }
}

export function validateOrderRating(
  foodRating: number,
  courierRating: number
): string | null {
  if (foodRating < 1 || foodRating > 5) {
    return 'اختار تقييمك للأكل أولاً';
  }
  if (courierRating < 1 || courierRating > 5) {
    return 'اختار تقييمك لتوصيل الكابتن';
  }
  return null;
}

export const TRACKING_STEPS = [
  {
    step: 0 as const,
    title: 'تم استلام الطلب',
    shortLabel: 'تم الاستلام',
    badgeLabel: 'تم تأكيد طلبك',
    subtitle: 'وصل طلبك للمطعم وتم تأكيده بنجاح',
  },
  {
    step: 1 as const,
    title: 'جاري التحضير في المطعم',
    shortLabel: 'بيتحضر',
    badgeLabel: 'بيتحضر حالياً',
    subtitle: 'الشيف بيجهز طلبك طازة دلوقتي',
  },
  {
    step: 2 as const,
    title: 'المندوب في الطريق إليك',
    shortLabel: 'في الطريق',
    badgeLabel: 'في الطريق إليك',
    subtitle: 'الكابتن استلم الأوردر وفي طريقه لعنوانك في أسوان',
  },
  {
    step: 3 as const,
    title: 'تم التوصيل بنجاح',
    shortLabel: 'وصل',
    badgeLabel: 'تم التوصيل',
    subtitle: 'بالهنا والشفا! شكراً لاستخدامك هاتلي',
  },
];

export function formatShortOrderTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return 'الآن';
  }
}
