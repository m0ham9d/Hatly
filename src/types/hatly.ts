export type ScreenName =
  | 'splash'
  | 'onboarding'
  | 'home'
  | 'menu'
  | 'cart'
  | 'checkout'
  | 'tracking'
  | 'rating';

export type BottomTabName = 'home' | 'favorites' | 'orders' | 'profile';

export type CategoryId =
  | 'all'
  | 'koshary'
  | 'grills'
  | 'burger'
  | 'pizza'
  | 'shawarma'
  | 'desserts';

export type PaymentMethod = 'cash' | 'vodafone_cash' | 'instapay' | 'meeza';

export type OrderStatusStep = 0 | 1 | 2 | 3;

export type SortOption = 'recommended' | 'rating' | 'fastest' | 'lowest_fee';

export interface ItemVariant {
  id: string;
  label: string;
  sublabel?: string;
  price: number;
}

export interface ItemAddon {
  id: string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  sheetTitle?: string;
  description: string;
  price: number;
  originalPrice?: number;
  section: string;
  popular?: boolean;
  iconTheme: 'grill' | 'koshary' | 'burger' | 'pizza' | 'shawarma' | 'dessert' | 'drink' | 'side';
  image: string;
  variantGroupTitle?: string;
  variants?: ItemVariant[];
  addons?: ItemAddon[];
}

export interface Restaurant {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  rating: number;
  reviewsCount: number;
  deliveryTime: string;
  deliveryTimeCompact: string;
  minDeliveryMinutes: number;
  deliveryFee: number;
  minOrder: number;
  discountBadge?: string;
  address: string;
  isOriginalPrice: boolean;
  isOpen: boolean;
  coverImage: string;
  heroImage?: string;
  fallbackGradient: string;
  accentColor: string;
  menu: MenuItem[];
}

export interface CartItem {
  lineId: string;
  item: MenuItem;
  quantity: number;
  selectedVariant?: ItemVariant;
  selectedAddons?: ItemAddon[];
  unitPrice: number;
  itemNote?: string;
}

export interface CartState {
  restaurantId: string | null;
  restaurantName: string | null;
  deliveryFee: number;
  items: CartItem[];
  promoCode: string | null;
  note: string;
}

export interface CheckoutFormData {
  recipientName: string;
  phone: string;
  district: string;
  addressLine: string;
  landmark: string;
  deliveryNote: string;
  paymentMethod: PaymentMethod;
  walletNumber: string;
  instapayHandle: string;
}

export interface OrderRating {
  foodRating: number;
  foodTags: string[];
  courierRating: number;
  courierTags: string[];
  comment: string;
  submittedAt: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  restaurantId: string;
  restaurantName: string;
  deliveryTime: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promoCode: string | null;
  paymentMethod: PaymentMethod;
  district: string;
  addressLine: string;
  landmark: string;
  recipientName: string;
  phone: string;
  note: string;
  statusStep: OrderStatusStep;
  courierName: string;
  courierPhone: string;
  rating?: OrderRating;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  targetOrderId?: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  defaultDistrict: string;
  addressLine?: string;
  landmark?: string;
}

export interface FilterState {
  originalPriceOnly: boolean;
  hasDiscountOnly: boolean;
  fastDeliveryOnly: boolean;
  sortBy: SortOption;
}

export interface PricingBreakdown {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  platformFee: number;
  total: number;
  itemCount: number;
}
