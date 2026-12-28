import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ASWAN_DISTRICTS, FOOD_CATEGORIES, HERO_BURGER_IMAGE } from '../data/aswanData';
import type {
  AppNotification,
  CategoryId,
  FilterState,
  Restaurant,
  SortOption,
  UserProfile,
} from '../types/hatly';
import { BottomSheet } from './BottomSheet';
import { RestaurantCard } from './RestaurantCard';

interface HomeScreenProps {
  profile: UserProfile;
  address: string;
  onChangeAddress: (address: string) => void;
  restaurants: Restaurant[];
  allRestaurantsCount: number;
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  searchQuery: string;
  onChangeSearch: (query: string) => void;
  filters: FilterState;
  onChangeFilters: (filters: FilterState) => void;
  favorites: string[];
  onToggleFavorite: (restaurantId: string) => void;
  onSelectRestaurant: (restaurantId: string) => void;
  onApplyPromoFromBanner: () => void;
  notifications: AppNotification[];
  onMarkNotificationsRead: () => void;
  onOpenProfile: () => void;
  onOpenOrderFromNotification: (orderId: string) => void;
  hasCartItems: boolean;
}

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: 'recommended', label: 'الأقرب والأكثر طلباً' },
  { id: 'rating', label: 'الأعلى تقييماً' },
  { id: 'fastest', label: 'الأسرع توصيلاً' },
  { id: 'lowest_fee', label: 'الأقل رسوم توصيل' },
];

