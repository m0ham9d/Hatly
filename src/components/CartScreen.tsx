import { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  Clock,
  MapPin,
  Minus,
  Pencil,
  Plus,
  PlusCircle,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { ASWAN_DISTRICTS } from '../data/aswanData';
import type {
  CartItem,
  CartState,
  ItemAddon,
  ItemVariant,
  MenuItem,
} from '../types/hatly';
import {
  calculateCartPricing,
  formatCartLineSummary,
  formatEGP,
  validatePromoCode,
} from '../utils/hatlyLogic';
import { BottomSheet } from './BottomSheet';
import { FoodVisual } from './FoodVisual';
import { ItemDetailsSheet } from './ItemDetailsSheet';

interface CartScreenProps {
  cart: CartState;
  address: string;
  deliveryTime: string;
  onBack: () => void;
  onChangeAddress: (nextAddress: string) => void;
  onAddMoreItems: () => void;
  onBrowseRestaurants: () => void;
  onIncrementItem: (lineId: string) => void;
  onDecrementItem: (lineId: string) => void;
  onUpdateCartLine: (
    oldLineId: string,
    item: MenuItem,
    selection: {
      variant?: ItemVariant;
      addons: ItemAddon[];
      quantity: number;
      itemNote: string;
    }
  ) => void;
  onApplyPromo: (code: string | null) => void;
  onChangeNote: (note: string) => void;
  onProceedToCheckout: () => void;
}

export function CartScreen({
  cart,
  address,
  deliveryTime,
  onBack,
  onChangeAddress,
  onAddMoreItems,
  onBrowseRestaurants,
  onIncrementItem,
  onDecrementItem,
  onUpdateCartLine,
  onApplyPromo,
  onChangeNote,
  onProceedToCheckout,
}: CartScreenProps) {
  const [promoInput, setPromoInput] = useState(cart.promoCode ?? '');
  const [promoFeedback, setPromoFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(
    cart.promoCode
      ? { type: 'success', message: `تم تطبيق الكود ${cart.promoCode} (خصم 30%)` }
      : null
  );
  const [addressSheetOpen, setAddressSheetOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CartItem | null>(null);

  const pricing = calculateCartPricing(cart);

  const handleApplyPromo = (rawCode?: string) => {
    const codeToCheck = rawCode ?? promoInput;
    const result = validatePromoCode(codeToCheck);
    if (result.valid) {
      setPromoInput(result.normalized);
      onApplyPromo(result.normalized);
      setPromoFeedback({ type: 'success', message: result.message });
    } else {
      setPromoFeedback({ type: 'error', message: result.message });
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen w-full bg-[#FAFAFA] flex flex-col animate-hatly-rtl-enter">
        <header className="sticky top-0 z-20 bg-[#FAFAFA]/95 backdrop-blur-sm px-4 h-[68px] flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="رجوع"
            className="w-10 h-10 rounded-full bg-white border border-gray-200/80 shadow-xs flex items-center justify-center text-[#1A1A2E] cursor-pointer active:scale-95 transition-transform"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <h1 className="text-[19px] font-extrabold text-[#1A1A2E]">سلة طلباتك</h1>
          <div className="w-10" aria-hidden="true" />
        </header>

        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="w-20 h-20 rounded-3xl bg-orange-50 text-[#F77F00] flex items-center justify-center mb-4">
            <ShoppingBag className="w-10 h-10" strokeWidth={1.8} />
          </div>
          <h2 className="text-[19px] font-extrabold text-[#1A1A2E]">سلتك فاضية حالياً</h2>
          <p className="mt-1.5 text-[14px] text-[#6B7280] max-w-[260px]">
            اختار أكلتك المفضلة من مطاعم أسوان بنفس سعر المنيو الحقيقي
          </p>
          <button
            type="button"
            onClick={onBrowseRestaurants}
            className="mt-6 h-12 px-7 rounded-2xl bg-[#E63946] hover:bg-[#C92A37] text-white text-[14.5px] font-bold shadow-md shadow-[#E63946]/25 cursor-pointer"
          >
            تصفح المطاعم
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#FAFAFA] pb-28 animate-hatly-rtl-enter">
      {/* Header matching Figma Cart Screen */}
      <header className="sticky top-0 z-20 bg-[#FAFAFA]/95 backdrop-blur-sm px-4 h-[68px] flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="رجوع"
          className="w-10 h-10 rounded-full bg-white border border-gray-200/80 shadow-xs hover:bg-gray-50 flex items-center justify-center text-[#1A1A2E] cursor-pointer active:scale-95 transition-transform shrink-0"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
        <h1 className="text-[19px] font-extrabold text-[#1A1A2E]">سلة طلباتك</h1>
        <div className="w-10 shrink-0" aria-hidden="true" />
      </header>

      <div className="px-4 pt-1 space-y-4">
        {/* Card 1: Delivery Address & ETA matching Figma */}
        <section className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)]">
          <button
            type="button"
            onClick={() => setAddressSheetOpen(true)}
            className="w-full flex items-center justify-between gap-3 text-right cursor-pointer group"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-full bg-[#FFF3E0] text-[#F77F00] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" strokeWidth={2.2} />
              </span>
              <span className="text-[14.5px] font-extrabold text-[#1A1A2E] truncate">
                التوصيل إلى: {address}
              </span>
            </span>
            <ChevronLeft className="w-5 h-5 text-[#6B7280] group-hover:text-[#1A1A2E] shrink-0 transition-colors" />
          </button>

          <div className="mt-3.5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3E0] text-[#C86400] text-[11.5px] font-bold">
              <Clock className="w-3.5 h-3.5" strokeWidth={2.4} />
              <span className="tabular-nums">التوصيل في خلال {deliveryTime}</span>
            </span>
            <span className="text-[11.5px] font-medium text-[#6B7280]">
              دفع عند الاستلام أو أونلاين
            </span>
          </div>
        </section>

        {/* Card 2: Restaurant & Items matching Figma */}
        <section
          aria-label="الأصناف المضافة"
          className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)]"
        >
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-gray-100">
            <div className="flex items-center gap-2 min-w-0">
              <Store className="w-5 h-5 text-[#B45309] shrink-0" strokeWidth={2.1} />
              <h2 className="text-[16px] font-extrabold text-[#1A1A2E] truncate">
                {cart.restaurantName ?? 'المطعم'}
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
            {cart.items.map((entry) => {
              const { item, quantity, itemNote } = entry;
              const unitPrice = entry.unitPrice ?? item.price;
              const key = entry.lineId || item.id;
              const summary = formatCartLineSummary(entry);

              return (
                <div key={key} className="pt-4 pb-3 first:pt-4 last:pb-1">
                  <div className="flex items-start gap-3">
                    {/* Thumbnail on right (start in RTL) */}
                    <div className="w-[74px] h-[74px] rounded-[16px] overflow-hidden shrink-0 bg-gray-100">
                      <FoodVisual
                        src={item.image}
                        alt={item.sheetTitle ?? item.name}
                        iconTheme={item.iconTheme}
                        className="w-full h-full"
                      />
                    </div>

                    {/* Title, option summary, price & controls */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[15px] font-extrabold text-[#1A1A2E] leading-snug line-clamp-1">
                        {item.sheetTitle ?? item.name}
                      </h3>
                      {summary ? (
                        <p className="mt-0.5 text-[12px] text-[#6B7280] line-clamp-1">
                          {summary}
                        </p>
                      ) : null}
                      {itemNote ? (
                        <p className="mt-0.5 text-[11px] text-[#6B7280] italic line-clamp-1">
                          ملاحظة: {itemNote}
                        </p>
                      ) : null}

                      {/* Bottom row: price + edit on start, orange stepper pill on end */}
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[15px] font-black text-[#1A1A2E] tabular-nums whitespace-nowrap">
                            {formatEGP(unitPrice * quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingEntry(entry)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6B7280] hover:text-[#F77F00] cursor-pointer transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>تعديل</span>
                          </button>
                        </div>

                        {/* Stepper pill: orange square +, count, Trash/Minus */}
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

        {/* Card 3: Notes & Promo Code matching Figma */}
        <section className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)] space-y-3">
          <input
            type="text"
            id="cart-note"
            value={cart.note}
            onChange={(e) => onChangeNote(e.target.value)}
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
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="عندك كود خصم؟"
                aria-label="كود الخصم"
                className={`w-full h-12 rounded-2xl border border-gray-200 bg-[#FAFAFA]/70 px-4 text-[13.5px] text-[#1A1A2E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#F77F00] transition-colors ${
                  promoInput ? 'text-left uppercase font-bold' : 'text-right'
                }`}
              />
              {cart.promoCode ? (
                <button
                  type="button"
                  onClick={() => {
                    onApplyPromo(null);
                    setPromoInput('');
                    setPromoFeedback(null);
                  }}
                  aria-label="إزالة كود الخصم"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-200/80 text-[#6B7280] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => handleApplyPromo()}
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
          ) : !cart.promoCode ? (
            <button
              type="button"
              onClick={() => handleApplyPromo('HATLY30')}
              className="text-[11.5px] font-bold text-[#F77F00] hover:underline px-1 cursor-pointer"
            >
              جرّب كود الخصم <span dir="ltr">HATLY30</span> لخصم 30%
            </button>
          ) : null}
        </section>

        {/* Card 4: Bill Summary matching Figma ("ملخص الحساب") */}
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
              <span>خصم كود {cart.promoCode} (30%)</span>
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
      </div>

      {/* Sticky Red Bottom Checkout CTA matching Figma */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[393px] p-4 bg-white/95 backdrop-blur-md border-t border-gray-100/80 z-30">
        <button
          type="button"
          onClick={onProceedToCheckout}
          className="w-full h-[54px] rounded-2xl bg-[#E63946] hover:bg-[#C92A37] active:scale-[0.98] text-white px-5 shadow-lg shadow-[#E63946]/30 flex items-center justify-center gap-2 text-[16px] font-extrabold cursor-pointer transition-all tabular-nums"
        >
          <span>متابعة للدفع</span>
          <span aria-hidden="true" className="opacity-80">•</span>
          <span>{formatEGP(pricing.total)}</span>
        </button>
      </div>

      {/* Address Picker Sheet */}
      <BottomSheet
        open={addressSheetOpen}
        onClose={() => setAddressSheetOpen(false)}
        title="اختر منطقة التوصيل في أسوان"
      >
        <div className="space-y-2">
          {ASWAN_DISTRICTS.map((district) => {
            const active = address === district;
            return (
              <button
                key={district}
                type="button"
                onClick={() => {
                  onChangeAddress(district);
                  setAddressSheetOpen(false);
                }}
                className={`w-full h-12 px-4 rounded-2xl flex items-center justify-between text-right text-[14px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFF3E0] text-[#B45309] border border-[#F77F00]'
                    : 'bg-gray-50 text-[#1A1A2E] hover:bg-gray-100 border border-transparent'
                }`}
              >
                <span>{district}</span>
                {active ? <MapPin className="w-4 h-4 text-[#F77F00]" /> : null}
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Edit Item Sheet triggered from "تعديل" */}
      <ItemDetailsSheet
        item={editingEntry?.item ?? null}
        initialSelection={
          editingEntry
            ? {
                variantId: editingEntry.selectedVariant?.id,
                addonIds: editingEntry.selectedAddons?.map((a) => a.id) ?? [],
                quantity: editingEntry.quantity,
                itemNote: editingEntry.itemNote ?? '',
              }
            : undefined
        }
        submitLabel="حفظ التعديل"
        onClose={() => setEditingEntry(null)}
        onConfirmAdd={(selection) => {
          if (editingEntry) {
            onUpdateCartLine(editingEntry.lineId || editingEntry.item.id, editingEntry.item, selection);
          }
          setEditingEntry(null);
        }}
      />
    </div>
  );
}
