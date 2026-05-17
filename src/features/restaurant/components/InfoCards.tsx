import { MapPin, ShoppingBag, UtensilsCrossed } from "lucide-react";

type Props = {
  onMenuClick: () => void;
  onOrderClick: () => void;
  orderQuantity: number;
  orderTotal: number;
};

export default function InfoCards({
  onMenuClick,
  onOrderClick,
  orderQuantity,
  orderTotal,
}: Props) {
  return (
    <section className="mt-5 grid grid-cols-[1.65fr_1fr_1fr] gap-2">
      <div className="flex min-h-[58px] flex-col justify-center rounded-2xl border border-white/10 bg-[#2a211c]/60 px-3 py-2 backdrop-blur-xl">
        <div className="mb-1 flex items-center gap-2 text-[#d8c2a6]">
          <MapPin size={14} />
          <span className="truncate text-[11px]">вул. Золота, Київ</span>
        </div>
        <p className="text-[10px] text-[#c7b8a8]/70">Щодня · 12:00 — 00:00</p>
      </div>

      <button
        onClick={onMenuClick}
        className="flex min-h-[58px] flex-col justify-center rounded-2xl border border-[#d6b17c]/30 bg-[#d6b17c]/20 px-3 py-2 text-left backdrop-blur-xl"
      >
        <div className="mb-1 flex items-center gap-2 text-[#ead4b8]">
          <UtensilsCrossed size={14} />
          <span className="text-[11px]">Меню</span>
        </div>
        <p className="text-[10px] text-[#c7b8a8]/70">Відкрити</p>
      </button>

      <button
        onClick={onOrderClick}
        disabled={orderQuantity === 0}
        className="flex min-h-[58px] flex-col justify-center rounded-2xl border border-[#d6b17c]/30 bg-[#211b17]/80 px-3 py-2 text-left backdrop-blur-xl disabled:opacity-45"
      >
        <div className="mb-1 flex items-center gap-2 text-[#ead4b8]">
          <ShoppingBag size={14} />
          <span className="text-[11px]">Замовлення</span>
        </div>

        <p className="truncate text-[10px] font-semibold text-[#f3eadf]">
          {orderQuantity} поз.
        </p>

        <p className="text-[10px] text-[#d6b17c]">${orderTotal}</p>
      </button>
    </section>
  );
}
