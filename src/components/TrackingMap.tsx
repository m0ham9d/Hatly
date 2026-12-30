import { memo } from 'react';
import { ArrowRight, Bike, Headphones, Home, Utensils } from 'lucide-react';
import type { OrderStatusStep } from '../types/hatly';

const BIKE_POSITIONS: Record<OrderStatusStep, { x: number; y: number }> = {
  0: { x: 245, y: 292 },
  1: { x: 258, y: 246 },
  2: { x: 263, y: 208 },
  3: { x: 233, y: 152 },
};

interface TrackingMapProps {
  orderId: string;
  restaurantName: string;
  shortDistrict: string;
  statusStep: OrderStatusStep;
  onBackHome: () => void;
  onCopyOrderId: () => void;
  onHelp: () => void;
}

export const TrackingMap = memo(function TrackingMap({
  orderId,
  restaurantName,
  shortDistrict,
  statusStep,
  onBackHome,
  onCopyOrderId,
  onHelp,
}: TrackingMapProps) {
  const bikePos = BIKE_POSITIONS[statusStep];
  const isDelivered = statusStep === 3;

  return (
    <div className="relative w-full h-[425px] bg-[#E8EEF1] overflow-hidden shrink-0">
      <svg
        viewBox="0 0 393 425"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-label="خريطة تتبع الطلب في أسوان"
      >
        <rect width="393" height="425" fill="#F2F3F0" />
        <path d="M98 310 C122 285, 165 292, 168 338 C170 368, 128 386, 102 365 C84 350, 82 325, 98 310Z" fill="#CFEBD8" />
        <path d="M278 135 L335 128 L345 190 L285 196 Z" fill="#E1F2E6" />
        <path d="M168 78 L215 65 L230 112 L175 125 Z" fill="#D8F0E0" />
        <path d="M20 205 L66 196 L72 252 L24 260 Z" fill="#E3F2E7" />
        <path
          d="M170 -10 C145 55, 108 110, 95 180 C82 250, 62 320, 48 440 L125 440 C138 335, 162 248, 182 175 C200 105, 224 55, 240 -10 Z"
          fill="#A6D9F7"
        />
        <path
          d="M170 190 C175 245, 180 300, 168 370 C162 398, 152 420, 145 440 L185 440 C198 385, 212 310, 215 235 C218 180, 212 130, 200 95 Z"
          fill="#BEE3FA"
        />
        <path
          d="M148 188 C162 140, 184 140, 186 205 C188 260, 174 328, 158 345 C140 364, 128 310, 134 260 C138 225, 142 205, 148 188Z"
          fill="#EFF4EA"
        />
        <path d="M142 295 C154 275, 172 280, 170 315 C168 342, 150 356, 138 340 Z" fill="#C7E8D2" />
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
        <path
          d="M214 -10 C216 70, 240 132, 262 200 C282 260, 258 342, 224 435"
          stroke="#FDE6A8"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <g>
          <rect x="219" y="110" width="20" height="13" rx="4" fill="white" stroke="#D1D5DB" strokeWidth="0.8" />
          <text x="229" y="119.5" fontSize="7.5" fill="#4B5563" textAnchor="middle" fontWeight="700">75</text>
          <rect x="278" y="330" width="20" height="13" rx="4" fill="white" stroke="#D1D5DB" strokeWidth="0.8" />
          <text x="288" y="339.5" fontSize="7.5" fill="#4B5563" textAnchor="middle" fontWeight="700">75</text>
        </g>
        <g fontFamily="Cairo, sans-serif" fontWeight="700">
          <text x="308" y="84" fontSize="8" fill="#4B5563" textAnchor="middle">كلية الهندسة - أسوان</text>
          <text x="210" y="182" fontSize="8" fill="#2563EB" textAnchor="end">الراية ماركت</text>
          <text x="210" y="218" fontSize="8" fill="#9333EA" textAnchor="end">فندق توليب</text>
          <text x="336" y="294" fontSize="8.5" fill="#0369A1" textAnchor="middle">السوق القديم</text>
          <text x="166" y="382" fontSize="8.5" fill="#15803D" textAnchor="middle">جزيرة النباتات</text>
          <text x="233" y="255" fontSize="7.5" fill="#6B7280" textAnchor="middle" transform="rotate(-74 233 255)">كورنيش النيل</text>
        </g>
        <path d="M245 292 Q268 232 233 152" stroke="#F77F00" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M245 292 Q268 232 233 152" stroke="#FFF3E0" strokeWidth="1.5" strokeDasharray="6 8" strokeLinecap="round" fill="none" />
        <circle cx="272" cy="306" r="6" fill="#3B82F6" stroke="white" strokeWidth="2" />
        <circle cx="114" cy="368" r="6" fill="#16A34A" stroke="white" strokeWidth="2" />
        <circle cx="195" cy="178" r="5" fill="#2563EB" stroke="white" strokeWidth="1.5" />
      </svg>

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
          onClick={onCopyOrderId}
          aria-label="نسخ رقم الطلب"
          className="h-10 px-4 rounded-full bg-white shadow-md shadow-black/10 text-[#1A1A2E] text-[13.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
        >
          <span>طلب</span>
          <span dir="ltr" className="tabular-nums">{orderId}</span>
        </button>

        <button
          type="button"
          onClick={onHelp}
          className="h-10 px-3.5 rounded-full bg-white shadow-md shadow-black/10 text-[#1A1A2E] text-[12.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform shrink-0"
        >
          <Headphones className="w-4 h-4 text-[#1A1A2E]" strokeWidth={2.2} />
          <span>مساعدة</span>
        </button>
      </div>

      <div
        className="absolute z-10 flex flex-col items-center pointer-events-none"
        style={{ left: '59.2%', top: '34.5%', transform: 'translate(-50%, -100%)' }}
      >
        <div className="bg-white rounded-full pl-3 pr-1.5 py-1 border-[2px] border-[#E63946] shadow-md flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-6 h-6 rounded-full bg-[#E63946] text-white flex items-center justify-center shrink-0">
            <Home className="w-3.5 h-3.5" strokeWidth={2.4} />
          </span>
          <span className="text-[11.5px] font-extrabold text-[#1A1A2E]">منزلك - {shortDistrict}</span>
        </div>
        <span className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[7px] border-t-[#E63946] -mt-[1px]" />
      </div>

      <div
        className="absolute z-10 flex flex-col items-center pointer-events-none"
        style={{ left: '62.5%', top: '70%', transform: 'translate(-50%, 0)' }}
      >
        <span className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[7px] border-b-[#1A1A2E] -mb-[1px]" />
        <div className="bg-[#1A1A2E] text-white rounded-full px-3 py-1.5 shadow-lg flex items-center gap-1.5 whitespace-nowrap">
          <Utensils className="w-3.5 h-3.5 text-[#F77F00]" strokeWidth={2.3} />
          <span className="text-[11.5px] font-extrabold">{restaurantName}</span>
        </div>
      </div>

      <div
        className="absolute z-10 transition-all duration-700 ease-out pointer-events-none"
        style={{
          left: `${(bikePos.x / 393) * 100}%`,
          top: `${(bikePos.y / 425) * 100}%`,
          transform: 'translate(-50%, -50%)',
        }}
      >
        {!isDelivered ? (
          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#F77F00]/45 animate-hatly-pulse-ring" />
        ) : null}
        <div className="relative w-12 h-12 rounded-full bg-[#F77F00] text-white border-[3px] border-white shadow-xl flex items-center justify-center">
          <Bike className="w-6 h-6" strokeWidth={2.3} />
        </div>
      </div>
    </div>
  );
});
