import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CartFloatingBar } from './components/CartFloatingBar';
import { PhoneFrame } from './components/PhoneFrame';
import { ReplaceCartModal } from './components/ReplaceCartModal';
import { RESTAURANTS } from './data/aswanData';
import {
  INITIAL_CART,
  addItemToCart,
  calculateCartPricing,
  decrementItemInCart,
  filterRestaurants,
  generateOrderId,
  incrementItemInCart,
  replaceCartLine,
} from './services/hatlyLogic';
import {
  loadPersistedState,
  savePersistedState,
  type PersistedState,
} from './services/storage';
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
import { CartView } from './views/CartView';
import { CheckoutView } from './views/CheckoutView';
import { FavoritesView } from './views/FavoritesView';
import { HomeView } from './views/HomeView';
import { OnboardingView } from './views/OnboardingView';
import { OrdersView } from './views/OrdersView';
import { ProfileView } from './views/ProfileView';
import { RatingView } from './views/RatingView';
import { RestaurantMenuView } from './views/RestaurantMenuView';
import { SplashView } from './views/SplashView';
import { TrackingView } from './views/TrackingView';

interface ReplacePromptState {
  restaurant: Restaurant;
  item: MenuItem;
  variant?: ItemVariant;
  addons?: ItemAddon[];
  quantity?: number;
  itemNote?: string;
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

