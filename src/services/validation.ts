import type { CheckoutFormData, UserProfile } from '../types/hatly';

export const MAX_SEARCH_LENGTH = 80;
export const MAX_NOTE_LENGTH = 200;
export const MAX_NAME_LENGTH = 60;
export const MAX_ADDRESS_LENGTH = 160;
export const MAX_PROMO_LENGTH = 24;
export const MAX_DISTRICT_LENGTH = 60;

/**
 * Strips control characters, angle brackets, and collapses unsafe sequences
 * before storing or rendering user-entered text.
 */
export function sanitizeTextInput(raw: string, maxLength = MAX_ADDRESS_LENGTH): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .slice(0, maxLength);
}

/**
 * Sanitizes live search bar input while allowing natural Arabic & Latin spacing.
 */
export function sanitizeSearchQuery(raw: string): string {
  return sanitizeTextInput(raw, MAX_SEARCH_LENGTH).replace(/\s{2,}/g, ' ');
}

/**
 * Keeps only digits, plus, spaces, and hyphens for Egyptian phone inputs.
 */
export function sanitizePhoneInput(raw: string): string {
  return raw.replace(/[^\d+\s-]/g, '').slice(0, 16);
}

export function normalizeEgyptianPhone(raw: string): string {
  const cleaned = raw.replace(/[\s-]/g, '');
  if (cleaned.startsWith('+20')) return `0${cleaned.slice(3)}`;
  if (cleaned.startsWith('0020')) return `0${cleaned.slice(4)}`;
  return cleaned;
}

export function isValidEgyptianPhone(raw: string): boolean {
  const normalized = normalizeEgyptianPhone(raw);
  return /^01[0125]\d{8}$/.test(normalized);
}

/**
 * Sanitizes promo codes to uppercase alphanumeric/dash/underscore characters only.
 */
export function sanitizePromoInput(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toUpperCase()
    .slice(0, MAX_PROMO_LENGTH);
}

/**
 * Validates that an image URL is a safe relative asset path or HTTP(S) URL.
 */
export function isSafeImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Validates a custom Aswan district/address string entered from the location sheet.
 */
export function validateCustomDistrict(raw: string): {
  valid: boolean;
  value: string;
  error?: string;
} {
  const cleaned = sanitizeTextInput(raw, MAX_DISTRICT_LENGTH).trim();
  if (!cleaned || cleaned.length < 3) {
    return {
      valid: false,
      value: '',
      error: 'اكتب اسم المنطقة أو الشارع (3 حروف على الأقل)',
    };
  }
  const value = cleaned.startsWith('أسوان') ? cleaned : `أسوان - ${cleaned}`;
  return { valid: true, value };
}

/**
 * Validates and normalizes checkout form inputs against invalid data.
 */
export function validateCheckoutForm(
  form: CheckoutFormData
): Partial<Record<keyof CheckoutFormData, string>> {
  const errors: Partial<Record<keyof CheckoutFormData, string>> = {};
  const name = sanitizeTextInput(form.recipientName, MAX_NAME_LENGTH).trim();
  const district = sanitizeTextInput(form.district, MAX_DISTRICT_LENGTH).trim();
  const addressLine = sanitizeTextInput(form.addressLine, MAX_ADDRESS_LENGTH).trim();

  if (!name || name.length < 2) {
    errors.recipientName = 'اكتب اسمك الكامل للتواصل عند التوصيل';
  }

  if (!isValidEgyptianPhone(form.phone)) {
    errors.phone = 'أدخل رقم موبايل مصري صحيح مكون من 11 رقم (يبدأ بـ 01)';
  }

  if (!district) {
    errors.district = 'اختر المنطقة في أسوان';
  }

  if (!addressLine || addressLine.length < 5) {
    errors.addressLine = 'اكتب اسم الشارع ورقم العمارة أو الشقة';
  }

  if (form.paymentMethod === 'vodafone_cash' && form.walletNumber.trim()) {
    if (!isValidEgyptianPhone(form.walletNumber)) {
      errors.walletNumber = 'رقم محفظة فودافون كاش غير صحيح';
    }
  }

  if (form.paymentMethod === 'instapay' && form.instapayHandle.trim()) {
    const handle = form.instapayHandle.trim();
    if (!/^[a-zA-Z0-9._-]+(@[a-zA-Z0-9.-]+)?$/.test(handle) || handle.length > 64) {
      errors.instapayHandle = 'عنوان إنستاباي غير صحيح (مثال: name@instapay)';
    }
  }

  return errors;
}

/**
 * Validates profile edits before saving to state/localStorage.
 */
export function validateProfileInput(
  profile: Pick<UserProfile, 'name' | 'phone'>
): { name?: string; phone?: string } {
  const errors: { name?: string; phone?: string } = {};
  const name = sanitizeTextInput(profile.name, MAX_NAME_LENGTH).trim();
  if (!name || name.length < 2) {
    errors.name = 'اكتب اسمك (حرفين على الأقل)';
  }
  if (profile.phone.trim() && !isValidEgyptianPhone(profile.phone)) {
    errors.phone = 'أدخل رقم موبايل مصري صحيح مكون من 11 رقم';
  }
  return errors;
}
