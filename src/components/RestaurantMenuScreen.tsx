import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Flame,
  Heart,
  Minus,
  Plus,
  Share2,
  Star,
} from 'lucide-react';
import type {
  CartState,
  ItemAddon,
  ItemVariant,
  MenuItem,
  Restaurant,
} from '../types/hatly';
import { formatEGP, getItemQuantityInCart } from '../utils/hatlyLogic';
import { FoodVisual } from './FoodVisual';
import { ItemDetailsSheet } from './ItemDetailsSheet';

interface RestaurantMenuScreenProps {
  restaurant: Restaurant;
  cart: CartState;
  isFavorite: boolean;
  onBack: () => void;
  onShare: (restaurant: Restaurant) => void;
  onToggleFavorite: (restaurantId: string) => void;
  onAddItemWithSelection: (
    restaurant: Restaurant,
    selection: {
      item: MenuItem;
      variant?: ItemVariant;
      addons: ItemAddon[];
      quantity: number;
      itemNote: string;
    }
  ) => void;
  onIncrementItem: (itemId: string) => void;
  onDecrementItem: (itemId: string) => void;
}

export function RestaurantMenuScreen({
  restaurant,
  cart,
  isFavorite,
  onBack,
  onShare,
  onToggleFavorite,
  onAddItemWithSelection,
  onIncrementItem,
  onDecrementItem,
}: RestaurantMenuScreenProps) {
  const sections = useMemo(
    () => Array.from(new Set(restaurant.menu.map((item) => item.section))),
    [restaurant.menu]
  );

  const [activeSection, setActiveSection] = useState<string>(sections[0] ?? 'الأكثر طلباً');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const visibleItems = useMemo(() => {
    if (!sections.includes(activeSection)) return restaurant.menu;
    return restaurant.menu.filter((item) => item.section === activeSection);
  }, [activeSection, restaurant.menu, sections]);

  const hasCartItems = cart.items.length > 0;

  return (
    <div className={`min-h-screen w-full bg-[#FAFAFA] ${hasCartItems ? 'pb-28' : 'pb-10'}`}>
      {/* Hero cover photo matching Figma */}
      <div className="relative h-[218px] w-full overflow-hidden rounded-b-[28px] bg-neutral-100">
        <FoodVisual
          src={restaurant.heroImage ?? restaurant.coverImage}
          alt={restaurant.name}
          className="w-full h-full object-cover object-center block"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/25"
        />

        {/* Floating Top Action Buttons with proper safe-area padding below status bar / Dynamic Island */}
        <div className="absolute top-[max(1.25rem,env(safe-area-inset-top))] inset-x-4 flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="رجوع إلى الرئيسية"
            className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs shadow-md text-[#1A1A2E] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
          >
            <ArrowRight className="w-5 h-5" strokeWidth={2.2} />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(restaurant.id)}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              aria-pressed={isFavorite}
              className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorite ? 'fill-[#E63946] text-[#E63946]' : 'text-[#1A1A2E]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => onShare(restaurant)}
              aria-label="مشاركة المطعم"
              className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs shadow-md text-[#1A1A2E] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              <Share2 className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Centered Overlapping Circular Brand Emblem + Restaurant Info Card */}
      <div className="relative z-10 -mt-9 mx-4">
        {/* Centered circular logo mark matching Figma */}
        <div className="flex justify-center -mb-8 relative z-20">
          <div className="w-[66px] h-[66px] rounded-full bg-[#1A1A2E] border-[3px] border-white ring-2 ring-[#F77F00] shadow-md flex items-center justify-center text-[#F77F00]">
            <Flame className="w-7 h-7 fill-[#F77F00]/20" strokeWidth={2.2} />
          </div>
        </div>

        <div className="bg-white rounded-[26px] pt-10 pb-4 px-4 shadow-[0_10px_30px_-14px_rgba(26,26,46,0.14)] border border-gray-100/90 text-center">
          <h1 className="text-[22px] font-extrabold text-[#1A1A2E] leading-tight">
            {restaurant.name}
          </h1>

          {/* Open badge + Rating row matching Figma */}
          <div className="mt-2 flex items-center justify-center gap-2 text-[13px]">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[12px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
              مفتوح
            </span>
            <span className="text-[#6B7280] font-semibold tabular-nums">
              ({restaurant.reviewsCount})
            </span>
            <Star className="w-4 h-4 fill-amber-400 text-amber-400 -mx-1" />
            <span className="font-extrabold text-[#1A1A2E] tabular-nums">
              {restaurant.rating}
            </span>
          </div>

          {/* 3-Column Metrics Strip matching Figma */}
          <div className="mt-3.5 pt-3 border-t border-gray-100 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[11.5px] font-medium text-[#6B7280]">رسوم التوصيل</p>
              <p className="mt-0.5 text-[14px] font-extrabold text-[#1A1A2E] tabular-nums">
                {formatEGP(restaurant.deliveryFee)}
              </p>
            </div>
            <div className="border-x border-gray-100">
              <p className="text-[11.5px] font-medium text-[#6B7280]">وقت التوصيل</p>
              <p className="mt-0.5 text-[14px] font-extrabold text-[#1A1A2E] tabular-nums">
                {restaurant.deliveryTimeCompact}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium text-[#6B7280]">الحد الأدنى</p>
              <p className="mt-0.5 text-[14px] font-extrabold text-[#1A1A2E] tabular-nums">
                {formatEGP(restaurant.minOrder)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Section Tabs matching Figma */}
      <div className="mt-5">
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar scrollbar-hide px-4 pb-1 snap-x snap-proximity">
          {sections.map((section) => {
            const active = activeSection === section;
            return (
              <button
                key={section}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveSection(section)}
                className={`h-10 px-4 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 snap-start transition-all cursor-pointer ${
                  active
                    ? 'bg-[#F77F00] text-white shadow-sm shadow-[#F77F00]/25'
                    : 'bg-white text-[#1A1A2E] border border-gray-200 hover:border-[#F77F00]/50'
                }`}
              >
                {section}
              </button>
            );
          })}
          <span aria-hidden="true" className="w-1 shrink-0" />
        </div>
      </div>

      {/* Section Heading + Menu Items List matching Figma */}
      <div className="mt-5 px-4 space-y-3.5">
        <h2 className="text-[18px] font-extrabold text-[#1A1A2E] text-right">
          {sections.includes(activeSection) ? activeSection : 'المنيو'}
        </h2>

        {visibleItems.map((item) => {
          const qty = getItemQuantityInCart(cart, restaurant.id, item.id);
          return (
            <div
              key={item.id}
              className="bg-white rounded-[22px] p-3 border border-gray-100 shadow-[0_6px_22px_-12px_rgba(26,26,46,0.1)] flex items-center gap-3 transition-shadow hover:shadow-[0_8px_24px_-12px_rgba(26,26,46,0.16)]"
            >
              {/* Clickable food photo + details area opens Item Details Bottom Sheet */}
              <div className="flex-1 min-w-0 flex items-center gap-3 text-right">
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  aria-label={`عرض تفاصيل ${item.name}`}
                  className="relative w-[88px] h-[88px] rounded-[10px] overflow-hidden shrink-0 p-0 block bg-neutral-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F77F00]"
                >
                  <FoodVisual
                    src={item.image}
                    alt={item.name}
                    iconTheme={item.iconTheme}
                    className="w-full h-full object-cover object-center block"
                  />
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[86px] py-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    aria-label={`عرض تفاصيل ${item.name}`}
                    className="text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F77F00] rounded-lg"
                  >
                    <h3 className="text-[14px] font-extrabold text-[#1A1A2E] leading-snug line-clamp-1">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-[11.5px] text-[#6B7280] line-clamp-2 leading-[1.45]">
                      {item.description}
                    </p>
                  </button>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-[14.5px] font-extrabold text-[#1A1A2E]">
                        {formatEGP(item.price)}
                      </span>
                      {item.originalPrice ? (
                        <span className="text-[11px] text-[#6B7280] line-through">
                          {formatEGP(item.originalPrice)}
                        </span>
                      ) : null}
                    </div>

                    {/* Action control on left (end in RTL) matching Figma */}
                    <div className="shrink-0">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          aria-label={`إضافة ${item.name}`}
                          className="w-[38px] h-[38px] rounded-xl bg-[#F77F00] hover:bg-[#e07200] active:scale-90 text-white flex items-center justify-center shadow-sm shadow-[#F77F00]/30 transition-all cursor-pointer"
                        >
                          <Plus className="w-5 h-5" strokeWidth={2.8} />
                        </button>
                      ) : (
                        <div className="h-[36px] min-w-[92px] rounded-xl bg-white border-[1.5px] border-[#F77F00] px-1 flex items-center justify-between gap-1 shadow-xs">
                          <button
                            type="button"
                            onClick={() => onDecrementItem(item.id)}
                            aria-label={`تقليل كمية ${item.name}`}
                            className="w-7 h-7 rounded-lg hover:bg-orange-50 text-[#F77F00] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                          >
                            <Minus className="w-4 h-4" strokeWidth={2.8} />
                          </button>
                          <span
                            className="min-w-[18px] text-center text-[13.5px] font-extrabold text-[#1A1A2E] tabular-nums"
                            aria-live="polite"
                          >
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onIncrementItem(item.id)}
                            aria-label={`زيادة كمية ${item.name}`}
                            className="w-7 h-7 rounded-lg hover:bg-orange-50 text-[#F77F00] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                          >
                            <Plus className="w-4 h-4" strokeWidth={2.8} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Item Details Bottom Sheet */}
      <ItemDetailsSheet
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onConfirmAdd={(selection) => {
          onAddItemWithSelection(restaurant, selection);
          setSelectedItem(null);
        }}
      />
    </div>
  );
}
