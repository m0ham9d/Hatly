import { Check } from 'lucide-react';
import { formatEGP } from '../services/hatlyLogic';
import type { ItemAddon, ItemVariant } from '../types/hatly';

interface VariantGroupProps {
  title?: string;
  variants: ItemVariant[];
  selectedVariantId?: string;
  onSelect: (id: string) => void;
}

export function ItemVariantGroup({
  title = 'اختار الحجم',
  variants,
  selectedVariantId,
  onSelect,
}: VariantGroupProps) {
  return (
    <div className="pt-3 border-t border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[16px] font-extrabold text-[#1A1A2E]">{title}</h3>
        <span className="px-2.5 py-0.5 rounded-lg border border-[#F77F00] text-[#F77F00] text-[11.5px] font-bold">
          إجباري
        </span>
      </div>

      <div className="space-y-2.5" role="radiogroup" aria-label={title}>
        {variants.map((variant) => {
          const selected = selectedVariantId === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(variant.id)}
              className={`w-full h-[58px] px-4 rounded-2xl flex items-center justify-between gap-3 transition-all cursor-pointer ${
                selected
                  ? 'border-[1.5px] border-[#F77F00] bg-orange-50/30'
                  : 'border border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <span className="inline-flex items-center gap-3 min-w-0">
                <span
                  className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    selected ? 'border-[#F77F00]' : 'border-gray-300'
                  }`}
                >
                  {selected ? <span className="w-2.5 h-2.5 rounded-full bg-[#F77F00]" /> : null}
                </span>
                <span className="text-[14.5px] font-bold text-[#1A1A2E] truncate">
                  {variant.label}
                  {variant.sublabel ? (
                    <span className="font-medium text-[#6B7280] mr-1.5 text-[12.5px]">
                      ({variant.sublabel})
                    </span>
                  ) : null}
                </span>
              </span>

              <span className="text-[14px] font-extrabold text-[#1A1A2E] tabular-nums shrink-0">
                {formatEGP(variant.price)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface AddonGroupProps {
  addons: ItemAddon[];
  selectedAddonIds: string[];
  onToggle: (id: string) => void;
}

export function ItemAddonGroup({ addons, selectedAddonIds, onToggle }: AddonGroupProps) {
  return (
    <div className="pt-3 border-t border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[15.5px] font-extrabold text-[#1A1A2E]">إضافات اختيارية</h3>
        <span className="px-2.5 py-0.5 rounded-lg bg-gray-100 text-[#6B7280] text-[11.5px] font-bold">
          اختياري
        </span>
      </div>

      <div className="space-y-2">
        {addons.map((addon) => {
          const checked = selectedAddonIds.includes(addon.id);
          return (
            <button
              key={addon.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => onToggle(addon.id)}
              className={`w-full h-[50px] px-4 rounded-2xl flex items-center justify-between gap-3 transition-all cursor-pointer ${
                checked
                  ? 'border-[1.5px] border-[#F77F00] bg-orange-50/25'
                  : 'border border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <span className="inline-flex items-center gap-3 min-w-0">
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    checked
                      ? 'bg-[#F77F00] border-[#F77F00] text-white'
                      : 'border-gray-300 bg-white'
                  }`}
                >
                  {checked ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : null}
                </span>
                <span className="text-[13.5px] font-bold text-[#1A1A2E] truncate">
                  {addon.label}
                </span>
              </span>

              <span className="text-[13px] font-bold text-[#6B7280] tabular-nums shrink-0">
                + {formatEGP(addon.price)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