export function HomeScreen({
  profile,
  address,
  onChangeAddress,
  restaurants,
  allRestaurantsCount,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onChangeSearch,
  filters,
  onChangeFilters,
  favorites,
  onToggleFavorite,
  onSelectRestaurant,
  onApplyPromoFromBanner,
  notifications,
  onMarkNotificationsRead,
  onOpenProfile,
  onOpenOrderFromNotification,
  hasCartItems,
}: HomeScreenProps) {
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [notifSheetOpen, setNotifSheetOpen] = useState(false);
  const [customDistrict, setCustomDistrict] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeFilterCount =
    (filters.originalPriceOnly ? 1 : 0) +
    (filters.hasDiscountOnly ? 1 : 0) +
    (filters.fastDeliveryOnly ? 1 : 0) +
    (filters.sortBy !== 'recommended' ? 1 : 0);

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('');

  const openNotifications = () => {
    setNotifSheetOpen(true);
    if (unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden bg-[#FAFAFA] px-4 pt-5 ${
        hasCartItems ? 'pb-[160px]' : 'pb-[96px]'
      }`}
    >
      {/* Top Header matching Home screenshot */}
      <header className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="الملف الشخصي"
          className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1A1A2E] to-[#323254] text-white font-bold text-[14px] flex items-center justify-center shrink-0 ring-2 ring-white shadow-sm cursor-pointer active:scale-95 transition-transform"
        >
          {initials || 'هـ'}
        </button>

        <button
          type="button"
          onClick={() => setLocationSheetOpen(true)}
          className="flex flex-col items-center justify-center min-w-0 px-2 py-1 rounded-xl hover:bg-black/5 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#6B7280]">
            <span>التوصيل إلى</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </span>
          <span className="text-[13.5px] font-bold text-[#1A1A2E] truncate max-w-[205px]">
            {address}
          </span>
        </button>

        <button
          type="button"
          onClick={openNotifications}
          aria-label="الإشعارات"
          className="relative w-11 h-11 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-[#F77F00] shrink-0 cursor-pointer hover:bg-orange-50/60 transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 ? (
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#E63946] ring-2 ring-white" />
          ) : null}
        </button>
      </header>

      {/* Greeting headline */}
      <h1 className="mt-4 text-[22px] font-extrabold text-[#1A1A2E] tracking-tight">
        عايز تطلب ايه النهارده؟
      </h1>

      {/* Search + Filter row */}
      <div className="mt-3 flex items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="home-search" className="sr-only">
            ابحث عن أكلة أو مطعم
          </label>
          <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#F77F00]" />
          <input
            id="home-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="ابحث عن أكلة أو مطعم.."
            className="w-full h-[50px] rounded-2xl border border-gray-200/90 bg-white pr-10 pl-9 text-[13.5px] font-medium text-[#1A1A2E] placeholder:text-[#6B7280]/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] focus:outline-none focus:border-[#F77F00] focus:ring-2 focus:ring-[#F77F00]/15 transition-all"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              aria-label="مسح البحث"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setFilterSheetOpen(true)}
          aria-label="تصفية وترتيب المطاعم"
          className="relative w-[50px] h-[50px] rounded-2xl border border-gray-200/90 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] text-[#F77F00] flex items-center justify-center shrink-0 hover:border-[#F77F00]/50 transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-5 h-5" />
          {activeFilterCount > 0 ? (
            <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E63946] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {activeFilterCount}
            </span>
          ) : null}
        </button>
      </div>

      {/* Promo Hero Banner */}
      <section
        aria-label="عرض أول أوردر"
        className="mt-8 w-full overflow-hidden rounded-[16px] bg-gradient-to-l from-[#101836] to-[#0B1026]"
      >
        <div className="flex min-h-35 items-center justify-between gap-3 p-4 sm:gap-4">
          {/* RTL text & CTA column (right side) */}
          <div className="flex min-w-0 flex-1 flex-col items-start text-right">
            <span className="mb-0.5 text-[12px] font-normal text-white/90">
              عرض أول أوردر
            </span>
            <h2 className="mb-1 text-balance text-base font-bold leading-snug text-white sm:text-[18px]">
              خصم 30% على طلبك الأول
            </h2>
            <span className="mb-2.5 text-[11px] font-medium text-[#F77F00]" dir="rtl">
              استخدم كود: <span dir="ltr">HATLY30</span>
            </span>
            <button
              type="button"
              onClick={onApplyPromoFromBanner}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E63946] px-4 py-1.5 text-[13px] font-semibold text-white transition hover:bg-[#d62f3c] active:scale-95 cursor-pointer"
            >
              <span>اطلب دلوقتي</span>
              <span aria-hidden="true">←</span>
            </button>
          </div>

          {/* Burger image (left side) */}
          <div className="relative aspect-3/2 w-28 shrink-0">
            <img
              src={HERO_BURGER_IMAGE}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Food Categories horizontal strip */}
      <section aria-label="أقسام الأكل" className="mt-4">
        <h2 className="text-[16.5px] font-extrabold text-[#1A1A2E] mb-2.5">أقسام الأكل</h2>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
          {FOOD_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#F77F00] text-white shadow-sm shadow-[#F77F00]/30'
                    : 'bg-white text-[#1A1A2E] border border-gray-200/90 hover:border-[#F77F00]/50'
                }`}
              >
                {cat.emoji ? <span aria-hidden="true">{cat.emoji}</span> : null}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Nearby Restaurants List */}
      <section aria-label="المطاعم القريبة" className="mt-4">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[17px] font-extrabold text-[#1A1A2E]">
            المطاعم القريبة
            {restaurants.length !== allRestaurantsCount ? (
              <span className="mr-1.5 text-[12px] font-semibold text-[#6B7280] tabular-nums">
                ({restaurants.length})
              </span>
            ) : null}
          </h2>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all');
              onChangeSearch('');
              onChangeFilters({
                originalPriceOnly: false,
                hasDiscountOnly: false,
                fastDeliveryOnly: false,
                sortBy: 'recommended',
              });
            }}
            className="inline-flex items-center gap-1 text-[13px] font-bold text-[#F77F00] hover:text-[#E63946] transition-colors cursor-pointer"
          >
            <span>مشاهدة الكل</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        {restaurants.length === 0 ? (
          <div className="bg-white rounded-[24px] p-8 text-center border border-gray-100">
            <p className="text-[15px] font-bold text-[#1A1A2E]">مفيش مطاعم مطابقة للبحث</p>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              جرّب البحث باسم أكلة تانية أو اضغط لمسح الفلاتر
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onChangeSearch('');
                onChangeFilters({
                  originalPriceOnly: false,
                  hasDiscountOnly: false,
                  fastDeliveryOnly: false,
                  sortBy: 'recommended',
                });
              }}
              className="mt-4 h-10 px-5 rounded-xl bg-[#F77F00] text-white text-[13px] font-bold cursor-pointer"
            >
              إظهار كل المطاعم
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {restaurants.map((rest) => (
              <RestaurantCard
                key={rest.id}
                restaurant={rest}
                isFavorite={favorites.includes(rest.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectRestaurant}
              />
            ))}
          </div>
        )}
      </section>

      {/* Location Selector Sheet */}
      <BottomSheet
        open={locationSheetOpen}
        onClose={() => setLocationSheetOpen(false)}
        title="اختر عنوان التوصيل في أسوان"
      >
        <div className="space-y-2">
          {ASWAN_DISTRICTS.map((district) => {
            const active = address === district;
            return (
              <button
                key={district}
                type="button"
                onClick={() => {
                  onChangeAddress(district);
                  setLocationSheetOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border text-right transition-colors cursor-pointer ${
                  active
                    ? 'border-[#F77F00] bg-orange-50/70 text-[#1A1A2E]'
                    : 'border-gray-100 bg-white text-[#1A1A2E] hover:bg-gray-50'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 text-[14px] font-bold">
                  <MapPin
                    className={`w-4 h-4 ${active ? 'text-[#F77F00]' : 'text-[#6B7280]'}`}
                  />
                  {district}
                </span>
                {active ? (
                  <span className="text-[11px] font-bold text-[#F77F00]">محدد</span>
                ) : null}
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-gray-100">
            <label
              htmlFor="custom-district-input"
              className="block text-[13px] font-bold text-[#1A1A2E] mb-2"
            >
              أو اكتب عنوان آخر في أسوان
            </label>
            <div className="flex gap-2">
              <input
                id="custom-district-input"
                type="text"
                value={customDistrict}
                onChange={(e) => setCustomDistrict(e.target.value)}
                placeholder="مثال: شارع الشواربي الجديد..."
                className="flex-1 h-11 rounded-xl border border-gray-200 px-3 text-[13px] focus:outline-none focus:border-[#F77F00]"
              />
              <button
                type="button"
                onClick={() => {
                  if (customDistrict.trim()) {
                    const next = customDistrict.trim().startsWith('أسوان')
                      ? customDistrict.trim()
                      : `أسوان - ${customDistrict.trim()}`;
                    onChangeAddress(next);
                    setCustomDistrict('');
                    setLocationSheetOpen(false);
                  }
                }}
                className="h-11 px-4 rounded-xl bg-[#E63946] text-white text-[13px] font-bold shrink-0 cursor-pointer"
              >
                حفظ
              </button>
            </div>
          </div>
        </div>
      </BottomSheet>

      {/* Filter Sheet */}
      <BottomSheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title="تصفية وترتيب المطاعم"
      >
        <div className="space-y-5">
          <div>
            <h3 className="text-[14px] font-bold text-[#1A1A2E] mb-2.5">الترتيب حسب</h3>
            <div className="grid grid-cols-2 gap-2">
              {SORT_OPTIONS.map((opt) => {
                const active = filters.sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, sortBy: opt.id })}
                    className={`h-11 px-3 rounded-xl border text-[12.5px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#F77F00] bg-orange-50 text-[#F77F00]'
                        : 'border-gray-200 bg-white text-[#1A1A2E]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-[14px] font-bold text-[#1A1A2E]">مزايا سريعة</h3>
            {[
              { key: 'originalPriceOnly' as const, label: 'سعر المطعم الأصلي فقط' },
              { key: 'hasDiscountOnly' as const, label: 'مطاعم بها عروض وخصومات' },
              { key: 'fastDeliveryOnly' as const, label: 'توصيل سريع (25 دقيقة أو أقل)' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between px-3.5 py-3 rounded-xl border border-gray-100 bg-gray-50/70 cursor-pointer"
              >
                <span className="text-[13.5px] font-semibold text-[#1A1A2E]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={filters[item.key]}
                  onChange={(e) =>
                    onChangeFilters({ ...filters, [item.key]: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#F77F00] rounded cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() =>
                onChangeFilters({
                  originalPriceOnly: false,
                  hasDiscountOnly: false,
                  fastDeliveryOnly: false,
                  sortBy: 'recommended',
                })
              }
              className="flex-1 h-12 rounded-xl border border-gray-200 text-[#1A1A2E] text-[14px] font-bold cursor-pointer"
            >
              إعادة ضبط
            </button>
            <button
              type="button"
              onClick={() => setFilterSheetOpen(false)}
              className="flex-1 h-12 rounded-xl bg-[#E63946] text-white text-[14px] font-bold cursor-pointer"
            >
              تطبيق ({restaurants.length})
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Notifications Sheet */}
      <BottomSheet
        open={notifSheetOpen}
        onClose={() => setNotifSheetOpen(false)}
        title="الإشعارات والعروض"
      >
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-right"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-bold text-[#1A1A2E]">{notif.title}</h3>
                <span className="text-[11px] font-medium text-[#6B7280] shrink-0">
                  {notif.timeAgo}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-[#6B7280] leading-relaxed">{notif.message}</p>
              {notif.targetOrderId ? (
                <button
                  type="button"
                  onClick={() => {
                    setNotifSheetOpen(false);
                    onOpenOrderFromNotification(notif.targetOrderId!);
                  }}
                  className="mt-2.5 text-[12.5px] font-bold text-[#E63946] cursor-pointer"
                >
                  تتبع الطلب الآن ←
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
