import { useState } from 'react';
import {
  Check,
  Copy,
  Heart,
  MapPin,
  ReceiptText,
  RotateCcw,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { ASWAN_DISTRICTS } from '../data/aswanData';
import type { OrderRecord, Restaurant, UserProfile } from '../types/hatly';
import {
  TRACKING_STEPS,
  formatEGP,
  formatShortOrderTime,
  getPaymentMethodLabel,
} from '../utils/hatlyLogic';
import { RestaurantCard } from './RestaurantCard';

interface FavoritesTabProps {
  restaurants: Restaurant[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRestaurant: (id: string) => void;
  onBrowseHome: () => void;
  hasCartItems: boolean;
}

export function FavoritesTab({
  restaurants,
  favorites,
  onToggleFavorite,
  onSelectRestaurant,
  onBrowseHome,
  hasCartItems,
}: FavoritesTabProps) {
  const favRestaurants = restaurants.filter((r) => favorites.includes(r.id));

  return (
    <div className={`min-h-screen w-full bg-[#FAFAFA] px-4 pt-6 ${hasCartItems ? 'pb-[160px]' : 'pb-[96px]'}`}>
      <h1 className="text-[22px] font-extrabold text-[#1A1A2E] mb-4">المطاعم المفضلة</h1>

      {favRestaurants.length === 0 ? (
        <div className="bg-white rounded-[24px] p-8 mt-8 text-center border border-gray-100">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-[#E63946] flex items-center justify-center mx-auto mb-3">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-[17px] font-extrabold text-[#1A1A2E]">قائمة المفضلة فاضية</h2>
          <p className="mt-1 text-[13px] text-[#6B7280]">
            اضغط على علامة القلب على أي مطعم لحفظه هنا للطلب السريع لاحقاً
          </p>
          <button
            type="button"
            onClick={onBrowseHome}
            className="mt-5 h-11 px-6 rounded-xl bg-[#F77F00] text-white text-[13.5px] font-bold cursor-pointer"
          >
            استكشف المطاعم
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {favRestaurants.map((rest) => (
            <RestaurantCard
              key={rest.id}
              restaurant={rest}
              isFavorite
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectRestaurant}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface OrdersTabProps {
  orders: OrderRecord[];
  onTrackOrder: (orderId: string) => void;
  onRateOrder: (orderId: string) => void;
  onReorder: (order: OrderRecord) => void;
  onBrowseHome: () => void;
  hasCartItems: boolean;
}

export function OrdersTab({
  orders,
  onTrackOrder,
  onRateOrder,
  onReorder,
  onBrowseHome,
  hasCartItems,
}: OrdersTabProps) {
  return (
    <div className={`min-h-screen w-full bg-[#FAFAFA] px-4 pt-6 ${hasCartItems ? 'pb-[160px]' : 'pb-[96px]'}`}>
      <h1 className="text-[22px] font-extrabold text-[#1A1A2E] mb-4">طلباتي</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-[24px] p-8 mt-8 text-center border border-gray-100">
          <div className="w-16 h-16 rounded-2xl bg-orange-50 text-[#F77F00] flex items-center justify-center mx-auto mb-3">
            <ReceiptText className="w-8 h-8" />
          </div>
          <h2 className="text-[17px] font-extrabold text-[#1A1A2E]">لا توجد طلبات بعد</h2>
          <p className="mt-1 text-[13px] text-[#6B7280]">
            اطلب أول أوردر الآن واستخدم كود HATLY30 لخصم 30%
          </p>
          <button
            type="button"
            onClick={onBrowseHome}
            className="mt-5 h-11 px-6 rounded-xl bg-[#E63946] text-white text-[13.5px] font-bold cursor-pointer"
          >
            اطلب الآن
          </button>
        </div>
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
                          isActive
                            ? 'bg-orange-50 text-[#F77F00]'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {statusInfo.title}
                      </span>
                    </div>
                    <h2 className="mt-1 text-[15.5px] font-extrabold text-[#1A1A2E]">
                      {order.restaurantName}
                    </h2>
                    <p className="text-[11.5px] text-[#6B7280] mt-0.5">
                      {formatShortOrderTime(order.createdAt)} ·{' '}
                      {getPaymentMethodLabel(order.paymentMethod)}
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

interface ProfileTabProps {
  profile: UserProfile;
  address: string;
  onUpdateProfile: (profile: UserProfile) => void;
  onChangeAddress: (address: string) => void;
  onReplayIntro: () => void;
  hasCartItems: boolean;
}

export function ProfileTab({
  profile,
  address,
  onUpdateProfile,
  onChangeAddress,
  onReplayIntro,
  hasCartItems,
}: ProfileTabProps) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState(false);

  const handleSave = () => {
    onUpdateProfile({
      name: name.trim() || 'عميل هاتلي',
      phone: phone.trim(),
      defaultDistrict: address,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div className={`min-h-screen w-full bg-[#FAFAFA] px-4 pt-6 ${hasCartItems ? 'pb-[160px]' : 'pb-[96px]'}`}>
      <h1 className="text-[22px] font-extrabold text-[#1A1A2E] mb-4">الحساب</h1>

      {/* Profile Header Card */}
      <div className="bg-[#1A1A2E] text-white rounded-[24px] p-4 flex items-center gap-3.5 shadow-md shadow-[#1A1A2E]/10">
        <div className="w-14 h-14 rounded-full bg-[#F77F00] text-white flex items-center justify-center shrink-0">
          <User className="w-7 h-7" />
        </div>
        <div className="min-w-0">
          <h2 className="text-[17px] font-extrabold truncate">{profile.name}</h2>
          <p className="text-[12.5px] text-white/75 truncate mt-0.5">{address}</p>
        </div>
      </div>

      {/* Promo Card */}
      <div className="mt-4 bg-orange-50 border border-orange-200/70 rounded-[20px] p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Sparkles className="w-5 h-5 text-[#F77F00] shrink-0" />
          <div className="min-w-0">
            <p className="text-[13px] font-extrabold text-[#1A1A2E]">كود خصم 30% متاح</p>
            <p className="text-[11.5px] text-[#6B7280]" dir="ltr">
              HATLY30
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (navigator.clipboard) navigator.clipboard.writeText('HATLY30').catch(() => {});
            setCopiedPromo(true);
            window.setTimeout(() => setCopiedPromo(false), 1600);
          }}
          className="h-9 px-3.5 rounded-xl bg-[#F77F00] text-white text-[12px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          {copiedPromo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedPromo ? 'تم النسخ' : 'نسخ'}</span>
        </button>
      </div>

      {/* Account form */}
      <section className="mt-4 bg-white rounded-[24px] p-4 border border-gray-100 space-y-3">
        <h3 className="text-[15px] font-extrabold text-[#1A1A2E]">البيانات الشخصية</h3>

        <div>
          <label htmlFor="profile-name" className="block text-[12px] font-bold text-[#6B7280] mb-1">
            الاسم
          </label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 rounded-xl border border-gray-200 px-3.5 text-[13.5px] focus:outline-none focus:border-[#F77F00]"
          />
        </div>

        <div>
          <label htmlFor="profile-phone" className="block text-[12px] font-bold text-[#6B7280] mb-1">
            رقم الموبايل
          </label>
          <input
            id="profile-phone"
            type="tel"
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01012345678"
            className="w-full h-11 rounded-xl border border-gray-200 px-3.5 text-[13.5px] text-right focus:outline-none focus:border-[#F77F00]"
          />
        </div>

        <div>
          <label htmlFor="profile-district" className="block text-[12px] font-bold text-[#6B7280] mb-1">
            المنطقة الافتراضية
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#F77F00]" />
            <select
              id="profile-district"
              value={address}
              onChange={(e) => onChangeAddress(e.target.value)}
              className="w-full h-11 rounded-xl border border-gray-200 bg-white pr-9 pl-3 text-[13.5px] font-medium focus:outline-none focus:border-[#F77F00]"
            >
              {ASWAN_DISTRICTS.includes(address) ? null : (
                <option value={address}>{address}</option>
              )}
              {ASWAN_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full h-11 rounded-xl bg-[#1A1A2E] hover:bg-[#111827] text-white text-[13.5px] font-bold cursor-pointer transition-colors"
        >
          {savedToast ? 'تم حفظ التعديلات ✓' : 'حفظ البيانات'}
        </button>
      </section>

      <button
        type="button"
        onClick={onReplayIntro}
        className="mt-4 w-full h-12 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 text-[#1A1A2E] text-[13.5px] font-bold cursor-pointer transition-colors"
      >
        عرض شاشة البداية (Splash)
      </button>
    </div>
  );
}
