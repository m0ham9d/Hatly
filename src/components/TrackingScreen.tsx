import { useState } from 'react';
import {
  ArrowRight,
  Bike,
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  Headphones,
  Home,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  Star,
  Utensils,
} from 'lucide-react';
import type { OrderRecord, OrderStatusStep } from '../types/hatly';
import {
  TRACKING_STEPS,
  formatEGP,
  getPaymentMethodLabel,
} from '../utils/hatlyLogic';

interface TrackingScreenProps {
  order: OrderRecord;
  onAdvanceStatus: (orderId: string) => void;
  onOpenRating: (orderId: string) => void;
  onBackHome: () => void;
  onToast: (message: string) => void;
}

const STEP_ICONS = [Check, Flame, Bike, Home];

// Coordinates along the Corniche route in viewBox 0..393 x 0..420
const BIKE_POSITIONS: Record<OrderStatusStep, { x: number; y: number }> = {
  0: { x: 245, y: 292 },
  1: { x: 258, y: 246 },
  2: { x: 263, y: 208 },
  3: { x: 233, y: 152 },
};

export function CourierAvatarBadge({ name }: { name: string }) {
  return (
    <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#F77F00] to-[#C85A00] text-white flex items-center justify-center shrink-0 shadow-sm ring-2 ring-orange-100 overflow-hidden">
      <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
        {/* Background studio tint */}
        <rect width="48" height="48" fill="#E8ECF0" />
        {/* Orange Hatly uniform shoulders */}
        <path d="M8 48C10 36 16 32 24 32C32 32 38 36 40 48Z" fill="#F77F00" />
        <path d="M20 32L24 41L28 32Z" fill="#1A1A2E" />
        {/* Neck & head */}
        <rect x="20.5" y="26" width="7" height="7" rx="3" fill="#D99B72" />
        <ellipse cx="24" cy="21" rx="8.5" ry="9.5" fill="#E2A981" />
        {/* Friendly smile & eyes */}
        <circle cx="21" cy="20.5" r="1.15" fill="#1A1A2E" />
        <circle cx="27" cy="20.5" r="1.15" fill="#1A1A2E" />
        <path d="M20.5 24.5C21.8 26.2 26.2 26.2 27.5 24.5" stroke="#7A3E20" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        {/* Hatly dark cap */}
        <path d="M15 17C15.5 10.5 19.5 8 24 8C28.5 8 32.5 10.5 33 17Z" fill="#1A1A2E" />
        <path d="M14 16.8H35.5C35.8 18.2 34.8 19 33 19H14.5C13.8 19 13.7 17.5 14 16.8Z" fill="#2A2A42" />
        <circle cx="24" cy="12.5" r="2.2" fill="#F77F00" />
      </svg>
      <span className="sr-only">{name}</span>
    </div>
  );
}

