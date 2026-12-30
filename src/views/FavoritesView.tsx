import { Heart } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { RestaurantCard } from '../components/RestaurantCard';
import type { Restaurant } from '../types/hatly';

interface FavoritesViewProps {
  restaurants: Restaurant[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRestaurant: (id: string) => void;
  onBrowseHome: () => void;
  hasCartItems: boolean;
}

export function FavoritesView({
  restaurants,
  favorites,
  onToggleFavorite,
  onSelectRestaurant,
  onBrowseHome,
  hasCartItems,
}: FavoritesViewProps) {
  const favRestaurants = restaurants.filter((r) => favorites.includes(r.id));

  return (
    <div
      className={`min-h-screen w-full overflow-x-clip bg-[#FAFAFA] px-4 pt-6 ${
        hasCartItems ? 'pb-[160px]' : 'pb-[96px]'
      }`}
    >
      <h1 className="text-[22px] font-extrabold text-[#1A1A2E] mb-4">المطاعم المفضلة</h1>

      {favRestaurants.length === 0 ? (
        <EmptyState
          Icon={Heart}
          tone="red"
          title="قائمة المفضلة فاضية"
          description="اضغط على علامة القلب على أي مطعم لحفظه هنا للطلب السريع لاحقاً"
          actionLabel="استكشف المطاعم"
          onAction={onBrowseHome}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {favRestaurants.map((rest, idx) => (
            <RestaurantCard
              key={rest.id}
              restaurant={rest}
              isFavorite
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectRestaurant}
              loading={idx < 2 ? 'eager' : 'lazy'}
            />
          ))}
        </div>
      )}
    </div>
  );
}
