import { Minus, Pencil, Plus, PlusCircle, Store, Trash2 } from 'lucide-react';
import { formatCartLineSummary, formatEGP } from '../services/hatlyLogic';
import type { CartItem } from '../types/hatly';
import { FoodVisual } from './FoodVisual';

interface CartItemsCardProps {
  restaurantName: string | null;
  items: CartItem[];
  onAddMoreItems: () => void;
  onEditItem: (entry: CartItem) => void;
  onIncrementItem: (lineId: string) => void;
  onDecrementItem: (lineId: string) => void;
}

export function CartItemsCard({
  restaurantName,
  items,
  onAddMoreItems,
  onEditItem,
  onIncrementItem,
  onDecrementItem,
}: CartItemsCardProps) {
  return (
    <section
      aria-label="الأصناف المضافة"
      className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)]"
    >
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-gray-100">
        <div className="flex items-center gap-2 min-w-0">
          <Store className="w-5 h-5 text-[#B45309] shrink-0" strokeWidth={2.1} />
          <h2 className="text-[16px] font-extrabold text-[#1A1A2E] truncate">
            {restaurantName ?? 'المطعم'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onAddMoreItems}
          className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-[#FFF3E0] hover:bg-[#FFE5C2] text-[#C86400] text-[12px] font-bold shrink-0 cursor-pointer transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" strokeWidth={2.3} />
          <span>أضف أصناف تانية</span>
        </button>
      </div>

      <div className="divide-y divide-gray-100">
        {items.map((entry) => {
          const { item, quantity, itemNote } = entry;
          const unitPrice = entry.unitPrice ?? item.price;
          const key = entry.lineId || item.id;
          const summary = formatCartLineSummary(entry);

          return (
            <div key={key} className="pt-4 pb-3 first:pt-4 last:pb-1">
              <div className="flex items-start gap-3">
                <div className="w-[74px] h-[74px] rounded-[16px] overflow-hidden shrink-0 bg-neutral-100 p-0">
                  <FoodVisual
                    src={item.image}
                    alt={item.sheetTitle ?? item.name}
                    iconTheme={item.iconTheme}
                    loading="eager"
                    className="w-full h-full object-cover object-center block"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-[15px] font-extrabold text-[#1A1A2E] leading-snug line-clamp-1">
                    {item.sheetTitle ?? item.name}
                  </h3>
                  {summary ? (
                    <p className="mt-0.5 text-[12px] text-[#6B7280] line-clamp-1">{summary}</p>
                  ) : null}
                  {itemNote ? (
                    <p className="mt-0.5 text-[11px] text-[#6B7280] italic line-clamp-1">
                      ملاحظة: {itemNote}
                    </p>
                  ) : null}

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[15px] font-black text-[#1A1A2E] tabular-nums whitespace-nowrap">
                        {formatEGP(unitPrice * quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onEditItem(entry)}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6B7280] hover:text-[#F77F00] cursor-pointer transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>تعديل</span>
                      </button>
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-gray-200/90 p-1 shadow-2xs shrink-0">
                      <button
                        type="button"
                        onClick={() => onIncrementItem(key)}
                        aria-label={`زيادة كمية ${item.sheetTitle ?? item.name}`}
                        className="w-7 h-7 rounded-lg bg-[#F77F00] hover:bg-[#e07200] text-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.7} />
                      </button>
                      <span className="min-w-[18px] text-center text-[13.5px] font-extrabold text-[#1A1A2E] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDecrementItem(key)}
                        aria-label={
                          quantity === 1
                            ? `حذف ${item.sheetTitle ?? item.name}`
                            : `تقليل كمية ${item.sheetTitle ?? item.name}`
                        }
                        className="w-7 h-7 rounded-lg hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                      >
                        {quantity === 1 ? (
                          <Trash2 className="w-3.5 h-3.5" />
                        ) : (
                          <Minus className="w-3.5 h-3.5" strokeWidth={2.6} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
