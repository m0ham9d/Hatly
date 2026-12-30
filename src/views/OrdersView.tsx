import { ReceiptText, RotateCcw, Star } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import {
  TRACKING_STEPS,
  formatEGP,
  formatShortOrderTime,
  getPaymentMethodLabel,
} from '../services/hatlyLogic';
import type { OrderRecord } from '../types/hatly';

interface OrdersViewProps {
  orders: OrderRecord[];
  onTrackOrder: (orderId: string) => void;
  onRateOrder: (orderId: string) => void;
  onReorder: (order: OrderRecord) => void;
  onBrowseHome: () => void;
  hasCartItems: boolean;
}

export function OrdersView({
  orders,
  onTrackOrder,
  onRateOrder,
  onReorder,
  onBrowseHome,
  hasCartItems,
}: OrdersViewProps) {
  return (
    <div
      className={`min-h-screen w-full overflow-x-clip bg-[#FAFAFA] px-4 pt-6 ${
        hasCartItems ? 'pb-[160px]' : 'pb-[96px]'
      }`}
    >
      <h1 className="text-[22px] font-extrabold text-[#1A1A2E] mb-4">طلباتي</h1>

      {orders.length === 0 ? (
        <EmptyState
          Icon={ReceiptText}
          tone="red"
          title="لا توجد طلبات بعد"
          description="اطلب أول أوردر الآن واستخدم كود HATLY30 لخصم 30%"
          actionLabel="اطلب الآن"
          onAction={onBrowseHome}
        />
      ) : (
        <div className="space-y-3.5">
          {orders.map((order) => {
            const isActive = order.statusStep < 3;
            const statusInfo = TRACKING_STEPS[order.statusStep];

            return (
              <div
                key={order.id}
                className="bg-white rounded-[24px] p-4 border border-gray-100 shadow-[0_4px_18px_-10px_rgba(26,26,46,0.1)] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-black text-[#1A1A2E] tabular-nums" dir="ltr">
                        {order.id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          isActive ? 'bg-orange-50 text-[#F77F00]' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {statusInfo.title}
                      </span>
                    </div>
                    <h2 className="mt-1 text-[15.5px] font-extrabold text-[#1A1A2E]">
                      {order.restaurantName}
                    </h2>
                    <p className="text-[11.5px] text-[#6B7280] mt-0.5">
                      {formatShortOrderTime(order.createdAt)} · {getPaymentMethodLabel(order.paymentMethod)}
                    </p>
                  </div>
                  <span className="text-[15px] font-black text-[#E63946] tabular-nums shrink-0">
                    {formatEGP(order.total)}
                  </span>
                </div>

                <p className="text-[12px] text-[#6B7280] line-clamp-1">
                  {order.items.map((e) => `${e.quantity}× ${e.item.name}`).join('، ')}
                </p>

                <div className="flex gap-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => onTrackOrder(order.id)}
                    className={`flex-1 h-10 rounded-xl text-[13px] font-bold cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#E63946] hover:bg-[#C92A37] text-white'
                        : 'bg-gray-100 hover:bg-gray-200 text-[#1A1A2E]'
                    }`}
                  >
                    {isActive ? 'تتبع الطلب الآن' : 'عرض التفاصيل'}
                  </button>
                  {!isActive ? (
                    <button
                      type="button"
                      onClick={() => onRateOrder(order.id)}
                      className="h-10 px-3 rounded-xl border border-amber-200 bg-amber-50/70 text-[#B45309] hover:bg-amber-100 text-[12.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors tabular-nums"
                    >
                      <Star className="w-3.5 h-3.5 fill-[#F77F00] text-[#F77F00]" />
                      <span>{order.rating ? `${order.rating.foodRating}/5` : 'قيّم'}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onReorder(order)}
                    className="h-10 px-3.5 rounded-xl border border-[#F77F00] text-[#F77F00] hover:bg-orange-50 text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>إعادة</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
