import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { ASWAN_DISTRICTS } from '../data/aswanData';
import { sanitizeTextInput, validateCustomDistrict } from '../services/validation';
import type { AppNotification, FilterState, SortOption } from '../types/hatly';
import { BottomSheet } from './BottomSheet';

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: 'recommended', label: 'الأقرب والأكثر طلباً' },
  { id: 'rating', label: 'الأعلى تقييماً' },
  { id: 'fastest', label: 'الأسرع توصيلاً' },
  { id: 'lowest_fee', label: 'الأقل رسوم توصيل' },
];

interface LocationSheetProps {
  open: boolean;
  address: string;
  onClose: () => void;
  onSelectAddress: (next: string) => void;
}

export function LocationSheet({
  open,
  address,
  onClose,
  onSelectAddress,
}: LocationSheetProps) {
  const [customDistrict, setCustomDistrict] = useState('');
  const [districtError, setDistrictError] = useState<string | null>(null);

  const handleSaveCustom = () => {
    const check = validateCustomDistrict(customDistrict);
    if (!check.valid) {
      setDistrictError(check.error ?? 'أدخل عنواناً صحيحاً');
      return;
    }
    setDistrictError(null);
    onSelectAddress(check.value);
    setCustomDistrict('');
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="اختر عنوان التوصيل في أسوان">
      <div className="space-y-2">
        {ASWAN_DISTRICTS.map((district) => {
          const active = address === district;
          return (
            <button
              key={district}
              type="button"
              onClick={() => {
                onSelectAddress(district);
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border text-right transition-colors cursor-pointer ${
                active
                  ? 'border-[#F77F00] bg-orange-50/70 text-[#1A1A2E]'
                  : 'border-gray-100 bg-white text-[#1A1A2E] hover:bg-gray-50'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 text-[14px] font-bold">
                <MapPin className={`w-4 h-4 ${active ? 'text-[#F77F00]' : 'text-[#6B7280]'}`} />
                {district}
              </span>
              {active ? <span className="text-[11px] font-bold text-[#F77F00]">محدد</span> : null}
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-gray-100">
          <label
            htmlFor="custom-district-input"
            className="block text-[13px] font-bold text-[#1A1A2E] mb-2"
          >
            أو اكتب عنوان آخر في أسوان
          </label>
          <div className="flex gap-2">
            <input
              id="custom-district-input"
              type="text"
              value={customDistrict}
              maxLength={60}
              onChange={(e) => {
                setCustomDistrict(sanitizeTextInput(e.target.value, 60));
                if (districtError) setDistrictError(null);
              }}
              placeholder="مثال: شارع الشواربي الجديد..."
              className={`flex-1 h-11 rounded-xl border px-3 text-[13px] focus:outline-none ${
                districtError ? 'border-[#E63946]' : 'border-gray-200 focus:border-[#F77F00]'
              }`}
            />
            <button
              type="button"
              onClick={handleSaveCustom}
              className="h-11 px-4 rounded-xl bg-[#E63946] text-white text-[13px] font-bold shrink-0 cursor-pointer"
            >
              حفظ
            </button>
          </div>
          {districtError ? (
            <p className="mt-1.5 text-[11.5px] font-bold text-[#E63946]">{districtError}</p>
          ) : null}
        </div>
      </div>
    </BottomSheet>
  );
}

interface FilterSheetProps {
  open: boolean;
  filters: FilterState;
  resultsCount: number;
  onClose: () => void;
  onChangeFilters: (next: FilterState) => void;
}

export function FilterSheet({
  open,
  filters,
  resultsCount,
  onClose,
  onChangeFilters,
}: FilterSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title="تصفية وترتيب المطاعم">
      <div className="space-y-5">
        <div>
          <h3 className="text-[14px] font-bold text-[#1A1A2E] mb-2.5">الترتيب حسب</h3>
          <div className="grid grid-cols-2 gap-2">
            {SORT_OPTIONS.map((opt) => {
              const active = filters.sortBy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, sortBy: opt.id })}
                  className={`h-11 px-3 rounded-xl border text-[12.5px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#F77F00] bg-orange-50 text-[#F77F00]'
                      : 'border-gray-200 bg-white text-[#1A1A2E]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-[14px] font-bold text-[#1A1A2E]">مزايا سريعة</h3>
          {[
            { key: 'originalPriceOnly' as const, label: 'سعر المطعم الأصلي فقط' },
            { key: 'hasDiscountOnly' as const, label: 'مطاعم بها عروض وخصومات' },
            { key: 'fastDeliveryOnly' as const, label: 'توصيل سريع (25 دقيقة أو أقل)' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between px-3.5 py-3 rounded-xl border border-gray-100 bg-gray-50/70 cursor-pointer"
            >
              <span className="text-[13.5px] font-semibold text-[#1A1A2E]">{item.label}</span>
              <input
                type="checkbox"
                checked={filters[item.key]}
                onChange={(e) => onChangeFilters({ ...filters, [item.key]: e.target.checked })}
                className="w-5 h-5 accent-[#F77F00] rounded cursor-pointer"
              />
            </label>
          ))}
        </div>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                originalPriceOnly: false,
                hasDiscountOnly: false,
                fastDeliveryOnly: false,
                sortBy: 'recommended',
              })
            }
            className="flex-1 h-12 rounded-xl border border-gray-200 text-[#1A1A2E] text-[14px] font-bold cursor-pointer"
          >
            إعادة ضبط
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-12 rounded-xl bg-[#E63946] text-white text-[14px] font-bold cursor-pointer"
          >
            تطبيق ({resultsCount})
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

interface NotificationsSheetProps {
  open: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onOpenOrder: (orderId: string) => void;
}

export function NotificationsSheet({
  open,
  notifications,
  onClose,
  onOpenOrder,
}: NotificationsSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title="الإشعارات والعروض">
      <div className="space-y-3">
        {notifications.map((notif) => (
          <div key={notif.id} className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-right">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold text-[#1A1A2E]">{notif.title}</h3>
              <span className="text-[11px] font-medium text-[#6B7280] shrink-0">
                {notif.timeAgo}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#6B7280] leading-relaxed">{notif.message}</p>
            {notif.targetOrderId ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrder(notif.targetOrderId!);
                }}
                className="mt-2.5 text-[12.5px] font-bold text-[#E63946] cursor-pointer"
              >
                تتبع الطلب الآن ←
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </BottomSheet>
  );
}
