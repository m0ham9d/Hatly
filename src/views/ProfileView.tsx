import { useState } from 'react';
import { Check, Copy, MapPin, Sparkles, User } from 'lucide-react';
import { ASWAN_DISTRICTS } from '../data/aswanData';
import {
  MAX_NAME_LENGTH,
  sanitizePhoneInput,
  sanitizeTextInput,
  validateProfileInput,
} from '../services/validation';
import type { UserProfile } from '../types/hatly';

interface ProfileViewProps {
  profile: UserProfile;
  address: string;
  onUpdateProfile: (profile: UserProfile) => void;
  onChangeAddress: (address: string) => void;
  onReplayIntro: () => void;
  hasCartItems: boolean;
}

export function ProfileView({
  profile,
  address,
  onUpdateProfile,
  onChangeAddress,
  onReplayIntro,
  hasCartItems,
}: ProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [savedToast, setSavedToast] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState(false);

  const handleSave = () => {
    const cleanedName = sanitizeTextInput(name, MAX_NAME_LENGTH).trim();
    const cleanedPhone = phone.trim();
    const validationErrors = validateProfileInput({ name: cleanedName, phone: cleanedPhone });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    onUpdateProfile({
      ...profile,
      name: cleanedName,
      phone: cleanedPhone,
      defaultDistrict: address,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div
      className={`min-h-screen w-full overflow-x-clip bg-[#FAFAFA] px-4 pt-6 ${
        hasCartItems ? 'pb-[160px]' : 'pb-[96px]'
      }`}
    >
      <h1 className="text-[22px] font-extrabold text-[#1A1A2E] mb-4">الحساب</h1>

      <div className="bg-[#1A1A2E] text-white rounded-[24px] p-4 flex items-center gap-3.5 shadow-md shadow-[#1A1A2E]/10">
        <div className="w-14 h-14 rounded-full bg-[#F77F00] text-white flex items-center justify-center shrink-0">
          <User className="w-7 h-7" />
        </div>
        <div className="min-w-0">
          <h2 className="text-[17px] font-extrabold truncate">{profile.name}</h2>
          <p className="text-[12.5px] text-white/75 truncate mt-0.5">{address}</p>
        </div>
      </div>

      <div className="mt-4 bg-orange-50 border border-orange-200/70 rounded-[20px] p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Sparkles className="w-5 h-5 text-[#F77F00] shrink-0" />
          <div className="min-w-0">
            <p className="text-[13px] font-extrabold text-[#1A1A2E]">كود خصم 30% متاح</p>
            <p className="text-[11.5px] text-[#6B7280]" dir="ltr">
              HATLY30
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (navigator.clipboard) navigator.clipboard.writeText('HATLY30').catch(() => {});
            setCopiedPromo(true);
            window.setTimeout(() => setCopiedPromo(false), 1600);
          }}
          className="h-9 px-3.5 rounded-xl bg-[#F77F00] text-white text-[12px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          {copiedPromo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedPromo ? 'تم النسخ' : 'نسخ'}</span>
        </button>
      </div>

      <section className="mt-4 bg-white rounded-[24px] p-4 border border-gray-100 space-y-3">
        <h3 className="text-[15px] font-extrabold text-[#1A1A2E]">البيانات الشخصية</h3>

        <div>
          <label htmlFor="profile-name" className="block text-[12px] font-bold text-[#6B7280] mb-1">
            الاسم
          </label>
          <input
            id="profile-name"
            type="text"
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={(e) => {
              setName(sanitizeTextInput(e.target.value, MAX_NAME_LENGTH));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            className={`w-full h-11 rounded-xl border px-3.5 text-[13.5px] focus:outline-none ${
              errors.name ? 'border-[#E63946]' : 'border-gray-200 focus:border-[#F77F00]'
            }`}
          />
          {errors.name ? (
            <p className="mt-1 text-[11.5px] font-bold text-[#E63946]">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="profile-phone" className="block text-[12px] font-bold text-[#6B7280] mb-1">
            رقم الموبايل
          </label>
          <input
            id="profile-phone"
            type="tel"
            dir="ltr"
            value={phone}
            onChange={(e) => {
              setPhone(sanitizePhoneInput(e.target.value));
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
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
          <label htmlFor="profile-district" className="block text-[12px] font-bold text-[#6B7280] mb-1">
            المنطقة الافتراضية
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#F77F00]" />
            <select
              id="profile-district"
              value={address}
              onChange={(e) => onChangeAddress(e.target.value)}
              className="w-full h-11 rounded-xl border border-gray-200 bg-white pr-9 pl-3 text-[13.5px] font-medium focus:outline-none focus:border-[#F77F00]"
            >
              {ASWAN_DISTRICTS.includes(address) ? null : (
                <option value={address}>{address}</option>
              )}
              {ASWAN_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full h-11 rounded-xl bg-[#1A1A2E] hover:bg-[#111827] text-white text-[13.5px] font-bold cursor-pointer transition-colors"
        >
          {savedToast ? 'تم حفظ التعديلات ✓' : 'حفظ البيانات'}
        </button>
      </section>

      <button
        type="button"
        onClick={onReplayIntro}
        className="mt-4 w-full h-12 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 text-[#1A1A2E] text-[13.5px] font-bold cursor-pointer transition-colors"
      >
        عرض شاشة البداية (Splash)
      </button>
    </div>
  );
}
