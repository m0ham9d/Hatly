import { memo } from 'react';
import { formatEGP } from '../services/hatlyLogic';

interface CartFloatingBarProps {
  itemCount: number;
  total: number;
  restaurantName: string | null;
  onOpenCart: () => void;
  aboveBottomNav?: boolean;
}

export const CartFloatingBar = memo(function CartFloatingBar({
  itemCount,
  total,
  onOpenCart,
  aboveBottomNav = false,
}: CartFloatingBarProps) {
  if (itemCount <= 0) return null;

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 w-full max-w-[393px] px-4 z-30 ${
        aboveBottomNav ? 'bottom-[74px]' : 'bottom-4'
      }`}
    >
      <button
        type="button"
        onClick={onOpenCart}
        className="w-full h-[56px] rounded-2xl bg-[#E63946] hover:bg-[#C92A37] active:scale-[0.98] text-white px-4 shadow-xl shadow-[#E63946]/30 flex items-center justify-between transition-all cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <span className="min-w-[28px] h-7 px-1.5 rounded-full bg-white/20 text-white text-[13px] font-extrabold flex items-center justify-center tabular-nums">
            {itemCount}
          </span>
          <span className="text-[15.5px] font-extrabold whitespace-nowrap">
            عرض السلة والطلب
          </span>
        </div>

        <span className="text-[16px] font-extrabold tabular-nums whitespace-nowrap">
          {formatEGP(total)}
        </span>
      </button>
    </div>
  );
});
