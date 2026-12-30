import { memo, useState } from 'react';
import {
  Beef,
  CakeSlice,
  Coffee,
  Flame,
  Pizza,
  Sandwich,
  Soup,
  UtensilsCrossed,
} from 'lucide-react';
import { isSafeImageUrl } from '../services/validation';
import type { MenuItem } from '../types/hatly';

interface FoodVisualProps {
  src?: string;
  alt: string;
  iconTheme?: MenuItem['iconTheme'];
  fallbackGradient?: string;
  className?: string;
  iconClassName?: string;
  label?: string;
  loading?: 'eager' | 'lazy';
}

const THEME_CONFIG: Record<
  MenuItem['iconTheme'],
  { gradient: string; Icon: typeof Flame }
> = {
  grill: { gradient: 'from-amber-600 via-orange-600 to-red-600', Icon: Flame },
  koshary: { gradient: 'from-red-600 via-orange-500 to-amber-500', Icon: Soup },
  burger: { gradient: 'from-slate-800 via-zinc-800 to-amber-700', Icon: Beef },
  pizza: { gradient: 'from-red-700 via-rose-600 to-orange-500', Icon: Pizza },
  shawarma: { gradient: 'from-orange-500 via-amber-500 to-yellow-600', Icon: Sandwich },
  dessert: { gradient: 'from-rose-500 via-pink-500 to-amber-400', Icon: CakeSlice },
  drink: { gradient: 'from-amber-500 via-orange-400 to-yellow-500', Icon: Coffee },
  side: { gradient: 'from-emerald-600 via-teal-600 to-cyan-700', Icon: UtensilsCrossed },
};

export const FoodVisual = memo(function FoodVisual({
  src,
  alt,
  iconTheme = 'grill',
  fallbackGradient,
  className = '',
  iconClassName = 'w-8 h-8',
  label,
  loading = 'lazy',
}: FoodVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const config = THEME_CONFIG[iconTheme];
  const Icon = config.Icon;
  const gradientClass = fallbackGradient || config.gradient;
  const safeSrc = isSafeImageUrl(src) ? src : undefined;

  if (safeSrc && failedSrc !== safeSrc) {
    return (
      <img
        src={safeSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(safeSrc)}
        className={`w-full h-full object-cover object-center block bg-neutral-100 ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center bg-gradient-to-br ${gradientClass} text-white overflow-hidden select-none ${className}`}
      role="img"
      aria-label={alt}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.45)_0%,transparent_45%),radial-gradient(circle_at_80%_80%,rgba(0,0,0,0.28)_0%,transparent_50%)]"
      />
      <Icon className={`relative z-10 opacity-95 drop-shadow-sm ${iconClassName}`} />
      {label ? (
        <span className="relative z-10 mt-2 text-xs font-bold tracking-tight text-white/95 px-2 text-center line-clamp-1">
          {label}
        </span>
      ) : null}
    </div>
  );
});
