import { memo } from 'react';
import { BadgeCheck, Clock, Heart, Star } from 'lucide-react';
import { formatEGP } from '../services/hatlyLogic';
import type { Restaurant } from '../types/hatly';
import { FoodVisual } from './FoodVisual';

interface RestaurantCardProps {
  restaurant: Restaurant;
  isFavorite: boolean;
  onToggleFavorite: (restaurantId: string) => void;
  onSelect: (restaurantId: string) => void;
  loading?: 'eager' | 'lazy';
}

export const RestaurantCard = memo(function RestaurantCard({
  restaurant,
  isFavorite,
  onToggleFavorite,
  onSelect,
  loading = 'lazy',
}: RestaurantCardProps) {
  return (
    <article className="group bg-white rounded-[24px] overflow-hidden shadow-[0_6px_24px_-12px_rgba(26,26,46,0.12)] border border-gray-100/80 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative">
        <button
          type="button"
          onClick={() => onSelect(restaurant.id)}
          aria-label={`فتح قائمة مطعم ${restaurant.name}`}
          className="block w-full aspect-[16/9] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F77F00]"
        >
          <FoodVisual
            src={restaurant.coverImage}
            alt={restaurant.name}
            iconTheme={restaurant.category === 'grills' ? 'grill' : restaurant.category === 'desserts' ? 'dessert' : restaurant.category}
            fallbackGradient={restaurant.fallbackGradient}
            loading={loading}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
            iconClassName="w-12 h-12"
            label={restaurant.coverImage ? undefined : restaurant.name}
          />
        </button>

        {/* Top-right discount badge matching screenshot */}
        {restaurant.discountBadge ? (
          <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#F77F00] text-white text-[11px] font-bold shadow-sm">
            {restaurant.discountBadge}
          </span>
        ) : null}

        {/* Top-left favorite button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(restaurant.id);
          }}
          aria-label={
            isFavorite
              ? `إزالة ${restaurant.name} من المفضلة`
              : `إضافة ${restaurant.name} إلى المفضلة`
          }
          aria-pressed={isFavorite}
          className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/95 backdrop-blur-xs shadow-sm flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
        >
          <Heart
            className={`w-[18px] h-[18px] transition-colors ${
              isFavorite ? 'fill-[#E63946] text-[#E63946]' : 'text-[#6B7280]'
            }`}
          />
        </button>

        {/* Bottom-left delivery time chip matching screenshot */}
        <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 text-[#1A1A2E] text-[11px] font-bold shadow-sm tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#F77F00]" strokeWidth={2.4} />
          {restaurant.deliveryTime}
        </span>
      </div>

      {/* Card body */}
      <button
        type="button"
        onClick={() => onSelect(restaurant.id)}
        className="w-full text-right px-4 pt-3.5 pb-4 cursor-pointer block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F77F00]"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[17px] font-extrabold text-[#1A1A2E] truncate">
            {restaurant.name}
          </h3>
          <div className="inline-flex items-center gap-1 shrink-0 text-[13px] tabular-nums">
            <span className="font-semibold text-[#6B7280]">({restaurant.reviewsCount})</span>
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-extrabold text-[#1A1A2E]">{restaurant.rating}</span>
          </div>
        </div>

        <p className="mt-1 text-[12px] text-[#6B7280] line-clamp-1">{restaurant.subtitle}</p>

        <div className="mt-2.5 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2 text-[12px]">
          {restaurant.isOriginalPrice ? (
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md">
              <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
              سعر المطعم الأصلي
            </span>
          ) : (
            <span className="text-[#6B7280] font-medium">{restaurant.categoryLabel}</span>
          )}
          <span className="font-semibold text-[#6B7280] tabular-nums whitespace-nowrap">
            توصيل {formatEGP(restaurant.deliveryFee)}
          </span>
        </div>
      </button>
    </article>
  );
});
