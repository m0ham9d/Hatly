import { useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CartFloatingBar } from './components/CartFloatingBar';
import { CartScreen } from './components/CartScreen';
import { CheckoutScreen } from './components/CheckoutScreen';
import { HomeScreen } from './components/HomeScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { RatingScreen } from './components/RatingScreen';
import { RestaurantMenuScreen } from './components/RestaurantMenuScreen';
import { FavoritesTab, OrdersTab, ProfileTab } from './components/SecondaryTabs';
import { SplashScreen } from './components/SplashScreen';
import { TrackingScreen } from './components/TrackingScreen';
import {
  ASWAN_DISTRICTS,
  INITIAL_NOTIFICATIONS,
  RESTAURANTS,
  SAMPLE_PAST_ORDER,
} from './data/aswanData';
import type {
  AppNotification,
  BottomTabName,
  CartState,
  CategoryId,
  CheckoutFormData,
  FilterState,
  ItemAddon,
  ItemVariant,
  MenuItem,
  OrderRating,
  OrderRecord,
  OrderStatusStep,
  Restaurant,
  ScreenName,
  UserProfile,
} from './types/hatly';
import {
  INITIAL_CART,
  addItemToCart,
  calculateCartPricing,
  decrementItemInCart,
  filterRestaurants,
  generateOrderId,
  incrementItemInCart,
  replaceCartLine,
} from './utils/hatlyLogic';

const STORAGE_KEY = 'hatly_aswan_mvp_v1';

interface PersistedState {
  hasCompletedIntro: boolean;
  address: string;
  cart: CartState;
  favorites: string[];
  orders: OrderRecord[];
  profile: UserProfile;
  notifications: AppNotification[];
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'محمد مجدي',
  phone: '01012345678',
  defaultDistrict: ASWAN_DISTRICTS[0],
  addressLine: 'شارع كورنيش النيل، عمارة 14، الدور الثالث',
  landmark: 'بجوار صيدلية الجزيرة',
};