  const [screen, setScreen] = useState<ScreenName>(() =>
    isAutostart || initial.hasCompletedIntro ? 'home' : 'splash'
  );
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
  const [replacePrompt, setReplacePrompt] = useState<ReplacePromptState | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const phoneScrollRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    savePersistedState({
      hasCompletedIntro,
      address,
      cart,
      favorites,
      orders,
      profile,
      notifications,
    });
  }, [hasCompletedIntro, address, cart, favorites, orders, profile, notifications]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    phoneScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [screen, activeTab, selectedRestaurantId]);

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

  const cartRestaurantDeliveryTime = useMemo(
    () => RESTAURANTS.find((r) => r.id === cart.restaurantId)?.deliveryTime ?? '25-35 دقيقة',
    [cart.restaurantId]
  );

  const handleToggleFavorite = useCallback(
    (restaurantId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(restaurantId);
        showToast(exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة');
        return exists ? prev.filter((id) => id !== restaurantId) : [...prev, restaurantId];
      });
    },
    [showToast]
  );

  const handleOpenRestaurant = useCallback((restaurantId: string) => {
    setSelectedRestaurantId(restaurantId);
    setScreen('menu');
  }, []);

  const handleAddItem = useCallback(
    (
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
      setCart((prevCart) => {
        const result = addItemToCart(prevCart, restaurant, selection.item, {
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
          return prevCart;
        }
        if (forceReplace) {
          setReplacePrompt(null);
          showToast(`تم بدء طلب جديد من ${restaurant.name}`);
        } else {
          showToast(`تمت إضافة ${selection.item.sheetTitle ?? selection.item.name} للسلة`);
        }
        return result.cart;
      });
    },
    [showToast]
  );

  const handleShareRestaurant = useCallback(
    (restaurant: Restaurant) => {
      const text = `${restaurant.name} على تطبيق هاتلي أسوان — بنفس سعر المنيو الحقيقي!`;
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast(`تم نسخ رابط ${restaurant.name}`);
    },
    [showToast]
  );

  const handleSubmitOrder = useCallback(
    (form: CheckoutFormData) => {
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
    },
    [cart, orders, pricing, showToast]
  );

  const handleAdvanceOrderStatus = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId || order.statusStep >= 3) return order;
        return { ...order, statusStep: (order.statusStep + 1) as OrderStatusStep };
      })
    );
  }, []);

  const handleSubmitOrderRating = useCallback(
    (orderId: string, rating: OrderRating) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, statusStep: 3, rating } : order
        )
      );
      setActiveTab('orders');
      setScreen('home');
      showToast('شكراً لتقييمك! رأيك بيساعدنا نحسّن هاتلي في أسوان');
    },
    [showToast]
  );

  const handleReorder = useCallback(
    (order: OrderRecord) => {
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
    },
    [showToast]
  );

  const handleApplyBannerPromo = useCallback(() => {
    setCart((prev) => ({ ...prev, promoCode: 'HATLY30' }));
    showToast('تم تفعيل كود HATLY30 (خصم 30%)');
    handleOpenRestaurant('nubian-smash');
  }, [handleOpenRestaurant, showToast]);

  const handleChangeAddress = useCallback(
    (next: string) => {
      setAddress(next);
      showToast(`تم تغيير العنوان إلى ${next}`);
    },
    [showToast]
  );

  const handleMarkNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const handleOpenOrder = useCallback((orderId: string) => {
    setActiveOrderId(orderId);
    setScreen('tracking');
  }, []);

  const handleIncrementItem = useCallback(
    (targetId: string) => setCart((prev) => incrementItemInCart(prev, targetId)),
    []
  );
  const handleDecrementItem = useCallback(
    (targetId: string) => setCart((prev) => decrementItemInCart(prev, targetId)),
    []
  );

  const showBottomNav = screen === 'home';

  return (
    <PhoneFrame screen={screen} scrollRef={phoneScrollRef}>
      {screen === 'splash' ? <SplashView onStart={() => setScreen('onboarding')} /> : null}

      {screen === 'onboarding' ? (
        <OnboardingView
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
        <HomeView
          profile={profile}
          address={address}
          onChangeAddress={handleChangeAddress}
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
          onMarkNotificationsRead={handleMarkNotificationsRead}
          onOpenProfile={() => setActiveTab('profile')}
          onOpenOrderFromNotification={handleOpenOrder}
          hasCartItems={pricing.itemCount > 0}
        />
      ) : null}

      {screen === 'home' && activeTab === 'favorites' ? (
        <FavoritesView
          restaurants={RESTAURANTS}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSelectRestaurant={handleOpenRestaurant}
          onBrowseHome={() => setActiveTab('home')}
          hasCartItems={pricing.itemCount > 0}
        />
      ) : null}

      {screen === 'home' && activeTab === 'orders' ? (
        <OrdersView
          orders={orders}
          onTrackOrder={handleOpenOrder}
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
        <ProfileView
          profile={profile}
          address={address}
          onUpdateProfile={(next) => {
            setProfile(next);
            showToast('تم حفظ بيانات حسابك');
          }}
          onChangeAddress={handleChangeAddress}
          onReplayIntro={() => setScreen('splash')}
          hasCartItems={pricing.itemCount > 0}
        />
      ) : null}

      {screen === 'menu' ? (
        <RestaurantMenuView
          restaurant={selectedRestaurant}
          cart={cart}
          isFavorite={favorites.includes(selectedRestaurant.id)}
          onBack={() => setScreen('home')}
          onShare={handleShareRestaurant}
          onToggleFavorite={handleToggleFavorite}
          onAddItemWithSelection={(rest, selection) => handleAddItem(rest, selection)}
          onIncrementItem={handleIncrementItem}
          onDecrementItem={handleDecrementItem}
        />
      ) : null}

      {screen === 'cart' ? (
        <CartView
          cart={cart}
          address={address}
          deliveryTime={cartRestaurantDeliveryTime}
          onBack={() => {
            if (cart.restaurantId) {
              setSelectedRestaurantId(cart.restaurantId);
              setScreen('menu');
            } else {
              setScreen('home');
            }
          }}
          onChangeAddress={handleChangeAddress}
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
          onIncrementItem={handleIncrementItem}
          onDecrementItem={handleDecrementItem}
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
        <CheckoutView
          cart={cart}
          profile={profile}
          defaultAddress={address}
          deliveryTime={cartRestaurantDeliveryTime.replace('-', ' - ')}
          onBack={() => setScreen('cart')}
          onSubmitOrder={handleSubmitOrder}
        />
      ) : null}

      {screen === 'tracking' && activeOrder ? (
        <TrackingView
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
        <RatingView
          order={activeOrder}
          onClose={() => setScreen('tracking')}
          onSubmitRating={handleSubmitOrderRating}
        />
      ) : null}

      {(screen === 'home' || screen === 'menu') && pricing.itemCount > 0 ? (
        <CartFloatingBar
          itemCount={pricing.itemCount}
          total={pricing.total}
          restaurantName={cart.restaurantName}
          onOpenCart={() => setScreen('cart')}
          aboveBottomNav={showBottomNav}
        />
      ) : null}

      {showBottomNav ? (
        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          favoritesCount={favorites.length}
          activeOrdersCount={activeOrdersCount}
        />
      ) : null}

      {replacePrompt ? (
        <ReplaceCartModal
          currentRestaurantName={cart.restaurantName}
          nextRestaurantName={replacePrompt.restaurant.name}
          onCancel={() => setReplacePrompt(null)}
          onConfirm={() =>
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
        />
      ) : null}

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
    </PhoneFrame>
  );
}
