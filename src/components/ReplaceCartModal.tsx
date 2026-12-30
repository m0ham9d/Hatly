interface ReplaceCartModalProps {
  currentRestaurantName: string | null;
  nextRestaurantName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ReplaceCartModal({
  currentRestaurantName,
  nextRestaurantName,
  onCancel,
  onConfirm,
}: ReplaceCartModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="بدء سلة جديدة"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center px-5 animate-hatly-fade-in"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-[340px] bg-white rounded-[24px] p-5 text-center shadow-2xl animate-hatly-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[17px] font-extrabold text-[#1A1A2E]">
          تغيير المطعم في السلة؟
        </h2>
        <p className="mt-2 text-[13.5px] text-[#6B7280] leading-relaxed">
          سلتك تحتوي على أصناف من{' '}
          <strong className="text-[#1A1A2E]">{currentRestaurantName}</strong>. هل تريد
          إفراغها وبدء طلب جديد من{' '}
          <strong className="text-[#1A1A2E]">{nextRestaurantName}</strong>؟
        </p>
        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 h-11 rounded-xl border border-gray-200 text-[#1A1A2E] text-[13.5px] font-bold cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 h-11 rounded-xl bg-[#E63946] text-white text-[13.5px] font-bold cursor-pointer"
          >
            ابدأ طلب جديد
          </button>
        </div>
      </div>
    </div>
  );
}
