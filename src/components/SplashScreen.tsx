import { useRef, useState, type PointerEvent } from 'react';
import { ChevronsLeft } from 'lucide-react';
import { HatlyLogo } from './HatlyLogo';

interface SplashScreenProps {
  onStart: () => void;
}

const MAX_DRAG_PX = 240;

export function SplashScreen({ onStart }: SplashScreenProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const startXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const getMaxDistance = () => {
    const width = trackRef.current?.clientWidth ?? 340;
    return Math.max(120, Math.min(MAX_DRAG_PX, width - 68));
  };

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startXRef.current = e.clientX;
    didDragRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (startXRef.current === null) return;
    // In RTL, dragging toward the left produces a negative deltaX
    const delta = startXRef.current - e.clientX;
    if (Math.abs(delta) > 6) {
      didDragRef.current = true;
    }
    const maxDist = getMaxDistance();
    const clamped = Math.max(0, Math.min(maxDist, delta));
    setDragOffset(clamped);
  };

  const handlePointerUp = () => {
    const maxDist = getMaxDistance();
    const shouldStart = dragOffset >= maxDist * 0.45;
    startXRef.current = null;
    setIsDragging(false);

    if (shouldStart) {
      setDragOffset(maxDist);
      window.setTimeout(onStart, 120);
    } else {
      setDragOffset(0);
    }
  };

  const handleKnobClick = () => {
    // Allow straightforward single click / keyboard activation to advance
    if (!didDragRef.current) {
      onStart();
    }
  };

  const progress = Math.min(1, dragOffset / getMaxDistance());

  return (
    <div className="relative min-h-screen md:min-h-full w-full bg-[#F77F00] text-white flex flex-col justify-between overflow-hidden px-6 pt-12 md:pt-8 pb-10 select-none">
      {/* Subtle stylized Aswan street & Nile contour lines matching the Splash design */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.18]"
        viewBox="0 0 393 852"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M70 -20 C95 160, 48 310, 74 490 C92 610, 56 730, 82 880"
          stroke="white"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M118 -20 C140 180, 96 320, 122 500 C138 625, 108 750, 130 880"
          stroke="white"
          strokeWidth="2.5"
        />
        <line x1="0" y1="150" x2="393" y2="128" stroke="white" strokeWidth="1.2" />
        <line x1="0" y1="305" x2="393" y2="285" stroke="white" strokeWidth="1.2" />
        <line x1="0" y1="470" x2="393" y2="452" stroke="white" strokeWidth="1.2" />
        <line x1="0" y1="650" x2="393" y2="630" stroke="white" strokeWidth="1.2" />
        <line x1="215" y1="0" x2="215" y2="852" stroke="white" strokeWidth="1.2" />
        <line x1="305" y1="0" x2="305" y2="852" stroke="white" strokeWidth="1.2" />
        <path d="M135 280 L215 410 L290 660" stroke="white" strokeWidth="1.5" />
        <circle cx="215" cy="252" r="18" stroke="white" strokeWidth="1.8" />
        <circle cx="132" cy="505" r="12" stroke="white" strokeWidth="1.8" />
      </svg>

      {/* Top right brand mark (RTL start) */}
      <header className="relative z-10 flex items-center justify-start">
        <HatlyLogo size="md" inverted />
      </header>

      {/* Center hero copy */}
      <main className="relative z-10 my-auto py-8 text-right">
        <h1 className="text-[40px] leading-[1.28] font-extrabold tracking-tight text-white">
          <span className="block">أكل منطقتك..</span>
          <span className="block mt-1">بسعر المنيو</span>
          <span className="mt-2.5 inline-block bg-[#1A1A2E] text-white px-4 pt-1 pb-3.5 rounded-2xl shadow-lg shadow-[#1A1A2E]/25 leading-[1.1]">
            الحقيقي
          </span>
        </h1>

        <p className="mt-6 text-[17px] leading-[1.7] font-medium text-white/95 max-w-[300px]">
          اطلب من أقرب مطاعم أسوان وادفع كاش أو إنستاباي بدون أي رسوم خفية.
        </p>
      </main>

      {/* Bottom interactive swipe-to-start slider */}
      <div className="relative z-10 pt-2">
        <div
          ref={trackRef}
          className="relative h-[64px] w-full rounded-full bg-white/25 border border-white/80 backdrop-blur-xs flex items-center justify-center px-1.5 overflow-hidden shadow-inner"
        >
          <span
            className="text-[16px] font-bold text-white transition-opacity duration-150 pointer-events-none"
            style={{ opacity: Math.max(0.2, 1 - progress * 1.1) }}
          >
            اسحب للبدء
          </span>

          <button
            type="button"
            aria-label="اسحب للبدء"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={handleKnobClick}
            style={{
              transform: `translateX(${-dragOffset}px)`,
              transition: isDragging ? 'none' : 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-[52px] h-[52px] rounded-full bg-[#1A1A2E] hover:bg-[#111827] text-white flex items-center justify-center shadow-lg cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white touch-none"
          >
            <ChevronsLeft
              className={`w-6 h-6 ${isDragging ? '' : 'animate-hatly-nudge-left'}`}
              strokeWidth={2.5}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
