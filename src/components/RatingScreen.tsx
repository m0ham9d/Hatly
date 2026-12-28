import { useState } from 'react';
import { Check, Flame, Star, X } from 'lucide-react';
import { COURIER_RATING_TAGS, FOOD_RATING_TAGS } from '../data/aswanData';
import type { OrderRating, OrderRecord } from '../types/hatly';
import { formatEGP, validateOrderRating } from '../utils/hatlyLogic';
import { CourierAvatarBadge } from './TrackingScreen';

interface RatingScreenProps {
  order: OrderRecord;
  onClose: () => void;
  onSubmitRating: (orderId: string, rating: OrderRating) => void;
}

function InteractiveStars({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center justify-center gap-2.5" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} من 5`}
            onClick={() => onChange(star)}
            className="p-1 cursor-pointer transition-transform active:scale-90 hover:scale-110"
          >
            <Star
              className={`w-9 h-9 transition-colors ${
                filled
                  ? 'fill-[#F77F00] text-[#F77F00]'
                  : 'fill-[#E5E7EB] text-[#E5E7EB]'
              }`}
              strokeWidth={1.6}
            />
          </button>
        );
      })}
    </div>
  );
}

export function RatingScreen({ order, onClose, onSubmitRating }: RatingScreenProps) {
  const [foodRating, setFoodRating] = useState(order.rating?.foodRating ?? 4);
  const [foodTags, setFoodTags] = useState<string[]>(
    order.rating?.foodTags ?? [FOOD_RATING_TAGS[0]]
  );
  const [courierRating, setCourierRating] = useState(order.rating?.courierRating ?? 5);
  const [courierTags, setCourierTags] = useState<string[]>(
    order.rating?.courierTags ?? [COURIER_RATING_TAGS[0]]
  );
  const [comment, setComment] = useState(order.rating?.comment ?? '');
  const [error, setError] = useState<string | null>(null);

  const toggleTag = (
    list: string[],
    setList: (next: string[]) => void,
    tag: string
  ) => {
    setList(list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag]);
  };

  const firstItemLabel = order.items[0]
    ? order.items[0].item.sheetTitle ?? order.items[0].item.name
    : 'طلبك';

  const handleSubmit = () => {
    const err = validateOrderRating(foodRating, courierRating);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onSubmitRating(order.id, {
      foodRating,
      foodTags,
      courierRating,
      courierTags,
      comment: comment.trim(),
      submittedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#FAFAFA] pb-28 animate-hatly-rtl-enter">
      {/* Header matching Figma Rating Screen */}
      <header className="sticky top-0 z-20 bg-[#FAFAFA]/95 backdrop-blur-sm px-4 h-[68px] flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق شاشة التقييم"
          className="w-10 h-10 rounded-full hover:bg-gray-200/70 flex items-center justify-center text-[#1A1A2E] cursor-pointer active:scale-95 transition-transform"
        >
          <X className="w-5 h-5" strokeWidth={2.4} />
        </button>
        <h1 className="text-[20px] font-extrabold text-[#1A1A2E]">قيّم تجربتك</h1>
        <div className="w-10" aria-hidden="true" />
      </header>

      <div className="px-4 pt-1 space-y-4">
        {/* Card 1: Order Delivered Summary matching Figma */}
        <section className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)]">
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[12px] font-extrabold">
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
              <span>تم التوصيل بنجاح</span>
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-[#1A1A2E] border-2 border-[#F77F00] text-[#F77F00] flex items-center justify-center shrink-0">
              <Flame className="w-6 h-6 fill-[#F77F00]/20" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[16.5px] font-extrabold text-[#1A1A2E] truncate">
                {order.restaurantName}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#6B7280] truncate tabular-nums">
                {firstItemLabel} • {formatEGP(order.total)}
              </p>
            </div>
          </div>
        </section>

        {/* Card 2: Restaurant Rating Card matching Figma */}
        <section className="bg-white rounded-[24px] px-4 py-5 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)] text-center space-y-4">
          <h2 className="text-[16.5px] font-extrabold text-[#1A1A2E]">
            إيه رأيك في أكل {order.restaurantName}؟
          </h2>

          <InteractiveStars
            value={foodRating}
            onChange={setFoodRating}
            label={`تقييم أكل ${order.restaurantName}`}
          />

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {FOOD_RATING_TAGS.map((tag) => {
              const selected = foodTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleTag(foodTags, setFoodTags, tag)}
                  className={`h-9 px-3.5 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#FFF3E0]/80 border-[1.5px] border-[#F77F00] text-[#B45309]'
                      : 'bg-white border border-gray-200 text-[#1A1A2E] hover:border-gray-300'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </section>

        {/* Card 3: Courier Rating Card matching Figma */}
        <section className="bg-white rounded-[24px] px-4 py-5 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)] space-y-4">
          <div className="flex items-center gap-3">
            <CourierAvatarBadge name={order.courierName} />
            <h2 className="text-[16px] font-extrabold text-[#1A1A2E]">
              قيّم توصيل {order.courierName}
            </h2>
          </div>

          <InteractiveStars
            value={courierRating}
            onChange={setCourierRating}
            label={`تقييم توصيل ${order.courierName}`}
          />

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {COURIER_RATING_TAGS.map((tag) => {
              const selected = courierTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleTag(courierTags, setCourierTags, tag)}
                  className={`h-9 px-4 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#FFF3E0]/80 border-[1.5px] border-[#F77F00] text-[#B45309]'
                      : 'bg-white border border-gray-200 text-[#1A1A2E] hover:border-gray-300'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </section>

        {/* Card 4: Optional Note textarea matching Figma */}
        <section>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="اكتب ملاحظة إضافية (اختياري)..."
            aria-label="ملاحظة إضافية"
            className="w-full rounded-[22px] bg-white border border-gray-200 p-4 text-[13.5px] text-[#1A1A2E] placeholder:text-[#9CA3AF] resize-none shadow-[0_6px_22px_-14px_rgba(26,26,46,0.08)] focus:outline-none focus:border-[#F77F00]"
          />
          {error ? (
            <p className="mt-1.5 text-[12px] font-bold text-[#E63946] px-2">{error}</p>
          ) : null}
        </section>
      </div>

      {/* Sticky Bottom Red Submit CTA matching Figma */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[393px] p-4 bg-white/95 backdrop-blur-md border-t border-gray-100/80 z-30">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-[54px] rounded-2xl bg-[#E63946] hover:bg-[#C92A37] active:scale-[0.98] text-white text-[16px] font-extrabold shadow-lg shadow-[#E63946]/30 cursor-pointer transition-all"
        >
          إرسال التقييم
        </button>
      </div>
    </div>
  );
}