export function TrackingScreen({
  order,
  onAdvanceStatus,
  onOpenRating,
  onBackHome,
  onToast,
}: TrackingScreenProps) {
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  const bikePos = BIKE_POSITIONS[order.statusStep];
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
    <div className="min-h-screen w-full bg-white flex flex-col animate-hatly-rtl-enter">
      {/* Upper Full-Width Live Aswan Map matching Figma */}
      <div className="relative w-full h-[425px] bg-[#E8EEF1] overflow-hidden shrink-0">
        {/* Stylized pastel Aswan Nile Corniche Vector Map */}
        <svg
          viewBox="0 0 393 425"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-label="خريطة تتبع الطلب في أسوان"
        >
          {/* Base city land */}
          <rect width="393" height="425" fill="#F2F3F0" />

          {/* Subtle green park blocks (Botanical Garden & Corniche gardens) */}
          <path d="M98 310 C122 285, 165 292, 168 338 C170 368, 128 386, 102 365 C84 350, 82 325, 98 310Z" fill="#CFEBD8" />
          <path d="M278 135 L335 128 L345 190 L285 196 Z" fill="#E1F2E6" />
          <path d="M168 78 L215 65 L230 112 L175 125 Z" fill="#D8F0E0" />
          <path d="M20 205 L66 196 L72 252 L24 260 Z" fill="#E3F2E7" />

          {/* Nile River main channel & west branch around Elephantine / Botanical islands */}
          <path
            d="M170 -10 C145 55, 108 110, 95 180 C82 250, 62 320, 48 440 L125 440 C138 335, 162 248, 182 175 C200 105, 224 55, 240 -10 Z"
            fill="#A6D9F7"
          />
          {/* Narrow inner branch around island */}
          <path
            d="M170 190 C175 245, 180 300, 168 370 C162 398, 152 420, 145 440 L185 440 C198 385, 212 310, 215 235 C218 180, 212 130, 200 95 Z"
            fill="#BEE3FA"
          />
          {/* Elephantine Island land mass */}
          <path
            d="M148 188 C162 140, 184 140, 186 205 C188 260, 174 328, 158 345 C140 364, 128 310, 134 260 C138 225, 142 205, 148 188Z"
            fill="#EFF4EA"
          />
          <path
            d="M142 295 C154 275, 172 280, 170 315 C168 342, 150 356, 138 340 Z"
            fill="#C7E8D2"
          />

          {/* Subtle city building blocks */}
          <g fill="#E4E6E2">
            <rect x="242" y="34" width="28" height="22" rx="3" />
            <rect x="280" y="42" width="38" height="18" rx="3" />
            <rect x="330" y="25" width="44" height="32" rx="3" />
            <rect x="238" y="88" width="36" height="28" rx="3" />
            <rect x="292" y="80" width="40" height="30" rx="3" />
            <rect x="288" y="220" width="34" height="44" rx="3" />
            <rect x="332" y="232" width="44" height="28" rx="3" />
            <rect x="278" y="290" width="42" height="26" rx="3" />
            <rect x="330" y="286" width="46" height="40" rx="3" />
            <rect x="248" y="340" width="52" height="34" rx="3" />
            <rect x="316" y="348" width="56" height="32" rx="3" />
            <rect x="14" y="60" width="44" height="32" rx="3" />
            <rect x="20" y="114" width="38" height="40" rx="3" />
          </g>

          {/* Local white street grid */}
          <g stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" fill="none">
            <path d="M235 -5 C235 80, 260 140, 275 215 C288 282, 268 355, 250 430" />
            <path d="M210 100 L398 78" />
            <path d="M215 162 L398 152" />
            <path d="M225 225 L398 212" />
            <path d="M215 288 L398 278" />
            <path d="M210 355 L398 345" />
            <path d="M312 -5 L322 430" />
            <path d="M62 -5 L42 430" />
            <path d="M0 150 L96 142" />
            <path d="M0 278 L78 272" />
          </g>

          {/* Major Corniche artery road (soft golden road tint like Google Maps) */}
          <path
            d="M214 -10 C216 70, 240 132, 262 200 C282 260, 258 342, 224 435"
            stroke="#FDE6A8"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
          />

          {/* Road shield pills */}
          <g>
            <rect x="219" y="110" width="20" height="13" rx="4" fill="white" stroke="#D1D5DB" strokeWidth="0.8" />
            <text x="229" y="119.5" fontSize="7.5" fill="#4B5563" textAnchor="middle" fontWeight="700">75</text>
            <rect x="278" y="330" width="20" height="13" rx="4" fill="white" stroke="#D1D5DB" strokeWidth="0.8" />
            <text x="288" y="339.5" fontSize="7.5" fill="#4B5563" textAnchor="middle" fontWeight="700">75</text>
          </g>

          {/* Subtle Arabic / local landmark labels */}
          <g fontFamily="Cairo, sans-serif" fontWeight="700">
            <text x="308" y="84" fontSize="8" fill="#4B5563" textAnchor="middle">كلية الهندسة - أسوان</text>
            <text x="210" y="182" fontSize="8" fill="#2563EB" textAnchor="end">الراية ماركت</text>
            <text x="210" y="218" fontSize="8" fill="#9333EA" textAnchor="end">فندق توليب</text>
            <text x="336" y="294" fontSize="8.5" fill="#0369A1" textAnchor="middle">السوق القديم</text>
            <text x="166" y="382" fontSize="8.5" fill="#15803D" textAnchor="middle">جزيرة النباتات</text>
            <text x="233" y="255" fontSize="7.5" fill="#6B7280" textAnchor="middle" transform="rotate(-74 233 255)">كورنيش النيل</text>
          </g>

          {/* Active delivery route path */}
          <path
            d="M245 292 Q268 232 233 152"
            stroke="#F77F00"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M245 292 Q268 232 233 152"
            stroke="#FFF3E0"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Tiny landmark dots */}
          <circle cx="272" cy="306" r="6" fill="#3B82F6" stroke="white" strokeWidth="2" />
          <circle cx="114" cy="368" r="6" fill="#16A34A" stroke="white" strokeWidth="2" />
          <circle cx="195" cy="178" r="5" fill="#2563EB" stroke="white" strokeWidth="1.5" />
        </svg>

        {/* Floating Top Overlay Bar matching Figma: Back (right), Order Pill (center), Help (left) */}
        <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2 z-20">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="العودة للرئيسية"
            className="w-11 h-11 rounded-full bg-white shadow-md shadow-black/10 text-[#1A1A2E] flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
          >
            <ArrowRight className="w-5 h-5" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={handleCopyId}
            aria-label="نسخ رقم الطلب"
            className="h-10 px-4 rounded-full bg-white shadow-md shadow-black/10 text-[#1A1A2E] text-[13.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <span>طلب</span>
            <span dir="ltr" className="tabular-nums">
              {order.id}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onToast('فريق دعم هاتلي أسوان جاهز لمساعدتك على 19000 (متاح 24 ساعة)')
            }
            className="h-10 px-3.5 rounded-full bg-white shadow-md shadow-black/10 text-[#1A1A2E] text-[12.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform shrink-0"
          >
            <Headphones className="w-4 h-4 text-[#1A1A2E]" strokeWidth={2.2} />
            <span>مساعدة</span>
          </button>
        </div>

        {/* Home Pin Badge on Map */}
        <div
          className="absolute z-10 flex flex-col items-center pointer-events-none"
          style={{ left: '59.2%', top: '34.5%', transform: 'translate(-50%, -100%)' }}
        >
          <div className="bg-white rounded-full pl-3 pr-1.5 py-1 border-[2px] border-[#E63946] shadow-md flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-6 h-6 rounded-full bg-[#E63946] text-white flex items-center justify-center shrink-0">
              <Home className="w-3.5 h-3.5" strokeWidth={2.4} />
            </span>
            <span className="text-[11.5px] font-extrabold text-[#1A1A2E]">
              منزلك - {shortDistrict}
            </span>
          </div>
          <span className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[7px] border-t-[#E63946] -mt-[1px]" />
        </div>

        {/* Restaurant Pin Badge on Map */}
        <div
          className="absolute z-10 flex flex-col items-center pointer-events-none"
          style={{ left: '62.5%', top: '70%', transform: 'translate(-50%, 0)' }}
        >
          <span className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[7px] border-b-[#1A1A2E] -mb-[1px]" />
          <div className="bg-[#1A1A2E] text-white rounded-full px-3 py-1.5 shadow-lg flex items-center gap-1.5 whitespace-nowrap">
            <Utensils className="w-3.5 h-3.5 text-[#F77F00]" strokeWidth={2.3} />
            <span className="text-[11.5px] font-extrabold">{order.restaurantName}</span>
          </div>
        </div>

        {/* Animated Courier Bike Marker */}
        <div
          className="absolute z-10 transition-all duration-700 ease-out pointer-events-none"
          style={{
            left: `${(bikePos.x / 393) * 100}%`,
            top: `${(bikePos.y / 425) * 100}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {!isDelivered ? (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[#F77F00]/45 animate-hatly-pulse-ring"
            />
          ) : null}
          <div className="relative w-12 h-12 rounded-full bg-[#F77F00] text-white border-[3px] border-white shadow-xl flex items-center justify-center">
            <Bike className="w-6 h-6" strokeWidth={2.3} />
          </div>
        </div>
      </div>

      {/* Elevated Bottom Tracking Sheet matching Figma */}
      <div className="relative z-20 -mt-8 flex-1 bg-white rounded-t-[32px] shadow-[0_-10px_36px_-14px_rgba(26,26,46,0.18)] px-5 pt-3 pb-7 flex flex-col">
        {/* Grab Handle */}
        <div
          aria-hidden="true"
          className="w-12 h-1.5 rounded-full bg-gray-200 mx-auto mb-5"
        />

        {/* ETA + Status Pill Row */}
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
              isDelivered
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-[#FFF3E0] text-[#B45309]'
            }`}
          >
            {activeMeta.badgeLabel}
          </span>
        </div>

        {/* Horizontal 4-Step RTL Order Status Stepper matching Figma */}
        <div className="mt-6 mb-6 relative" role="list" aria-label="خطوات حالة الطلب">
          {/* Background track line */}
          <div
            aria-hidden="true"
            className="absolute top-[19px] inset-x-7 h-[3px] bg-gray-200 rounded-full"
          />
          {/* Progress filled orange track (flows right-to-left in RTL) */}
          <div
            aria-hidden="true"
            className="absolute top-[19px] right-7 h-[3px] bg-[#F77F00] rounded-full transition-all duration-500"
            style={{
              width: `calc((100% - 56px) * ${order.statusStep / 3})`,
            }}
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
                      done || active
                        ? 'font-extrabold text-[#1A1A2E]'
                        : 'font-semibold text-[#6B7280]'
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

        {/* Courier Info Card matching Figma */}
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
              onClick={() =>
                onToast(`تم فتح المحادثة مع ${order.courierName}`)
              }
              aria-label="مراسلة الطيار"
              className="w-11 h-11 rounded-full bg-white border border-gray-200 hover:bg-orange-50 text-[#F77F00] flex items-center justify-center shadow-2xs cursor-pointer active:scale-95 transition-all"
            >
              <MessageSquare className="w-5 h-5" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={() =>
                onToast(`جاري الاتصال بـ ${order.courierName}: ${order.courierPhone}`)
              }
              aria-label="الاتصال بالطيار"
              className="w-11 h-11 rounded-full bg-[#F77F00] hover:bg-[#e07200] text-white flex items-center justify-center shadow-md shadow-[#F77F00]/30 cursor-pointer active:scale-95 transition-all"
            >
              <Phone className="w-5 h-5 fill-white/15" strokeWidth={2.2} />
            </button>
          </div>
        </section>

        {/* Interactive Tracking Actions: Advance Status + Rating Screen transition */}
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

          {/* Collapsible order summary so full receipt stays accessible */}
          <button
            type="button"
            onClick={() => setShowOrderDetails((prev) => !prev)}
            className="w-full h-10 rounded-xl text-[12.5px] font-bold text-[#6B7280] hover:text-[#1A1A2E] flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>تفاصيل الطلب ({formatEGP(order.total)})</span>
            {showOrderDetails ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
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
                  <div
                    key={entry.lineId || entry.item.id}
                    className="flex items-center justify-between text-[#1A1A2E]"
                  >
                    <span className="font-semibold">
                      <span className="text-[#F77F00] font-extrabold tabular-nums">
                        {entry.quantity}×
                      </span>{' '}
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