function loadPersistedState(): PersistedState {
  const fallback: PersistedState = {
    hasCompletedIntro: false,
    address: ASWAN_DISTRICTS[0],
    cart: INITIAL_CART,
    favorites: ['abusalim-grills'],
    orders: [SAMPLE_PAST_ORDER],
    profile: DEFAULT_PROFILE,
    notifications: INITIAL_NOTIFICATIONS,
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      hasCompletedIntro: Boolean(parsed.hasCompletedIntro),
      address: typeof parsed.address === 'string' && parsed.address ? parsed.address : fallback.address,
      cart: parsed.cart && Array.isArray(parsed.cart.items) ? parsed.cart : fallback.cart,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : fallback.favorites,
      orders: Array.isArray(parsed.orders) && parsed.orders.length > 0 ? parsed.orders : fallback.orders,
      profile: parsed.profile && parsed.profile.name ? parsed.profile : fallback.profile,
      notifications:
        Array.isArray(parsed.notifications) && parsed.notifications.length > 0
          ? parsed.notifications
          : fallback.notifications,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const initialRef = useRef<PersistedState | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadPersistedState();
  }
  const initial = initialRef.current;

  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [screen, setScreen] = useState<ScreenName>(() => {
    if (isAutostart || initial.hasCompletedIntro) return 'home';
    return 'splash';
  });
  const [hasCompletedIntro, setHasCompletedIntro] = useState(
    initial.hasCompletedIntro || isAutostart
  );
  const [activeTab, setActiveTab] = useState<BottomTabName>('home');
  const [address, setAddress] = useState(initial.address);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    originalPriceOnly: false,
    hasDiscountOnly: false,
    fastDeliveryOnly: false,
    sortBy: 'recommended',
  });
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>(RESTAURANTS[0].id);
  const [cart, setCart] = useState<CartState>(initial.cart);
  const [favorites, setFavorites] = useState<string[]>(initial.favorites);
  const [orders, setOrders] = useState<OrderRecord[]>(initial.orders);
  const [activeOrderId, setActiveOrderId] = useState<string>(initial.orders[0]?.id ?? '');
  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [notifications, setNotifications] = useState<AppNotification[]>(initial.notifications);
  const [replacePrompt, setReplacePrompt] = useState<{
    restaurant: Restaurant;
    item: MenuItem;
    variant?: ItemVariant;
    addons?: ItemAddon[];
    quantity?: number;
    itemNote?: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const phoneScrollRef = useRef<HTMLDivElement | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };

  useEffect(() => {
    try {
      const payload: PersistedState = {
        hasCompletedIntro,
        address,
        cart,
        favorites,
        orders,
        profile,
        notifications,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [hasCompletedIntro, address, cart, favorites, orders, profile, notifications]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (phoneScrollRef.current) {
      phoneScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [screen, activeTab, selectedRestaurantId]);

  useEffect(() => {
    const urls = new Set<string>();
    for (const restaurant of RESTAURANTS) {
      if (restaurant.coverImage) urls.add(restaurant.coverImage);
      if (restaurant.heroImage) urls.add(restaurant.heroImage);
      for (const item of restaurant.menu) {
        if (item.image) urls.add(item.image);
      }
    }
    urls.forEach((url) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    });
  }, []);

  const filteredRestaurants = useMemo(
    () => filterRestaurants(RESTAURANTS, selectedCategory, searchQuery, filters),
    [selectedCategory, searchQuery, filters]
  );

  const selectedRestaurant = useMemo(
    () => RESTAURANTS.find((r) => r.id === selectedRestaurantId) ?? RESTAURANTS[0],
    [selectedRestaurantId]
  );

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === activeOrderId) ?? orders[0] ?? null,
    [orders, activeOrderId]
  );

  const pricing = useMemo(() => calculateCartPricing(cart), [cart]);
  const activeOrdersCount = useMemo(
    () => orders.filter((o) => o.statusStep < 3).length,
    [orders]
  );

  const handleToggleFavorite = (restaurantId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(restaurantId);
      showToast(exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة');
      return exists ? prev.filter((id) => id !== restaurantId) : [...prev, restaurantId];
    });
  };

  const handleOpenRestaurant = (restaurantId: string) => {
    setSelectedRestaurantId(restaurantId);
    setScreen('menu');
  };

  const handleAddItem = (
    restaurant: Restaurant,
    selection: {
      item: MenuItem;
      variant?: ItemVariant;
      addons?: ItemAddon[];
      quantity?: number;
      itemNote?: string;
    },
    forceReplace = false
  ) => {
    const result = addItemToCart(cart, restaurant, selection.item, {
      variant: selection.variant,
      addons: selection.addons,
      quantity: selection.quantity,
      itemNote: selection.itemNote,
      forceReplace,
    });
    if (result.requiresConfirm) {
      setReplacePrompt({
        restaurant,
        item: selection.item,
        variant: selection.variant,
        addons: selection.addons,
        quantity: selection.quantity,
        itemNote: selection.itemNote,
      });
      return;
    }
    setCart(result.cart);
    if (forceReplace) {
      setReplacePrompt(null);
      showToast(`تم بدء طلب جديد من ${restaurant.name}`);
    } else {
      showToast(`تمت إضافة ${selection.item.sheetTitle ?? selection.item.name} للسلة`);
    }
  };

  const handleShareRestaurant = (restaurant: Restaurant) => {
    const text = `${restaurant.name} على تطبيق هاتلي أسوان — بنفس سعر المنيو الحقيقي!`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(`تم نسخ رابط ${restaurant.name}`);
  };

  const handleSubmitOrder = (form: CheckoutFormData) => {
    const rest = RESTAURANTS.find((r) => r.id === cart.restaurantId);
    const newOrderId = generateOrderId(orders);
    const newOrder: OrderRecord = {
      id: newOrderId,
      createdAt: new Date().toISOString(),
      restaurantId: cart.restaurantId ?? RESTAURANTS[0].id,
      restaurantName: cart.restaurantName ?? RESTAURANTS[0].name,
      deliveryTime: rest?.deliveryTime ?? '25-35 دقيقة',
      items: cart.items,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      deliveryFee: pricing.deliveryFee,
      total: pricing.total,
      promoCode: cart.promoCode,
      paymentMethod: form.paymentMethod,
      district: form.district,
      addressLine: form.addressLine,
      landmark: form.landmark,
      recipientName: form.recipientName,
      phone: form.phone,
      note: form.deliveryNote,
      statusStep: 2,
      courierName: 'كابتن محمود',
      courierPhone: '01123456789',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newOrder.id);
    setAddress(form.district);
    setProfile((prev) => ({
      ...prev,
      name: form.recipientName.trim() || prev.name,
      phone: form.phone.trim() || prev.phone,
      defaultDistrict: form.district,
      addressLine: form.addressLine.trim() || prev.addressLine,
      landmark: form.landmark.trim() || prev.landmark,
    }));
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `تم تأكيد طلبك ${newOrder.id}`,
        message: `طلبك من ${newOrder.restaurantName} في طريقه إليك مع كابتن محمود.`,
        timeAgo: 'الآن',
        read: false,
        targetOrderId: newOrder.id,
      },
      ...prev,
    ]);
    setCart(INITIAL_CART);
    setScreen('tracking');
    showToast(`تم تأكيد الطلب \u2066${newOrder.id}\u2069 بنجاح`);
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId || order.statusStep >= 3) return order;
        const nextStep = (order.statusStep + 1) as OrderStatusStep;
        return { ...order, statusStep: nextStep };
      })
    );
  };

  const handleSubmitOrderRating = (orderId: string, rating: OrderRating) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, statusStep: 3, rating } : order
      )
    );
    setActiveTab('orders');
    setScreen('home');
    showToast('شكراً لتقييمك! رأيك بيساعدنا نحسّن هاتلي في أسوان');
  };

  const handleReorder = (order: OrderRecord) => {
    const rest = RESTAURANTS.find((r) => r.id === order.restaurantId);
    setCart({
      restaurantId: order.restaurantId,
      restaurantName: order.restaurantName,
      deliveryFee: rest?.deliveryFee ?? order.deliveryFee,
      items: order.items,
      promoCode: null,
      note: order.note,
    });
    setScreen('cart');
    showToast('تم إضافة الأصناف إلى السلة');
  };

  const handleApplyBannerPromo = () => {
    setCart((prev) => ({ ...prev, promoCode: 'HATLY30' }));
    showToast('تم تفعيل كود HATLY30 (خصم 30%)');
    handleOpenRestaurant('nubian-smash');
  };

  const showBottomNav = screen === 'home';

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full bg-[#FAFAFA] md:bg-gradient-to-br md:from-[#23252C] md:via-[#17181D] md:to-[#111216] flex justify-center md:items-center md:py-8 md:px-6"
    >
      {/* Sleek iPhone 16 Mockup Frame (DESKTOP ONLY: min-width 768px) */}
      <div className="relative w-full md:w-[417px] md:rounded-[56px] md:p-[12px] md:bg-gradient-to-b md:from-[#2A2B30] md:via-[#18191D] md:to-[#222328] md:ring-1 md:ring-white/15 md:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.75),0_14px_34px_-10px_rgba(0,0,0,0.55)]">
        {/* Subtle titanium hardware side buttons (desktop only) */}
        <span
          aria-hidden="true"
          className="hidden md:block absolute -left-[3px] top-[152px] w-[3px] h-[34px] rounded-l-sm bg-[#34363D]"
        />
        <span
          aria-hidden="true"
          className="hidden md:block absolute -left-[3px] top-[204px] w-[3px] h-[56px] rounded-l-sm bg-[#34363D]"
        />
        <span
          aria-hidden="true"
          className="hidden md:block absolute -left-[3px] top-[272px] w-[3px] h-[56px] rounded-l-sm bg-[#34363D]"
        />
        <span
          aria-hidden="true"
          className="hidden md:block absolute -right-[3px] top-[224px] w-[3px] h-[78px] rounded-r-sm bg-[#34363D]"
        />

        {/* Inner viewport: edge-to-edge on mobile, transformed containing block on desktop so fixed bars stay inside iPhone screen */}
        <div className="relative w-full min-h-screen md:min-h-0 md:h-[852px] md:rounded-[44px] md:overflow-hidden bg-[#FAFAFA] md:flex md:flex-col md:[transform:translateZ(0)] md:ring-1 md:ring-black/40">
          {/* Realistic iPhone 16 Status Bar + Dynamic Island (desktop mockup only) */}
          <div
            aria-hidden="true"
            className={`hidden md:flex items-center justify-between px-7 h-[44px] shrink-0 select-none transition-colors duration-200 relative z-[80] ${
              screen === 'splash'
                ? 'bg-[#F77F00] text-white'
                : screen === 'tracking'
                ? 'bg-[#EEF3F6] text-[#1A1A2E]'
                : screen === 'menu'
                ? 'bg-[#1A1A2E] text-white'
                : 'bg-[#FAFAFA] text-[#1A1A2E]'
            }`}
          >
            <span className="text-[13px] font-bold tracking-tight tabular-nums w-12 text-right">
              9:41
            </span>
            <div className="flex items-center justify-end px-2.5 w-[114px] h-[30px] rounded-full bg-[#09090B] ring-1 ring-white/[0.06] shadow-sm">
              <span className="w-[10px] h-[10px] rounded-full bg-[#1C2130] ring-1 ring-white/10" />
            </div>
            <div className="flex items-center gap-1.5 w-12 justify-end" dir="ltr">
              <svg viewBox="0 0 18 12" className="w-[15px] h-[10px] fill-current">
                <rect x="0" y="7" width="3" height="5" rx="0.8" />
                <rect x="4.5" y="5" width="3" height="7" rx="0.8" />
                <rect x="9" y="2.5" width="3" height="9.5" rx="0.8" />
                <rect x="13.5" y="0" width="3" height="12" rx="0.8" />
              </svg>
              <svg viewBox="0 0 24 12" className="w-[20px] h-[10px]">
                <rect x="0.5" y="0.5" width="20" height="11" rx="3" stroke="currentColor" strokeOpacity="0.45" fill="none" />
                <rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="currentColor" />
                <rect x="21.5" y="4" width="2" height="4" rx="1" fill="currentColor" fillOpacity="0.45" />
              </svg>
            </div>
          </div>

          {/* Scrollable app content */}
          <div
            ref={phoneScrollRef}
            className="relative w-full min-h-screen md:min-h-0 md:flex-1 md:overflow-y-auto md:overflow-x-hidden no-scrollbar bg-[#FAFAFA]"
          >
        {screen === 'splash' ? (
          <SplashScreen onStart={() => setScreen('onboarding')} />
        ) : null}

        {screen === 'onboarding' ? (
          <OnboardingScreen
            currentAddress={address}
            onSkip={() => {
              setHasCompletedIntro(true);
              setScreen('home');
              setActiveTab('home');
            }}
            onComplete={(selectedAddress) => {
              setAddress(selectedAddress);
              setProfile((prev) => ({ ...prev, defaultDistrict: selectedAddress }));
              setHasCompletedIntro(true);
              setScreen('home');
              setActiveTab('home');
            }}
          />
        ) : null}

        {screen === 'home' && activeTab === 'home' ? (
          <HomeScreen
            profile={profile}
            address={address}
            onChangeAddress={(next) => {
              setAddress(next);
              showToast(`تم تغيير العنوان إلى ${next}`);
            }}
            restaurants={filteredRestaurants}
            allRestaurantsCount={RESTAURANTS.length}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            filters={filters}
            onChangeFilters={setFilters}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectRestaurant={handleOpenRestaurant}
            onApplyPromoFromBanner={handleApplyBannerPromo}
            notifications={notifications}
            onMarkNotificationsRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onOpenProfile={() => setActiveTab('profile')}
            onOpenOrderFromNotification={(orderId) => {
              setActiveOrderId(orderId);
              setScreen('tracking');
            }}
            hasCartItems={pricing.itemCount > 0}
          />
        ) : null}

        {screen === 'home' && activeTab === 'favorites' ? (
          <FavoritesTab
            restaurants={RESTAURANTS}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectRestaurant={handleOpenRestaurant}
            onBrowseHome={() => setActiveTab('home')}
            hasCartItems={pricing.itemCount > 0}
          />
        ) : null}

        {screen === 'home' && activeTab === 'orders' ? (
          <OrdersTab
            orders={orders}
            onTrackOrder={(orderId) => {
              setActiveOrderId(orderId);
              setScreen('tracking');
            }}
            onRateOrder={(orderId) => {
              setActiveOrderId(orderId);
              setScreen('rating');
            }}
            onReorder={handleReorder}
            onBrowseHome={() => setActiveTab('home')}
            hasCartItems={pricing.itemCount > 0}
          />
        ) : null}

        {screen === 'home' && activeTab === 'profile' ? (
          <ProfileTab
            profile={profile}
            address={address}
            onUpdateProfile={(next) => {
              setProfile(next);
              showToast('تم حفظ بيانات حسابك');
            }}
            onChangeAddress={(next) => {
              setAddress(next);
              showToast(`تم تحديث المنطقة إلى ${next}`);
            }}
            onReplayIntro={() => setScreen('splash')}
            hasCartItems={pricing.itemCount > 0}
          />
        ) : null}

        {screen === 'menu' ? (
          <RestaurantMenuScreen
            restaurant={selectedRestaurant}
            cart={cart}
            isFavorite={favorites.includes(selectedRestaurant.id)}
            onBack={() => setScreen('home')}
            onShare={handleShareRestaurant}
            onToggleFavorite={handleToggleFavorite}
            onAddItemWithSelection={(rest, selection) => handleAddItem(rest, selection)}
            onIncrementItem={(itemId) => setCart((prev) => incrementItemInCart(prev, itemId))}
            onDecrementItem={(itemId) => setCart((prev) => decrementItemInCart(prev, itemId))}
          />
        ) : null}

        {screen === 'cart' ? (
          <CartScreen
            cart={cart}
            address={address}
            deliveryTime={
              RESTAURANTS.find((r) => r.id === cart.restaurantId)?.deliveryTime ??
              '25-35 دقيقة'
            }
            onBack={() => {
              if (cart.restaurantId) {
                setSelectedRestaurantId(cart.restaurantId);
                setScreen('menu');
              } else {
                setScreen('home');
              }
            }}
            onChangeAddress={(next) => {
              setAddress(next);
              showToast(`تم تغيير العنوان إلى ${next}`);
            }}
            onAddMoreItems={() => {
              if (cart.restaurantId) {
                setSelectedRestaurantId(cart.restaurantId);
                setScreen('menu');
              } else {
                setActiveTab('home');
                setScreen('home');
              }
            }}
            onBrowseRestaurants={() => {
              setActiveTab('home');
              setScreen('home');
            }}
            onIncrementItem={(lineId) => setCart((prev) => incrementItemInCart(prev, lineId))}
            onDecrementItem={(lineId) => setCart((prev) => decrementItemInCart(prev, lineId))}
            onUpdateCartLine={(oldLineId, item, selection) => {
              setCart((prev) => replaceCartLine(prev, oldLineId, item, selection));
              showToast('تم حفظ تعديل الصنف');
            }}
            onApplyPromo={(code) => setCart((prev) => ({ ...prev, promoCode: code }))}
            onChangeNote={(note) => setCart((prev) => ({ ...prev, note }))}
            onProceedToCheckout={() => setScreen('checkout')}
          />
        ) : null}

        {screen === 'checkout' ? (
          <CheckoutScreen
            cart={cart}
            profile={profile}
            defaultAddress={address}
            deliveryTime={
              RESTAURANTS.find((r) => r.id === cart.restaurantId)?.deliveryTime.replace('-', ' - ') ??
              '25 - 35 دقيقة'
            }
            onBack={() => setScreen('cart')}
            onSubmitOrder={handleSubmitOrder}
          />
        ) : null}

        {screen === 'tracking' && activeOrder ? (
          <TrackingScreen
            order={activeOrder}
            onAdvanceStatus={handleAdvanceOrderStatus}
            onOpenRating={(orderId) => {
              setActiveOrderId(orderId);
              setScreen('rating');
            }}
            onBackHome={() => {
              setActiveTab('home');
              setScreen('home');
            }}
            onToast={showToast}
          />
        ) : null}

        {screen === 'rating' && activeOrder ? (
          <RatingScreen
            order={activeOrder}
            onClose={() => setScreen('tracking')}
            onSubmitRating={handleSubmitOrderRating}
          />
        ) : null}

        {/* Floating live cart bar on Home tabs & Menu */}
        {(screen === 'home' || screen === 'menu') && pricing.itemCount > 0 ? (
          <CartFloatingBar
            itemCount={pricing.itemCount}
            total={pricing.total}
            restaurantName={cart.restaurantName}
            onOpenCart={() => setScreen('cart')}
            aboveBottomNav={showBottomNav}
          />
        ) : null}

        {/* Bottom navigation bar */}
        {showBottomNav ? (
          <BottomNav
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
            favoritesCount={favorites.length}
            activeOrdersCount={activeOrdersCount}
          />
        ) : null}

        {/* Replace cart confirmation modal when switching restaurants */}
        {replacePrompt ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="بدء سلة جديدة"
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center px-5 animate-hatly-fade-in"
            onClick={() => setReplacePrompt(null)}
          >
            <div
              className="w-full max-w-[340px] bg-white rounded-[24px] p-5 text-center shadow-2xl animate-hatly-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-[17px] font-extrabold text-[#1A1A2E]">
                تغيير المطعم في السلة؟
              </h2>
              <p className="mt-2 text-[13.5px] text-[#6B7280] leading-relaxed">
                سلتك تحتوي على أصناف من{' '}
                <strong className="text-[#1A1A2E]">{cart.restaurantName}</strong>. هل تريد
                إفراغها وبدء طلب جديد من{' '}
                <strong className="text-[#1A1A2E]">
                  {replacePrompt.restaurant.name}
                </strong>
                ؟
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setReplacePrompt(null)}
                  className="flex-1 h-11 rounded-xl border border-gray-200 text-[#1A1A2E] text-[13.5px] font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleAddItem(
                      replacePrompt.restaurant,
                      {
                        item: replacePrompt.item,
                        variant: replacePrompt.variant,
                        addons: replacePrompt.addons,
                        quantity: replacePrompt.quantity,
                        itemNote: replacePrompt.itemNote,
                      },
                      true
                    )
                  }
                  className="flex-1 h-11 rounded-xl bg-[#E63946] text-white text-[13.5px] font-bold cursor-pointer"
                >
                  ابدأ طلب جديد
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Subtle toast feedback */}
        {toast ? (
          <div
            role="status"
            aria-live="polite"
            className={`fixed ${
              screen === 'tracking' ? 'top-[72px]' : 'bottom-[92px]'
            } left-1/2 -translate-x-1/2 z-[60] max-w-[350px] px-4 py-2.5 rounded-2xl bg-[#1A1A2E] text-white text-[13px] font-bold shadow-xl whitespace-nowrap animate-hatly-slide-up pointer-events-none`}
          >
            {toast}
          </div>
        ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
