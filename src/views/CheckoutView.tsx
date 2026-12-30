import { useState, type FormEvent } from 'react';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { CheckoutAddressSheet } from '../components/CheckoutAddressSheet';
import { PaymentMethodList } from '../components/PaymentMethodList';
import { ASWAN_DISTRICTS } from '../data/aswanData';
import {
  calculateCartPricing,
  formatEGP,
  validateCheckoutForm,
} from '../services/hatlyLogic';
import type { CartState, CheckoutFormData, UserProfile } from '../types/hatly';

interface CheckoutViewProps {
  cart: CartState;
  profile: UserProfile;
  defaultAddress: string;
  deliveryTime: string;
  onBack: () => void;
  onSubmitOrder: (form: CheckoutFormData) => void;
}

export function CheckoutView({
  cart,
  profile,
  defaultAddress,
  deliveryTime,
  onBack,
  onSubmitOrder,
}: CheckoutViewProps) {
  const [form, setForm] = useState<CheckoutFormData>({
    recipientName: profile.name,
    phone: profile.phone,
    district: defaultAddress || ASWAN_DISTRICTS[0],
    addressLine: profile.addressLine || 'شارع كورنيش النيل، عمارة 14، الدور الثالث',
    landmark: profile.landmark || '',
    deliveryNote: cart.note,
    paymentMethod: 'instapay',
    walletNumber: '',
    instapayHandle: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [copiedKey, setCopiedKey] = useState<'vodafone' | 'instapay' | null>(null);
  const [addressSheetOpen, setAddressSheetOpen] = useState(false);

  const pricing = calculateCartPricing(cart);
  const shortDistrict = form.district.replace(/^أسوان\s*-\s*/, '');

  const handleCopy = (value: string, key: 'vodafone' | 'instapay') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (
        validationErrors.recipientName ||
        validationErrors.phone ||
        validationErrors.district ||
        validationErrors.addressLine
      ) {
        setAddressSheetOpen(true);
      }
      return;
    }
    setErrors({});
    onSubmitOrder(form);
  };

  const handleSaveAddress = () => {
    const addrErrors = validateCheckoutForm(form);
    if (
      addrErrors.recipientName ||
      addrErrors.phone ||
      addrErrors.district ||
      addrErrors.addressLine
    ) {
      setErrors(addrErrors);
      return;
    }
    setErrors({});
    setAddressSheetOpen(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="min-h-screen w-full overflow-x-clip bg-[#FAFAFA] pb-28 animate-hatly-rtl-enter"
    >
      <header className="sticky top-0 z-20 bg-[#FAFAFA]/95 backdrop-blur-sm px-4 h-[68px] flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="رجوع إلى السلة"
          className="w-10 h-10 rounded-full bg-white border border-gray-200/80 shadow-xs hover:bg-gray-50 flex items-center justify-center text-[#1A1A2E] cursor-pointer active:scale-95 transition-transform"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
        <h1 className="text-[19px] font-extrabold text-[#1A1A2E]">إتمام الطلب</h1>
        <div className="w-10" aria-hidden="true" />
      </header>

      <div className="px-4 pt-2 space-y-5">
        <section className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_6px_22px_-14px_rgba(26,26,46,0.12)] flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF3E0] text-[#F77F00] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 fill-[#F77F00]/20" strokeWidth={2.2} />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-[15px] font-extrabold text-[#1A1A2E] truncate">
              المنزل ({shortDistrict}، أسوان)
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#6B7280] line-clamp-1">
              {form.addressLine || 'اضغط تغيير لإضافة عنوانك'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAddressSheetOpen(true)}
            className="text-[13.5px] font-extrabold text-[#B45309] hover:text-[#F77F00] px-2 py-1 rounded-lg hover:bg-orange-50 cursor-pointer shrink-0 transition-colors"
          >
            تغيير
          </button>
        </section>

        <PaymentMethodList
          form={form}
          errors={errors}
          copiedKey={copiedKey}
          onCopy={handleCopy}
          onUpdateField={updateField}
        />

        <div className="flex justify-center pt-1">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200/80 shadow-2xs text-[12.5px]">
            <Clock className="w-4 h-4 text-[#F77F00]" strokeWidth={2.3} />
            <span className="text-[#6B7280] font-semibold">التوصيل المتوقع:</span>
            <span className="font-extrabold text-[#1A1A2E] tabular-nums">{deliveryTime}</span>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[393px] p-4 bg-white/95 backdrop-blur-md border-t border-gray-100/80 z-30">
        <button
          type="submit"
          className="w-full h-[54px] rounded-2xl bg-[#E63946] hover:bg-[#C92A37] active:scale-[0.98] text-white text-[16px] font-extrabold shadow-lg shadow-[#E63946]/30 cursor-pointer transition-all flex items-center justify-center gap-2 tabular-nums"
        >
          <span>تأكيد الطلب</span>
          <span aria-hidden="true" className="opacity-80">•</span>
          <span>{formatEGP(pricing.total)}</span>
        </button>
      </div>

      <CheckoutAddressSheet
        open={addressSheetOpen}
        form={form}
        errors={errors}
        onClose={() => setAddressSheetOpen(false)}
        onUpdateField={updateField}
        onSaveAddress={handleSaveAddress}
      />
    </form>
  );
}
