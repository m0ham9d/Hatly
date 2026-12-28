import { useState } from 'react';
import { Check, LocateFixed, MapPin } from 'lucide-react';
import { ASWAN_DISTRICTS, ONBOARDING_COURIER_IMAGE } from '../data/aswanData';

interface OnboardingScreenProps {
  currentAddress: string;
  onSkip: () => void;
  onComplete: (address: string) => void;
}

export function OnboardingScreen({
  currentAddress,
  onSkip,
  onComplete,
}: OnboardingScreenProps) {
  const [addressInput, setAddressInput] = useState(
    currentAddress === ASWAN_DISTRICTS[0] ? '' : currentAddress
  );
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'located'>('idle');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleDetectGps = () => {
    setGpsStatus('locating');

    const applyDetected = (label: string) => {
      setAddressInput(label);
      setGpsStatus('located');
      setShowSuggestions(false);
    };

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => applyDetected('أسوان - ميدان الجزيرة'),
        () => applyDetected('أسوان - ميدان الجزيرة'),
        { timeout: 1500 }
      );
    } else {
      window.setTimeout(() => applyDetected('أسوان - ميدان الجزيرة'), 500);
    }
  };

  const handleExplore = () => {
    const finalAddress = addressInput.trim() || 'أسوان - ميدان الجزيرة';
    onComplete(finalAddress);
  };

  const filteredDistricts = addressInput.trim()
    ? ASWAN_DISTRICTS.filter((d) => d.includes(addressInput.trim()))
    : ASWAN_DISTRICTS;

  return (
    <div className="min-h-screen md:min-h-full w-full bg-[#F6F8FA] flex flex-col">
      {/* Top bar with skip link */}
      <div className="px-5 pt-4 pb-1 flex items-center justify-start">
        <button
          type="button"
          onClick={onSkip}
          className="text-[13.5px] font-semibold text-[#6B7280] hover:text-[#1A1A2E] transition-colors py-1 cursor-pointer"
        >
          تخطي وتصفح المطاعم
        </button>
      </div>

      {/* Isometric courier illustration */}
      <div className="px-6 pt-1 pb-3.5 flex items-center justify-center">
        <div className="w-full max-w-[260px] aspect-[4/3] rounded-[24px] overflow-hidden bg-[#EEF3F7] shadow-sm">
          <img
            src={ONBOARDING_COURIER_IMAGE}
            alt="مندوب توصيل هاتلي على سكوتر في خريطة أسوان"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* White elevated bottom sheet fitted cleanly inside a single mobile viewport */}
      <div className="flex-1 bg-white rounded-t-[30px] shadow-[0_-8px_30px_rgba(26,26,46,0.06)] px-5 pt-6 pb-[96px] flex flex-col">
        <h1 className="text-[22px] leading-[1.32] font-extrabold text-[#1A1A2E] text-center">
          كل مطاعم أسوان في مكان واحد
        </h1>
        <p className="mt-2 text-[13.5px] leading-[1.6] text-[#6B7280] text-center max-w-[310px] mx-auto">
          اطلب من مطعمك المفضل في أي مكان في أسوان بنفس سعر المنيو الحقيقي، وادفع كاش أو
          إنستاباي.
        </p>

        {/* GPS locate button */}
        <button
          type="button"
          onClick={handleDetectGps}
          className="mt-5 w-full h-[50px] rounded-2xl border-[1.5px] border-[#F77F00] bg-white hover:bg-[#FFF8F0] active:scale-[0.99] text-[#1A1A2E] text-[14.5px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          {gpsStatus === 'located' ? (
            <>
              <Check className="w-5 h-5 text-emerald-600" strokeWidth={2.5} />
              <span className="text-emerald-700">تم تحديد موقعك: ميدان الجزيرة</span>
            </>
          ) : (
            <>
              <LocateFixed
                className={`w-5 h-5 text-[#F77F00] ${
                  gpsStatus === 'locating' ? 'animate-spin' : ''
                }`}
              />
              <span>
                {gpsStatus === 'locating'
                  ? 'جاري تحديد موقعك في أسوان...'
                  : 'تحديد موقعي تلقائياً (GPS)'}
              </span>
            </>
          )}
        </button>

        {/* Manual address input */}
        <div className="relative mt-3">
          <label htmlFor="onboarding-address" className="sr-only">
            عنوانك في أسوان
          </label>
          <MapPin className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#6B7280]" />
          <input
            id="onboarding-address"
            type="text"
            value={addressInput}
            onFocus={() => setShowSuggestions(true)}
            onChange={(e) => {
              setAddressInput(e.target.value);
              if (gpsStatus === 'located') setGpsStatus('idle');
              setShowSuggestions(true);
            }}
            placeholder="أو اكتب عنوانك (ميدان الجزيرة، الكورنيش)"
            className="w-full h-[50px] rounded-2xl border border-gray-200 bg-white pr-11 pl-4 text-[12.5px] font-medium text-[#1A1A2E] placeholder:text-[#6B7280]/80 focus:outline-none focus:border-[#F77F00] focus:ring-2 focus:ring-[#F77F00]/15 transition-all"
          />
        </div>

        {showSuggestions && filteredDistricts.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {filteredDistricts.slice(0, 5).map((district) => (
              <button
                key={district}
                type="button"
                onClick={() => {
                  setAddressInput(district);
                  setShowSuggestions(false);
                }}
                className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer ${
                  addressInput === district
                    ? 'bg-[#F77F00] text-white'
                    : 'bg-gray-100 text-[#1A1A2E] hover:bg-orange-50 hover:text-[#F77F00]'
                }`}
              >
                {district.replace('أسوان - ', '')}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Strictly fixed Bottom Primary Red CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[393px] px-4 pt-2 pb-6 bg-white/95 backdrop-blur-sm z-30">
        <button
          type="button"
          onClick={handleExplore}
          className="w-full h-[54px] rounded-2xl bg-[#E63946] hover:bg-[#C92A37] active:scale-[0.98] text-white text-[16px] font-bold shadow-lg shadow-[#E63946]/25 transition-all cursor-pointer"
        >
          استكشف كل المطاعم
        </button>
      </div>
    </div>
  );
}
