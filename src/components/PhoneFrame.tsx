import type { ReactNode, RefObject } from 'react';
import type { ScreenName } from '../types/hatly';

interface PhoneFrameProps {
  screen: ScreenName;
  scrollRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

export function PhoneFrame({ screen, scrollRef, children }: PhoneFrameProps) {
  const statusBarTheme =
    screen === 'splash'
      ? 'bg-[#F77F00] text-white'
      : screen === 'tracking'
      ? 'bg-[#EEF3F6] text-[#1A1A2E]'
      : screen === 'menu'
      ? 'bg-[#1A1A2E] text-white'
      : 'bg-[#FAFAFA] text-[#1A1A2E]';

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full overflow-x-clip bg-[#FAFAFA] md:bg-gradient-to-br md:from-[#23252C] md:via-[#17181D] md:to-[#111216] flex justify-center md:items-center md:py-8 md:px-6"
    >
      {/* Sleek iPhone 16 Mockup Frame (DESKTOP ONLY: min-width 768px) */}
      <div className="relative w-full md:w-[417px] md:rounded-[56px] md:p-[12px] md:bg-gradient-to-b md:from-[#2A2B30] md:via-[#18191D] md:to-[#222328] md:ring-1 md:ring-white/15 md:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.75),0_14px_34px_-10px_rgba(0,0,0,0.55)]">
        {/* Subtle titanium hardware side buttons (desktop only) */}
        <span
          aria-hidden="true"
          className="hidden md:block absolute -left-[3px] top-[152px] w-[3px] h-[34px] rounded-l-sm bg-[#34363D]"
        />
        <span
          aria-hidden="true"
          className="hidden md:block absolute -left-[3px] top-[204px] w-[3px] h-[56px] rounded-l-sm bg-[#34363D]"
        />
        <span
          aria-hidden="true"
          className="hidden md:block absolute -left-[3px] top-[272px] w-[3px] h-[56px] rounded-l-sm bg-[#34363D]"
        />
        <span
          aria-hidden="true"
          className="hidden md:block absolute -right-[3px] top-[224px] w-[3px] h-[78px] rounded-r-sm bg-[#34363D]"
        />

        {/* Inner viewport: edge-to-edge on mobile, transformed containing block on desktop */}
        <div className="relative w-full min-h-screen md:min-h-0 md:h-[852px] md:rounded-[44px] md:overflow-hidden bg-[#FAFAFA] md:flex md:flex-col md:[transform:translateZ(0)] md:ring-1 md:ring-black/40">
          {/* Realistic iPhone 16 Status Bar + Dynamic Island (desktop mockup only) */}
          <div
            aria-hidden="true"
            className={`hidden md:flex items-center justify-between px-7 h-[44px] shrink-0 select-none transition-colors duration-200 relative z-[80] ${statusBarTheme}`}
          >
            <span className="text-[13px] font-bold tracking-tight tabular-nums w-12 text-right">
              9:41
            </span>
            <div className="flex items-center justify-end px-2.5 w-[114px] h-[30px] rounded-full bg-[#09090B] ring-1 ring-white/[0.06] shadow-sm">
              <span className="w-[10px] h-[10px] rounded-full bg-[#1C2130] ring-1 ring-white/10" />
            </div>
            <div className="flex items-center gap-1.5 w-12 justify-end" dir="ltr">
              <svg viewBox="0 0 18 12" className="w-[15px] h-[10px] fill-current">
                <rect x="0" y="7" width="3" height="5" rx="0.8" />
                <rect x="4.5" y="5" width="3" height="7" rx="0.8" />
                <rect x="9" y="2.5" width="3" height="9.5" rx="0.8" />
                <rect x="13.5" y="0" width="3" height="12" rx="0.8" />
              </svg>
              <svg viewBox="0 0 24 12" className="w-[20px] h-[10px]">
                <rect
                  x="0.5"
                  y="0.5"
                  width="20"
                  height="11"
                  rx="3"
                  stroke="currentColor"
                  strokeOpacity="0.45"
                  fill="none"
                />
                <rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="currentColor" />
                <rect
                  x="21.5"
                  y="4"
                  width="2"
                  height="4"
                  rx="1"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
              </svg>
            </div>
          </div>

          {/* Scrollable app content */}
          <div
            ref={scrollRef}
            className="relative w-full min-h-screen overflow-x-clip md:min-h-0 md:flex-1 md:overflow-y-auto md:overflow-x-clip no-scrollbar bg-[#FAFAFA]"
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
