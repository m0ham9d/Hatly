import { X } from 'lucide-react';
import { formatEGP } from '../services/hatlyLogic';
import { MAX_NOTE_LENGTH, sanitizePromoInput, sanitizeTextInput } from '../services/validation';
import type { PricingBreakdown } from '../types/hatly';

interface CartSummaryCardProps {
  note: string;
  promoCode: string | null;
  promoInput: string;
  promoFeedback: { type: 'success' | 'error'; message: string } | null;
  pricing: PricingBreakdown;
  onChangeNote: (note: string) => void;
  onChangePromoInput: (value: string) => void;
  onApplyPromo: (rawCode?: string) => void;
  onClearPromo: () => void;
}

export function CartSummaryCard({
  note,
  promoCode,
  promoInput,
  promoFeedback,
  pricing,
  onChangeNote,
  onChangePromoInput,
  onApplyPromo,
  onClearPromo,
}: CartSummaryCardProps) {
  return (
    <>
      <section className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)] space-y-3">
        <input
          type="text"
          id="cart-note"
          maxLength={MAX_NOTE_LENGTH}
          value={note}
          onChange={(e) => onChangeNote(sanitizeTextInput(e.target.value, MAX_NOTE_LENGTH))}
          placeholder="عندك ملاحظات للمطعم أو الطيار؟"
          aria-label="ملاحظات للمطعم أو الطيار"
          className="w-full h-12 rounded-2xl border border-gray-200 bg-[#FAFAFA]/70 px-4 text-[13.5px] text-[#1A1A2E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#F77F00] transition-colors"
        />

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <input
              id="promo-code-input"
              type="text"
              dir={promoInput ? 'ltr' : 'rtl'}
              value={promoInput}
              onChange={(e) => onChangePromoInput(sanitizePromoInput(e.target.value))}
              placeholder="عندك كود خصم؟"
              aria-label="كود الخصم"
              className={`w-full h-12 rounded-2xl border border-gray-200 bg-[#FAFAFA]/70 px-4 text-[13.5px] text-[#1A1A2E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#F77F00] transition-colors ${
                promoInput ? 'text-left uppercase font-bold' : 'text-right'
              }`}
            />
            {promoCode ? (
              <button
                type="button"
                onClick={onClearPromo}
                aria-label="إزالة كود الخصم"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-200/80 text-[#6B7280] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onApplyPromo()}
            className="h-12 px-5 rounded-2xl bg-[#FFF3E0] hover:bg-[#FFE4C4] text-[#B45309] text-[14px] font-extrabold shrink-0 cursor-pointer transition-colors"
          >
            تطبيق
          </button>
        </div>

        {promoFeedback ? (
          <p
            className={`text-[12px] font-bold px-1 ${
              promoFeedback.type === 'success' ? 'text-emerald-700' : 'text-[#E63946]'
            }`}
          >
            {promoFeedback.message}
          </p>
        ) : !promoCode ? (
          <button
            type="button"
            onClick={() => onApplyPromo('HATLY30')}
            className="text-[11.5px] font-bold text-[#F77F00] hover:underline px-1 cursor-pointer"
          >
            جرّب كود الخصم <span dir="ltr">HATLY30</span> لخصم 30%
          </button>
        ) : null}
      </section>

      <section className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)] space-y-2.5 text-[14px]">
        <h2 className="text-[15.5px] font-extrabold text-[#1A1A2E] mb-1">ملخص الحساب</h2>

        <div className="flex items-center justify-between text-[#6B7280]">
          <span>المجموع الفرعي</span>
          <span className="font-extrabold text-[#1A1A2E] tabular-nums">
            {formatEGP(pricing.subtotal)}
          </span>
        </div>

        {pricing.discount > 0 ? (
          <div className="flex items-center justify-between text-emerald-700">
            <span>خصم كود {promoCode} (30%)</span>
            <span className="font-extrabold tabular-nums">- {formatEGP(pricing.discount)}</span>
          </div>
        ) : null}

        <div className="flex items-center justify-between text-[#6B7280]">
          <span>رسوم التوصيل</span>
          <span className="font-extrabold text-[#1A1A2E] tabular-nums">
            {formatEGP(pricing.deliveryFee)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#6B7280]">
          <span>رسوم خدمة المنصة</span>
          <span className="font-bold text-emerald-700 tabular-nums">0 ج.م</span>
        </div>

        <div className="pt-2.5 mt-1 border-t border-gray-100 flex items-center justify-between text-[15.5px]">
          <span className="font-extrabold text-[#1A1A2E]">الإجمالي</span>
          <span className="font-black text-[#1A1A2E] tabular-nums">
            {formatEGP(pricing.total)}
          </span>
        </div>
      </section>
    </>
  );
}
