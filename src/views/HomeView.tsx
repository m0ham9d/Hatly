import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { FilterSheet, LocationSheet, NotificationsSheet } from '../components/HomeSheets';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PromoBanner } from '../components/PromoBanner';
import { RestaurantCard } from '../components/RestaurantCard';
import { FOOD_CATEGORIES } from '../data/aswanData';
import { MAX_SEARCH_LENGTH, sanitizeSearchQuery } from '../services/validation';
import type {
  AppNotification,
  CategoryId,
  FilterState,
  Restaurant,
  UserProfile,
} from '../types/hatly';

interface HomeViewProps {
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
  isLoading?: boolean;
}

export function HomeView({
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
  isLoading = false,
}: HomeViewProps) {
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [notifSheetOpen, setNotifSheetOpen] = useState(false);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const activeFilterCount =
    (filters.originalPriceOnly ? 1 : 0) +
    (filters.hasDiscountOnly ? 1 : 0) +
    (filters.fastDeliveryOnly ? 1 : 0) +
    (filters.sortBy !== 'recommended' ? 1 : 0);

  const initials = useMemo(
    () =>
      profile.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] ?? '')
        .join(''),
    [profile.name]
  );

  const resetFilters = () => {
    onSelectCategory('all');
    onChangeSearch('');
    onChangeFilters({
      originalPriceOnly: false,
      hasDiscountOnly: false,
      fastDeliveryOnly: false,
      sortBy: 'recommended',
    });
  };

  const openNotifications = () => {
    setNotifSheetOpen(true);
    if (unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  return (
    <div
      className={`min-h-screen w-full overflow-x-clip bg-[#FAFAFA] px-4 pt-5 ${
        hasCartItems ? 'pb-[160px]' : 'pb-[96px]'
      }`}
    >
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

      <h1 className="mt-4 text-[22px] font-extrabold text-[#1A1A2E] tracking-tight">
        عايز تطلب ايه النهارده؟
      </h1>

      <div className="mt-3 flex items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="home-search" className="sr-only">
            ابحث عن أكلة أو مطعم
          </label>
          <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#F77F00]" />
          <input
            id="home-search"
            type="search"
            maxLength={MAX_SEARCH_LENGTH}
            value={searchQuery}
            onChange={(e) => onChangeSearch(sanitizeSearchQuery(e.target.value))}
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

      {/* Exact Figma pop-out promo banner (card stays overflow-visible, page root uses overflow-x-clip) */}
      <PromoBanner onApplyPromo={onApplyPromoFromBanner} />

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
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-[13px] font-bold text-[#F77F00] hover:text-[#E63946] transition-colors cursor-pointer"
          >
            <span>مشاهدة الكل</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        {isLoading ? (
          <LoadingSkeleton count={2} />
        ) : restaurants.length === 0 ? (
          <EmptyState
            Icon={SearchX}
            title="مفيش مطاعم مطابقة للبحث"
            description="جرّب البحث باسم أكلة تانية أو اضغط لمسح الفلاتر"
            actionLabel="إظهار كل المطاعم"
            onAction={resetFilters}
            compact
          />
        ) : (
          <div className="flex flex-col gap-4">
            {restaurants.map((rest, idx) => (
              <RestaurantCard
                key={rest.id}
                restaurant={rest}
                isFavorite={favorites.includes(rest.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectRestaurant}
                loading={idx < 2 ? 'eager' : 'lazy'}
              />
            ))}
          </div>
        )}
      </section>

      <LocationSheet
        open={locationSheetOpen}
        address={address}
        onClose={() => setLocationSheetOpen(false)}
        onSelectAddress={onChangeAddress}
      />

      <FilterSheet
        open={filterSheetOpen}
        filters={filters}
        resultsCount={restaurants.length}
        onClose={() => setFilterSheetOpen(false)}
        onChangeFilters={onChangeFilters}
      />

      <NotificationsSheet
        open={notifSheetOpen}
        notifications={notifications}
        onClose={() => setNotifSheetOpen(false)}
        onOpenOrder={onOpenOrderFromNotification}
      />
    </div>
  );
}
