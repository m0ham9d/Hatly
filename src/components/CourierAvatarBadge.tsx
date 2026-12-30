import { memo } from 'react';

interface CourierAvatarBadgeProps {
  name: string;
}

export const CourierAvatarBadge = memo(function CourierAvatarBadge({
  name,
}: CourierAvatarBadgeProps) {
  return (
    <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#F77F00] to-[#C85A00] text-white flex items-center justify-center shrink-0 shadow-sm ring-2 ring-orange-100 overflow-hidden">
      <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
        <rect width="48" height="48" fill="#E8ECF0" />
        <path d="M8 48C10 36 16 32 24 32C32 32 38 36 40 48Z" fill="#F77F00" />
        <path d="M20 32L24 41L28 32Z" fill="#1A1A2E" />
        <rect x="20.5" y="26" width="7" height="7" rx="3" fill="#D99B72" />
        <ellipse cx="24" cy="21" rx="8.5" ry="9.5" fill="#E2A981" />
        <circle cx="21" cy="20.5" r="1.15" fill="#1A1A2E" />
        <circle cx="27" cy="20.5" r="1.15" fill="#1A1A2E" />
        <path
          d="M20.5 24.5C21.8 26.2 26.2 26.2 27.5 24.5"
          stroke="#7A3E20"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M15 17C15.5 10.5 19.5 8 24 8C28.5 8 32.5 10.5 33 17Z" fill="#1A1A2E" />
        <path
          d="M14 16.8H35.5C35.8 18.2 34.8 19 33 19H14.5C13.8 19 13.7 17.5 14 16.8Z"
          fill="#2A2A42"
        />
        <circle cx="24" cy="12.5" r="2.2" fill="#F77F00" />
      </svg>
      <span className="sr-only">{name}</span>
    </div>
  );
});
