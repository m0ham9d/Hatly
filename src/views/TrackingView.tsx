import { useState } from 'react';
import {
  Bike,
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  Home,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  Star,
} from 'lucide-react';
import { CourierAvatarBadge } from '../components/CourierAvatarBadge';
import { TrackingMap } from '../components/TrackingMap';
import {
  TRACKING_STEPS,
  formatEGP,
  getPaymentMethodLabel,
} from '../services/hatlyLogic';
import type { OrderRecord } from '../types/hatly';

interface TrackingViewProps {
  order: OrderRecord;
  onAdvanceStatus: (orderId: string) => void;
  onOpenRating: (orderId: string) => void;
  onBackHome: () => void;
  onToast: (message: string) => void;
}

const STEP_ICONS = [Check, Flame, Bike, Home];

export function TrackingView({
  order,
  onAdvanceStatus,
  onOpenRating,
  onBackHome,
  onToast,
}: TrackingViewProps) {
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  const isDelivered = order.statusStep === 3;
  const activeMeta = TRACKING_STEPS[order.statusStep];
  const shortDistrict = order.district.replace(/^أسوان\s*-\s*/, '');

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(order.id).catch(() => {});
    }
    onToast(`تم نسخ رقم الطلب \u2066${order.id}\u2069`);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white flex flex-col animate-hatly-rtl-enter">
      <TrackingMap
        orderId={order.id}
        restaurantName={order.restaurantName}
        shortDistrict={shortDistrict}
        statusStep={order.statusStep}
        onBackHome={onBackHome}
        onCopyOrderId={handleCopyId}
        onHelp={() =>
          onToast('فريق دعم هاتلي أسوان جاهز لمساعدتك على 19000 (متاح 24 ساعة)')
        }
      />

      <div className="relative z-20 -mt-8 flex-1 bg-white rounded-t-[32px] shadow-[0_-10px_36px_-14px_rgba(26,26,46,0.18)] px-5 pt-3 pb-7 flex flex-col">
        <div aria-hidden="true" className="w-12 h-1.5 rounded-full bg-gray-200 mx-auto mb-5" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold text-[#6B7280]">
              {isDelivered ? 'حالة التوصيل' : 'وقت الوصول المتوقع'}
            </p>
            <h1 className="mt-0.5 text-[24px] font-black text-[#1A1A2E] leading-tight tabular-nums">
              {isDelivered ? 'تم التوصيل بنجاح' : order.deliveryTime.replace('-', ' - ')}
            </h1>
          </div>

          <span
            className={`mt-2 px-3.5 py-1.5 rounded-full text-[12px] font-extrabold whitespace-nowrap shrink-0 ${
              isDelivered ? 'bg-emerald-50 text-emerald-700' : 'bg-[#FFF3E0] text-[#B45309]'
            }`}
          >
            {activeMeta.badgeLabel}
          </span>
        </div>

        <div className="mt-6 mb-6 relative" role="list" aria-label="خطوات حالة الطلب">
          <div aria-hidden="true" className="absolute top-[19px] inset-x-7 h-[3px] bg-gray-200 rounded-full" />
          <div
            aria-hidden="true"
            className="absolute top-[19px] right-7 h-[3px] bg-[#F77F00] rounded-full transition-all duration-500"
            style={{ width: `calc((100% - 56px) * ${order.statusStep / 3})` }}
          />

          <div className="relative z-10 grid grid-cols-4 gap-1">
            {TRACKING_STEPS.map(({ step, shortLabel }) => {
              const Icon = STEP_ICONS[step];
              const done = step < order.statusStep || (isDelivered && step === 3);
              const active = step === order.statusStep && !isDelivered;

              return (
                <div key={step} role="listitem" className="flex flex-col items-center text-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      done
                        ? 'bg-[#F77F00] text-white shadow-sm'
                        : active
                        ? 'bg-[#F77F00] text-white ring-[5px] ring-[#FFF3E0] shadow-md'
                        : 'bg-gray-100 text-[#9CA3AF]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={2.5} />
                  </div>
                  <span
                    className={`mt-2 text-[11.5px] leading-tight ${
                      done || active ? 'font-extrabold text-[#1A1A2E]' : 'font-semibold text-[#6B7280]'
                    }`}
                  >
                    {shortLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-5" />

        <section className="rounded-[22px] bg-[#F8F9FB] border border-gray-100 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CourierAvatarBadge name={order.courierName} />
            <div className="min-w-0">
              <h2 className="text-[15.5px] font-extrabold text-[#1A1A2E] truncate">
                {order.courierName}
              </h2>
              <p className="mt-0.5 text-[12px] text-[#6B7280] inline-flex items-center gap-1 tabular-nums">
                <span>طيار هاتلي</span>
                <span aria-hidden="true">•</span>
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 inline" />
                <span className="font-bold text-[#1A1A2E]">4.9</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToast(`تم فتح المحادثة مع ${order.courierName}`)}
              aria-label="مراسلة الطيار"
              className="w-11 h-11 rounded-full bg-white border border-gray-200 hover:bg-orange-50 text-[#F77F00] flex items-center justify-center shadow-2xs cursor-pointer active:scale-95 transition-all"
            >
              <MessageSquare className="w-5 h-5" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={() => onToast(`جاري الاتصال بـ ${order.courierName}: ${order.courierPhone}`)}
              aria-label="الاتصال بالطيار"
              className="w-11 h-11 rounded-full bg-[#F77F00] hover:bg-[#e07200] text-white flex items-center justify-center shadow-md shadow-[#F77F00]/30 cursor-pointer active:scale-95 transition-all"
            >
              <Phone className="w-5 h-5 fill-white/15" strokeWidth={2.2} />
            </button>
          </div>
        </section>

        <div className="mt-4 space-y-2.5">
          {!isDelivered ? (
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => onAdvanceStatus(order.id)}
                className="flex-1 h-12 rounded-2xl bg-[#FFF3E0] hover:bg-[#FFE4C4] text-[#B45309] text-[13.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>تحديث الحالة</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenRating(order.id)}
                className="h-12 px-4 rounded-2xl border border-gray-200 hover:border-[#F77F00] hover:bg-orange-50/40 text-[#1A1A2E] text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Star className="w-4 h-4 text-[#F77F00]" />
                <span>قيّم تجربتك</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenRating(order.id)}
              className="w-full h-[52px] rounded-2xl bg-[#E63946] hover:bg-[#C92A37] text-white text-[15px] font-extrabold shadow-lg shadow-[#E63946]/25 inline-flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
            >
              <Star className="w-5 h-5 fill-white/25" />
              <span>{order.rating ? 'عرض / تعديل تقييمك' : 'قيّم تجربتك الآن'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowOrderDetails((prev) => !prev)}
            className="w-full h-10 rounded-xl text-[12.5px] font-bold text-[#6B7280] hover:text-[#1A1A2E] flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>تفاصيل الطلب ({formatEGP(order.total)})</span>
            {showOrderDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showOrderDetails ? (
            <div className="rounded-2xl bg-[#FAFAFA] border border-gray-100 p-3.5 space-y-2 text-[12.5px]">
              <div className="flex items-start gap-2 text-[#6B7280]">
                <MapPin className="w-4 h-4 text-[#F77F00] mt-0.5 shrink-0" />
                <span>
                  {order.district} — {order.addressLine}
                </span>
              </div>
              <div className="pt-2 border-t border-gray-200/70 space-y-1.5">
                {order.items.map((entry) => (
                  <div key={entry.lineId || entry.item.id} className="flex items-center justify-between text-[#1A1A2E]">
                    <span className="font-semibold">
                      <span className="text-[#F77F00] font-extrabold tabular-nums">{entry.quantity}×</span>{' '}
                      {entry.item.sheetTitle ?? entry.item.name}
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatEGP((entry.unitPrice ?? entry.item.price) * entry.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-gray-200/70 flex items-center justify-between text-[#6B7280]">
                <span>طريقة الدفع</span>
                <span className="font-bold text-[#1A1A2E]">
                  {getPaymentMethodLabel(order.paymentMethod)}
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
