import { memo } from 'react';
import { Heart, Home, ReceiptText, User } from 'lucide-react';
import type { BottomTabName } from '../types/hatly';

interface BottomNavProps {
  activeTab: BottomTabName;
  onSelectTab: (tab: BottomTabName) => void;
  favoritesCount: number;
  activeOrdersCount: number;
}

const TABS: Array<{ id: BottomTabName; label: string; Icon: typeof Home }> = [
  { id: 'home', label: 'الرئيسية', Icon: Home },
  { id: 'favorites', label: 'المفضلة', Icon: Heart },
  { id: 'orders', label: 'الطلبات', Icon: ReceiptText },
  { id: 'profile', label: 'الحساب', Icon: User },
];

export const BottomNav = memo(function BottomNav({
  activeTab,
  onSelectTab,
  favoritesCount,
  activeOrdersCount,
}: BottomNavProps) {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[393px] z-30 bg-white/95 backdrop-blur-md border-t border-gray-100 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-4 items-center">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          const badgeCount =
            id === 'favorites' ? favoritesCount : id === 'orders' ? activeOrdersCount : 0;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F77F00]"
            >
              <span className="relative">
                <Icon
                  className={`w-[22px] h-[22px] transition-colors ${
                    isActive ? 'text-[#F77F00]' : 'text-[#6B7280]'
                  }`}
                  strokeWidth={isActive ? 2.4 : 1.9}
                />
                {badgeCount > 0 ? (
                  <span
                    className={`absolute -top-1.5 -left-3 min-w-[15px] h-[15px] px-1 rounded-full text-[9.5px] font-bold flex items-center justify-center text-white tabular-nums ring-2 ring-white ${
                      id === 'orders' ? 'bg-[#E63946]' : 'bg-[#F77F00]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                ) : null}
              </span>
              <span
                className={`mt-1 text-[11px] leading-none whitespace-nowrap ${
                  isActive ? 'font-bold text-[#F77F00]' : 'font-medium text-[#6B7280]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
});
