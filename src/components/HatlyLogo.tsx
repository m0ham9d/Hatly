interface HatlyLogoProps {
  size?: 'md' | 'sm';
  inverted?: boolean;
}

export function HatlyLogo({ size = 'md', inverted = true }: HatlyLogoProps) {
  const iconBoxClass =
    size === 'md' ? 'w-12 h-12 rounded-[14px]' : 'w-10 h-10 rounded-xl';
  const titleClass = size === 'md' ? 'text-[26px]' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`${iconBoxClass} bg-white shadow-md shrink-0 overflow-hidden flex items-center justify-center`}
      >
        <img
          src="/assets/hatly-logo-icon.png"
          alt="شعار هاتلي"
          loading="eager"
          decoding="async"
          className="w-full h-full object-contain scale-[1.08]"
          draggable={false}
        />
      </div>
      <div className="flex flex-col leading-none text-right">
        <span
          className={`${titleClass} font-black tracking-tight ${
            inverted ? 'text-white' : 'text-[#1A1A2E]'
          }`}
        >
          هاتلي
        </span>
        <span
          className={`text-[11px] font-semibold mt-0.5 ${
            inverted ? 'text-white/90' : 'text-[#6B7280]'
          }`}
          dir="ltr"
        >
          Hatly
        </span>
      </div>
    </div>
  );
}
