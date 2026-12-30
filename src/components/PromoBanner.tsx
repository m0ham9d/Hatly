import { memo } from 'react';
import { HERO_BURGER_IMAGE } from '../data/aswanData';

interface PromoBannerProps {
  onApplyPromo: () => void;
}

export const PromoBanner = memo(function PromoBanner({ onApplyPromo }: PromoBannerProps) {
  return (
    <section
      aria-label="عرض أول أوردر"
      className="relative w-full max-w-[361px] mx-auto h-[140px] mt-8 rounded-[16px] bg-gradient-to-l from-[#101836] to-[#0B1026] overflow-visible flex items-center justify-start pr-4 pl-2"
    >
      {/* Burger Image - Exact Figma coordinates at >=360px: W:213 H:142 X:-46 Y:-22 */}
      <img
        src={HERO_BURGER_IMAGE}
        alt="عرض أول أوردر"
        width={213}
        height={142}
        loading="eager"
        decoding="async"
        className="absolute w-[150px] h-[100px] -left-[34px] -top-[12px] min-[360px]:w-[213px] min-[360px]:h-[142px] min-[360px]:-left-[46px] min-[360px]:-top-[22px] object-contain pointer-events-none select-none z-10 drop-shadow-2xl"
      />

      {/* RTL Text & CTA Column - Always above image */}
      <div className="relative z-20 flex flex-col items-start text-right justify-center h-full">
        <span className="text-white/90 text-[12px] font-normal mb-0.5">
          عرض أول أوردر
        </span>
        <h2 className="text-white text-[14.5px] min-[360px]:text-[18px] font-bold leading-tight whitespace-nowrap mb-1">
          خصم 30% على طلبك الأول
        </h2>
        <span className="text-[#F77F00] text-[11px] font-medium mb-2.5" dir="rtl">
          استخدم كود: <span dir="ltr">HATLY30</span>
        </span>
        <button
          type="button"
          onClick={onApplyPromo}
          className="inline-flex items-center gap-1.5 bg-[#E63946] hover:bg-[#d62f3c] active:scale-95 transition text-white text-[13px] font-semibold px-4 py-1.5 rounded-full cursor-pointer"
        >
          <span>اطلب دلوقتي</span>
          <span>←</span>
        </button>
      </div>
    </section>
  );
});
