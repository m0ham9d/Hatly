import { ChevronDown } from 'lucide-react';
import { ASWAN_DISTRICTS } from '../data/aswanData';
import {
  MAX_ADDRESS_LENGTH,
  MAX_NAME_LENGTH,
  sanitizePhoneInput,
  sanitizeTextInput,
} from '../services/validation';
import type { CheckoutFormData } from '../types/hatly';
import { BottomSheet } from './BottomSheet';

interface CheckoutAddressSheetProps {
  open: boolean;
  form: CheckoutFormData;
  errors: Partial<Record<keyof CheckoutFormData, string>>;
  onClose: () => void;
  onUpdateField: <K extends keyof CheckoutFormData>(key: K, value: CheckoutFormData[K]) => void;
  onSaveAddress: () => void;
}

export function CheckoutAddressSheet({
  open,
  form,
  errors,
  onClose,
  onUpdateField,
  onSaveAddress,
}: CheckoutAddressSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title="تعديل بيانات وعنوان التوصيل">
      <div className="space-y-3.5">
        <div>
          <label htmlFor="checkout-name" className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1">
            الاسم الكامل
          </label>
          <input
            id="checkout-name"
            type="text"
            maxLength={MAX_NAME_LENGTH}
            value={form.recipientName}
            onChange={(e) =>
              onUpdateField('recipientName', sanitizeTextInput(e.target.value, MAX_NAME_LENGTH))
            }
            placeholder="مثال: محمد مجدي"
            className={`w-full h-11 rounded-xl border px-3.5 text-[13.5px] focus:outline-none ${
              errors.recipientName ? 'border-[#E63946]' : 'border-gray-200 focus:border-[#F77F00]'
            }`}
          />
          {errors.recipientName ? (
            <p className="mt-1 text-[11.5px] font-bold text-[#E63946]">{errors.recipientName}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="checkout-phone" className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1">
            رقم الموبايل
          </label>
          <input
            id="checkout-phone"
            type="tel"
            dir="ltr"
            value={form.phone}
            onChange={(e) => onUpdateField('phone', sanitizePhoneInput(e.target.value))}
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
          <label htmlFor="checkout-district" className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1">
            المنطقة في أسوان
          </label>
          <div className="relative">
            <select
              id="checkout-district"
              value={form.district}
              onChange={(e) => onUpdateField('district', e.target.value)}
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
          <label htmlFor="checkout-address" className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1">
            الشارع / رقم العمارة / الدور
          </label>
          <input
            id="checkout-address"
            type="text"
            maxLength={MAX_ADDRESS_LENGTH}
            value={form.addressLine}
            onChange={(e) =>
              onUpdateField('addressLine', sanitizeTextInput(e.target.value, MAX_ADDRESS_LENGTH))
            }
            placeholder="شارع كورنيش النيل، عمارة 14، الدور الثالث"
            className={`w-full h-11 rounded-xl border px-3.5 text-[13.5px] focus:outline-none ${
              errors.addressLine ? 'border-[#E63946]' : 'border-gray-200 focus:border-[#F77F00]'
            }`}
          />
          {errors.addressLine ? (
            <p className="mt-1 text-[11.5px] font-bold text-[#E63946]">{errors.addressLine}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="checkout-landmark" className="block text-[12.5px] font-bold text-[#1A1A2E] mb-1">
            علامة مميزة (اختياري)
          </label>
          <input
            id="checkout-landmark"
            type="text"
            maxLength={120}
            value={form.landmark}
            onChange={(e) => onUpdateField('landmark', sanitizeTextInput(e.target.value, 120))}
            placeholder="مثال: بجوار صيدلية الجزيرة"
            className="w-full h-11 rounded-xl border border-gray-200 px-3.5 text-[13.5px] focus:outline-none focus:border-[#F77F00]"
          />
        </div>

        <button
          type="button"
          onClick={onSaveAddress}
          className="w-full h-12 rounded-2xl bg-[#1A1A2E] hover:bg-[#111827] text-white text-[14.5px] font-bold cursor-pointer mt-1"
        >
          حفظ العنوان
        </button>
      </div>
    </BottomSheet>
  );
}
