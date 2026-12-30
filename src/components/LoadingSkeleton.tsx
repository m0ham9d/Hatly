interface LoadingSkeletonProps {
  count?: number;
}

export function LoadingSkeleton({ count = 2 }: LoadingSkeletonProps) {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="جاري التحميل">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-[24px] overflow-hidden border border-gray-100 shadow-xs animate-pulse"
        >
          <div className="w-full aspect-[16/9] bg-gray-200/80" />
          <div className="px-4 pt-3.5 pb-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="h-4 w-36 rounded-lg bg-gray-200" />
              <div className="h-4 w-16 rounded-lg bg-gray-200" />
            </div>
            <div className="h-3 w-4/5 rounded-md bg-gray-100" />
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <div className="h-5 w-28 rounded-md bg-gray-100" />
              <div className="h-4 w-16 rounded-md bg-gray-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
