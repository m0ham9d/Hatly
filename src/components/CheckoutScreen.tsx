import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  MapPin,
} from 'lucide-react';
import { ASWAN_DISTRICTS, HATLY_MERCHANT_INFO } from '../data/aswanData';
import type {
  CartState,
  CheckoutFormData,
  PaymentMethod,
  UserProfile,
} from '../types/hatly';
import {
  calculateCartPricing,
  formatEGP,
  validateCheckoutForm,
} from '../utils/hatlyLogic';
import { BottomSheet } from './BottomSheet';

interface CheckoutScreenProps {
  cart: CartState;
  profile: UserProfile;
  defaultAddress: string;
  deliveryTime: string;
  onBack: () => void;
  onSubmitOrder: (form: CheckoutFormData) => void;
}

function InstaPayBadge() {
  return (
    <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100/80 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
        <path d="M14 3L22 11L14 19L6 11L14 3Z" stroke="#6D28D9" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M14 9L22 17L14 25L6 17L14 9Z" stroke="#F77F00" strokeWidth="2.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function VodafoneCashBadge() {
  return (
    <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-100/80 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="9.5" fill="#E60000" />
        <circle cx="14.5" cy="14.5" r="4.2" fill="white" />
        <path d="M15 6.5C12.2 6.8 10.6 9 10.6 11.4C10.6 11.8 10.7 12.1 10.8 12.4C11.4 10.6 12.9 9.5 14.9 9.5H15.5V6.5H15Z" fill="white" />
      </svg>
    </div>
  );
}

function MeezaBadge() {
  return (
    <div className="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-100/80 flex items-center justify-center shrink-0 text-[#5B21B6]">
      <CreditCard className="w-5 h-5" strokeWidth={2.2} />
    </div>
  );
}

function CashBadge() {
  return (
    <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100/80 flex items-center justify-center shrink-0 text-emerald-600">
      <Banknote className="w-5 h-5" strokeWidth={2.2} />
    </div>
  );
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'instapay',
    title: 'إنستاباي (InstaPay)',
    subtitle: 'تحويل لحظي لحساب المطعم',
  },
  {
    id: 'vodafone_cash',
    title: 'فودافون كاش ومحافظ إلكترونية',
    subtitle: 'فودافون، أورانج، اتصالات، وي',
  },
  {
    id: 'meeza',
    title: 'بطاقة ميزة (Meeza)',
    subtitle: 'الدفع الإلكتروني بالبطاقة ميزة',
  },
  {
    id: 'cash',
    title: 'كاش عند الاستلام',
    subtitle: 'الدفع نقداً للطيار',
  },
];

