import { Banknote, Check, Copy, CreditCard } from 'lucide-react';
import { HATLY_MERCHANT_INFO } from '../data/aswanData';
import { sanitizePhoneInput, sanitizeTextInput } from '../services/validation';
import type { CheckoutFormData, PaymentMethod } from '../types/hatly';

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
}> = [
  { id: 'instapay', title: 'إنستاباي (InstaPay)', subtitle: 'تحويل لحظي لحساب المطعم' },
  {
    id: 'vodafone_cash',
    title: 'فودافون كاش ومحافظ إلكترونية',
    subtitle: 'فودافون، أورانج، اتصالات، وي',
  },
  { id: 'meeza', title: 'بطاقة ميزة (Meeza)', subtitle: 'الدفع الإلكتروني بالبطاقة ميزة' },
  { id: 'cash', title: 'كاش عند الاستلام', subtitle: 'الدفع نقداً للطيار' },
];

function renderPaymentBadge(id: PaymentMethod) {
  switch (id) {
    case 'instapay':
      return (
        <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100/80 flex items-center justify-center shrink-0">
          <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
            <path d="M14 3L22 11L14 19L6 11L14 3Z" stroke="#6D28D9" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M14 9L22 17L14 25L6 17L14 9Z" stroke="#F77F00" strokeWidth="2.4" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case 'vodafone_cash':
      return (
        <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-100/80 flex items-center justify-center shrink-0">
          <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="9.5" fill="#E60000" />
            <circle cx="14.5" cy="14.5" r="4.2" fill="white" />
            <path d="M15 6.5C12.2 6.8 10.6 9 10.6 11.4C10.6 11.8 10.7 12.1 10.8 12.4C11.4 10.6 12.9 9.5 14.9 9.5H15.5V6.5H15Z" fill="white" />
          </svg>
        </div>
      );
    case 'meeza':
      return (
        <div className="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-100/80 flex items-center justify-center shrink-0 text-[#5B21B6]">
          <CreditCard className="w-5 h-5" strokeWidth={2.2} />
        </div>
      );
    case 'cash':
      return (
        <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100/80 flex items-center justify-center shrink-0 text-emerald-600">
          <Banknote className="w-5 h-5" strokeWidth={2.2} />
        </div>
      );
  }
}

interface PaymentMethodListProps {
  form: CheckoutFormData;
  errors: Partial<Record<keyof CheckoutFormData, string>>;
  copiedKey: 'vodafone' | 'instapay' | null;
  onCopy: (value: string, key: 'vodafone' | 'instapay') => void;
  onUpdateField: <K extends keyof CheckoutFormData>(key: K, value: CheckoutFormData[K]) => void;
}

export function PaymentMethodList({
  form,
  errors,
  copiedKey,
  onCopy,
  onUpdateField,
}: PaymentMethodListProps) {
  return (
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
                onClick={() => onUpdateField('paymentMethod', id)}
                className={`w-full flex items-center gap-3 p-4 rounded-[22px] border-[1.5px] text-right transition-all cursor-pointer shadow-[0_6px_20px_-15px_rgba(26,26,46,0.12)] ${
                  selected
                    ? 'border-[#F77F00] bg-white ring-1 ring-[#F77F00]/20'
                    : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                {renderPaymentBadge(id)}
                <div className="flex-1 min-w-0">
                  <p className="text-[14.5px] font-extrabold text-[#1A1A2E] leading-snug">{title}</p>
                  <p className="mt-0.5 text-[12px] text-[#6B7280]">{subtitle}</p>
                </div>
                <span
                  className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    selected ? 'border-[#F77F00] bg-[#F77F00]' : 'border-gray-200 bg-white'
                  }`}
                >
                  {selected ? <span className="w-2 h-2 rounded-full bg-white" /> : null}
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
                      onClick={() => onCopy(HATLY_MERCHANT_INFO.instapayHandle, 'instapay')}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-white border border-indigo-200 text-[#1A1A2E] font-bold text-[11.5px] shrink-0 cursor-pointer"
                    >
                      {copiedKey === 'instapay' ? (
                        <><Check className="w-3.5 h-3.5 text-emerald-600" /> تم النسخ</>
                      ) : (
                        <><Copy className="w-3.5 h-3.5" /> نسخ</>
                      )}
                    </button>
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={64}
                    value={form.instapayHandle}
                    onChange={(e) => onUpdateField('instapayHandle', sanitizeTextInput(e.target.value, 64))}
                    placeholder="user@instapay (اختياري لتسريع التأكيد)"
                    className="w-full h-10 rounded-xl border border-indigo-200 bg-white px-3 text-[12.5px] text-left focus:outline-none focus:border-[#F77F00]"
                  />
                  {errors.instapayHandle ? (
                    <p className="text-[11px] font-bold text-[#E63946]">{errors.instapayHandle}</p>
                  ) : null}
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
                        onCopy(HATLY_MERCHANT_INFO.vodafoneCashNumber.replace(/\s+/g, ''), 'vodafone')
                      }
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-white border border-red-200 text-[#E63946] font-bold text-[11.5px] cursor-pointer"
                    >
                      {copiedKey === 'vodafone' ? (
                        <><Check className="w-3.5 h-3.5" /> تم النسخ</>
                      ) : (
                        <><Copy className="w-3.5 h-3.5" /> نسخ</>
                      )}
                    </button>
                  </div>
                  <input
                    type="tel"
                    dir="ltr"
                    value={form.walletNumber}
                    onChange={(e) => onUpdateField('walletNumber', sanitizePhoneInput(e.target.value))}
                    placeholder="رقم المحفظة المحوّل منها (اختياري)"
                    className="w-full h-10 rounded-xl border border-red-200 bg-white px-3 text-[12.5px] text-right focus:outline-none focus:border-[#E63946]"
                  />
                  {errors.walletNumber ? (
                    <p className="text-[11px] font-bold text-[#E63946]">{errors.walletNumber}</p>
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
  );
}
