import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { computeSelectionUnitPrice, formatEGP } from '../services/hatlyLogic';
import { MAX_NOTE_LENGTH, sanitizeTextInput } from '../services/validation';
import type { ItemAddon, ItemVariant, MenuItem } from '../types/hatly';
import { FoodVisual } from './FoodVisual';
import { ItemAddonGroup, ItemVariantGroup } from './ItemOptionGroups';

interface ItemDetailsSheetProps {
  item: MenuItem | null;
  initialSelection?: {
    variantId?: string;
    addonIds?: string[];
    quantity?: number;
    itemNote?: string;
  };
  submitLabel?: string;
  onClose: () => void;
  onConfirmAdd: (selection: {
    item: MenuItem;
    variant?: ItemVariant;
    addons: ItemAddon[];
    quantity: number;
    itemNote: string;
  }) => void;
}

export function ItemDetailsSheet({
  item,
  initialSelection,
  submitLabel = 'أضف للسلة',
  onClose,
  onConfirmAdd,
}: ItemDetailsSheetProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [itemNote, setItemNote] = useState('');

  useEffect(() => {
    if (!item) return;
    const defaultVariant =
      (initialSelection?.variantId
        ? item.variants?.find((v) => v.id === initialSelection.variantId)
        : undefined) ??
      item.variants?.find((v) => v.price === item.price) ??
      item.variants?.[0];
    setSelectedVariantId(defaultVariant?.id ?? '');
    setSelectedAddonIds(initialSelection?.addonIds ?? []);
    setQuantity(initialSelection?.quantity ?? 1);
    setItemNote(initialSelection?.itemNote ?? '');
  }, [item, initialSelection]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  const selectedVariant = useMemo(() => {
    if (!item?.variants?.length) return undefined;
    return item.variants.find((v) => v.id === selectedVariantId) ?? item.variants[0];
  }, [item, selectedVariantId]);

  const selectedAddons = useMemo(() => {
    if (!item?.addons?.length) return [];
    return item.addons.filter((addon) => selectedAddonIds.includes(addon.id));
  }, [item, selectedAddonIds]);

  const unitPrice = useMemo(() => {
    if (!item) return 0;
    return computeSelectionUnitPrice(item, selectedVariant, selectedAddons);
  }, [item, selectedVariant, selectedAddons]);

  if (!item) return null;

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] animate-hatly-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={item.sheetTitle ?? item.name}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[393px] bg-white rounded-t-[28px] max-h-[92%] flex flex-col shadow-2xl overflow-hidden animate-hatly-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-[205px] w-full shrink-0 bg-[#1A1A2E]">
          <FoodVisual
            src={item.image}
            alt={item.sheetTitle ?? item.name}
            iconTheme={item.iconTheme}
            loading="eager"
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 w-12 h-1.5 rounded-full bg-white/90 shadow-xs"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق تفاصيل الصنف"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1A1A2E] shadow-md flex items-center justify-center transition-all active:scale-95 cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={2.4} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar scrollbar-hide px-5 pt-4 pb-5 space-y-4">
          <div className="text-right">
            <h2 className="text-[21px] font-extrabold text-[#1A1A2E] leading-snug">
              {item.sheetTitle ?? item.name}
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#6B7280]">
              {item.description}
            </p>
          </div>

          {item.variants && item.variants.length > 0 ? (
            <ItemVariantGroup
              title={item.variantGroupTitle}
              variants={item.variants}
              selectedVariantId={selectedVariant?.id}
              onSelect={setSelectedVariantId}
            />
          ) : null}

          {item.addons && item.addons.length > 0 ? (
            <ItemAddonGroup
              addons={item.addons}
              selectedAddonIds={selectedAddonIds}
              onToggle={toggleAddon}
            />
          ) : null}

          <div className="pt-2">
            <label
              htmlFor="item-special-note"
              className="block text-[13px] font-bold text-[#1A1A2E] mb-1.5"
            >
              ملاحظات خاصة (اختياري)
            </label>
            <input
              id="item-special-note"
              type="text"
              maxLength={MAX_NOTE_LENGTH}
              value={itemNote}
              onChange={(e) => setItemNote(sanitizeTextInput(e.target.value, MAX_NOTE_LENGTH))}
              placeholder="مثال: تسوية زيادة، بدون بصل..."
              className="w-full h-11 rounded-xl border border-gray-200 px-3.5 text-[13px] focus:outline-none focus:border-[#F77F00]"
            />
          </div>
        </div>

        <div className="px-4 py-3.5 bg-white border-t border-gray-100 flex items-center gap-3 shrink-0 pb-[max(0.9rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() =>
              onConfirmAdd({
                item,
                variant: selectedVariant,
                addons: selectedAddons,
                quantity,
                itemNote,
              })
            }
            className="flex-1 h-[54px] rounded-2xl bg-[#E63946] hover:bg-[#C92A37] active:scale-[0.98] text-white px-3.5 shadow-lg shadow-[#E63946]/30 flex items-center justify-between gap-2 transition-all cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 font-extrabold text-[15px] whitespace-nowrap">
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={2.2} />
              <span>{submitLabel}</span>
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-white/20 text-[13.5px] font-extrabold tabular-nums whitespace-nowrap">
              {formatEGP(unitPrice * quantity)}
            </span>
          </button>

          <div className="h-[54px] rounded-full bg-gray-100 px-1.5 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="زيادة الكمية"
              className="w-9 h-9 rounded-full bg-white hover:bg-gray-50 text-[#1A1A2E] shadow-xs flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            >
              <Plus className="w-4 h-4" strokeWidth={2.6} />
            </button>
            <span
              className="min-w-[22px] text-center text-[15.5px] font-extrabold text-[#1A1A2E] tabular-nums"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="تقليل الكمية"
              disabled={quantity <= 1}
              className="w-9 h-9 rounded-full bg-white hover:bg-gray-50 disabled:opacity-45 text-[#1A1A2E] shadow-xs flex items-center justify-center cursor-pointer active:scale-90 transition-transform disabled:cursor-not-allowed"
            >
              <Minus className="w-4 h-4" strokeWidth={2.6} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
