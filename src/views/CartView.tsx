import { useState } from 'react';
import { ArrowRight, ChevronLeft, Clock, MapPin, ShoppingBag } from 'lucide-react';
import { BottomSheet } from '../components/BottomSheet';
import { CartItemsCard } from '../components/CartItemsCard';
import { CartSummaryCard } from '../components/CartSummaryCard';
import { EmptyState } from '../components/EmptyState';
import { ItemDetailsSheet } from '../components/ItemDetailsSheet';
import { ASWAN_DISTRICTS } from '../data/aswanData';
import {
  calculateCartPricing,
  formatEGP,
  validatePromoCode,
} from '../services/hatlyLogic';
import type { CartItem, CartState, ItemAddon, ItemVariant, MenuItem } from '../types/hatly';

interface CartViewProps {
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

export function CartView({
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
}: CartViewProps) {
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
      <div className="min-h-screen w-full overflow-x-clip bg-[#FAFAFA] flex flex-col animate-hatly-rtl-enter">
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

        <div className="flex-1 flex items-center justify-center px-4">
          <EmptyState
            Icon={ShoppingBag}
            tone="red"
            title="سلتك فاضية حالياً"
            description="اختار أكلتك المفضلة من مطاعم أسوان بنفس سعر المنيو الحقيقي"
            actionLabel="تصفح المطاعم"
            onAction={onBrowseRestaurants}
            compact
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FAFAFA] pb-28 animate-hatly-rtl-enter">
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

        <CartItemsCard
          restaurantName={cart.restaurantName}
          items={cart.items}
          onAddMoreItems={onAddMoreItems}
          onEditItem={setEditingEntry}
          onIncrementItem={onIncrementItem}
          onDecrementItem={onDecrementItem}
        />

        <CartSummaryCard
          note={cart.note}
          promoCode={cart.promoCode}
          promoInput={promoInput}
          promoFeedback={promoFeedback}
          pricing={pricing}
          onChangeNote={onChangeNote}
          onChangePromoInput={setPromoInput}
          onApplyPromo={handleApplyPromo}
          onClearPromo={() => {
            onApplyPromo(null);
            setPromoInput('');
            setPromoFeedback(null);
          }}
        />
      </div>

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