export function CheckoutScreen({
  cart,
  profile,
  defaultAddress,
  deliveryTime,
  onBack,
  onSubmitOrder,
}: CheckoutScreenProps) {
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

  const handleCopy = (value: string, key: 'vodafone' | 'instapay') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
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

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const shortDistrict = form.district.replace(/^أسوان\s*-\s*/, '');

  const renderBadge = (id: PaymentMethod) => {
    switch (id) {
      case 'instapay':
        return <InstaPayBadge />;
      case 'vodafone_cash':
        return <VodafoneCashBadge />;
      case 'meeza':
        return <MeezaBadge />;
      case 'cash':
        return <CashBadge />;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="min-h-screen w-full bg-[#FAFAFA] pb-28 animate-hatly-rtl-enter"
    >
      {/* Header matching Figma Checkout Screen */}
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
        {/* Delivery Address Summary Card matching Figma */}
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

        {/* Payment Method Selector matching Figma */}
        <section className="space-y-3">
          <h2 className="text-[17px] font-extrabold text-[#1A1A2E] px-1">طريقة الدفع</h2>

          <div className="space-y-3" role="radiogroup" aria-label="طريقة الدفع">
            {PAYMENT_OPTIONS.map(({ id, title, subtitle }) => {
              const selected = form.paymentMethod === id;
              return (
                <div key={id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => updateField('paymentMethod', id)}
                    className={`w-full flex items-center gap-3 p-4 rounded-[22px] border-[1.5px] text-right transition-all cursor-pointer shadow-[0_6px_20px_-15px_rgba(26,26,46,0.12)] ${
                      selected
                        ? 'border-[#F77F00] bg-white ring-1 ring-[#F77F00]/20'
                        : 'border-gray-100 bg-white hover:border-gray-200'
                    }`}
                  >
                    {renderBadge(id)}

                    <div className="flex-1 min-w-0">
                      <p className="text-[14.5px] font-extrabold text-[#1A1A2E] leading-snug">
                        {title}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#6B7280]">{subtitle}</p>
                    </div>

                    {/* Orange radio indicator matching Figma */}
                    <span
                      className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        selected ? 'border-[#F77F00] bg-[#F77F00]' : 'border-gray-200 bg-white'
                      }`}
                    >
                      {selected ? (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      ) : null}
                    </span>
                  </button>

                  {selected && id === 'instapay' ? (
                    <div className="mt-2 p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-2.5 text-[12.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[#6B7280] font-medium">عنوان إنستاباي هاتلي:</p>
                          <p className="font-extrabold text-[#1A1A2E] truncate" dir="ltr">
                            {HATLY_MERCHANT_INFO.instapayHandle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(HATLY_MERCHANT_INFO.instapayHandle, 'instapay')
                          }
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-white border border-indigo-200 text-[#1A1A2E] font-bold text-[11.5px] shrink-0 cursor-pointer"
                        >
                          {copiedKey === 'instapay' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              تم النسخ
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              نسخ
                            </>
                          )}
                        </button>
                      </div>
                      <input
                        type="text"
                        dir="ltr"
                        value={form.instapayHandle}
                        onChange={(e) => updateField('instapayHandle', e.target.value)}
                        placeholder="user@instapay (اختياري لتسريع التأكيد)"
                        className="w-full h-10 rounded-xl border border-indigo-200 bg-white px-3 text-[12.5px] text-left focus:outline-none focus:border-[#F77F00]"
                      />
                    </div>
                  ) : null}

                  {selected && id === 'vodafone_cash' ? (
                    <div className="mt-2 p-3.5 rounded-2xl bg-red-50/60 border border-red-100 space-y-2.5 text-[12.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[#6B7280] font-medium">حوّل على رقم فودافون كاش:</p>
                          <p className="font-extrabold text-[#1A1A2E] tabular-nums" dir="ltr">
                            {HATLY_MERCHANT_INFO.vodafoneCashNumber}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              HATLY_MERCHANT_INFO.vodafoneCashNumber.replace(/\s+/g, ''),
                              'vodafone'
                            )
                          }
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-white border border-red-200 text-[#E63946] font-bold text-[11.5px] cursor-pointer"
                        >
                          {copiedKey === 'vodafone' ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              تم النسخ
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              نسخ
                            </>
                          )}
                        </button>
                      </div>
                      <input
                        type="tel"
                        dir="ltr"
                        value={form.walletNumber}
                        onChange={(e) => updateField('walletNumber', e.target.value)}
                        placeholder="رقم المحفظة المحوّل منها (اختياري)"
                        className="w-full h-10 rounded-xl border border-red-200 bg-white px-3 text-[12.5px] text-right focus:outline-none focus:border-[#E63946]"
                      />
                      {errors.walletNumber ? (
                        <p className="text-[11px] font-bold text-[#E63946]">
                          {errors.walletNumber}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {selected && id === 'meeza' ? (
                    <div className="mt-2 p-3 rounded-2xl bg-purple-50/60 border border-purple-100 text-[12px] font-semibold text-[#5B21B6]">
                      سيتم الدفع بأمان عبر بطاقة ميزة عند تأكيد الطلب أو على ماكينة الدفع مع الطيار.
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Estimated Delivery Pill matching Figma */}
        <div className="flex justify-center pt-1">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200/80 shadow-2xs text-[12.5px]">
            <Clock className="w-4 h-4 text-[#F77F00]" strokeWidth={2.3} />
            <span className="text-[#6B7280] font-semibold">التوصيل المتوقع:</span>
            <span className="font-extrabold text-[#1A1A2E] tabular-nums">{deliveryTime}</span>
          </div>
        </div>
      </div>

      {/* Sticky Confirm CTA matching Figma */}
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

      {/* Address Edit Bottom Sheet triggered by "تغيير" */}
      <BottomSheet
        open={addressSheetOpen}
        onClose={() => setAddressSheetOpen(false)}
        title="تعديل بيانات وعنوان التوصيل"
      >
        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="checkout-name"
              className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1"
            >
              الاسم الكامل
            </label>
            <input
              id="checkout-name"
              type="text"
              value={form.recipientName}
              onChange={(e) => updateField('recipientName', e.target.value)}
              placeholder="مثال: محمد مجدي"
              className={`w-full h-11 rounded-xl border px-3.5 text-[13.5px] focus:outline-none ${
                errors.recipientName
                  ? 'border-[#E63946]'
                  : 'border-gray-200 focus:border-[#F77F00]'
              }`}
            />
            {errors.recipientName ? (
              <p className="mt-1 text-[11.5px] font-bold text-[#E63946]">
                {errors.recipientName}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1"
            >
              رقم الموبايل
            </label>
            <input
              id="checkout-phone"
              type="tel"
              dir="ltr"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="01012345678"
              className={`w-full h-11 rounded-xl border px-3.5 text-[13.5px] text-right focus:outline-none ${
                errors.phone ? 'border-[#E63946]' : 'border-gray-200 focus:border-[#F77F00]'
              }`}
            />
            {errors.phone ? (
              <p className="mt-1 text-[11.5px] font-bold text-[#E63946]">{errors.phone}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="checkout-district"
              className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1"
            >
              المنطقة في أسوان
            </label>
            <div className="relative">
              <select
                id="checkout-district"
                value={form.district}
                onChange={(e) => updateField('district', e.target.value)}
                className="w-full h-11 appearance-none rounded-xl border border-gray-200 bg-white pr-3.5 pl-9 text-[13.5px] font-medium focus:outline-none focus:border-[#F77F00]"
              >
                {ASWAN_DISTRICTS.includes(form.district) ? null : (
                  <option value={form.district}>{form.district}</option>
                )}
                {ASWAN_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-address"
              className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1"
            >
              الشارع / رقم العمارة / الدور
            </label>
            <input
              id="checkout-address"
              type="text"
              value={form.addressLine}
              onChange={(e) => updateField('addressLine', e.target.value)}
              placeholder="شارع كورنيش النيل، عمارة 14، الدور الثالث"
              className={`w-full h-11 rounded-xl border px-3.5 text-[13.5px] focus:outline-none ${
                errors.addressLine
                  ? 'border-[#E63946]'
                  : 'border-gray-200 focus:border-[#F77F00]'
              }`}
            />
            {errors.addressLine ? (
              <p className="mt-1 text-[11.5px] font-bold text-[#E63946]">
                {errors.addressLine}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="checkout-landmark"
              className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1"
            >
              علامة مميزة (اختياري)
            </label>
            <input
              id="checkout-landmark"
              type="text"
              value={form.landmark}
              onChange={(e) => updateField('landmark', e.target.value)}
              placeholder="مثال: بجوار صيدلية الجزيرة"
              className="w-full h-11 rounded-xl border border-gray-200 px-3.5 text-[13.5px] focus:outline-none focus:border-[#F77F00]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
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
            }}
            className="w-full h-12 rounded-2xl bg-[#1A1A2E] hover:bg-[#111827] text-white text-[14.5px] font-bold cursor-pointer mt-1"
          >
            حفظ العنوان
          </button>
        </div>
      </BottomSheet>
    </form>
  );
}
