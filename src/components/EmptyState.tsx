import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  Icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'orange' | 'red';
  compact?: boolean;
}

export function EmptyState({
  Icon,
  title,
  description,
  actionLabel,
  onAction,
  tone = 'orange',
  compact = false,
}: EmptyStateProps) {
  const iconBoxClass =
    tone === 'red' ? 'bg-red-50 text-[#E63946]' : 'bg-orange-50 text-[#F77F00]';
  const btnClass =
    tone === 'red'
      ? 'bg-[#E63946] hover:bg-[#C92A37] shadow-md shadow-[#E63946]/25'
      : 'bg-[#F77F00] hover:bg-[#e07200]';

  return (
    <div
      className={`bg-white rounded-[24px] text-center border border-gray-100 ${
        compact ? 'p-8' : 'p-8 mt-8'
      }`}
    >
      <div
        className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3 ${iconBoxClass}`}
      >
        <Icon className="w-8 h-8" strokeWidth={1.9} />
      </div>
      <h2 className="text-[17px] font-extrabold text-[#1A1A2E]">{title}</h2>
      <p className="mt-1 text-[13px] text-[#6B7280] max-w-[260px] mx-auto leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className={`mt-5 h-11 px-6 rounded-xl text-white text-[13.5px] font-bold cursor-pointer transition-colors ${btnClass}`}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
