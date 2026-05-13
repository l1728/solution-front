import { Clock3, MapPin, UtensilsCrossed } from "lucide-react";

type Props = {
  onMenuClick: () => void;
};

export default function InfoCards({ onMenuClick }: Props) {
  return (
    <section className="mt-5 grid grid-cols-3 gap-2">
      <div className="rounded-2xl border border-white/10 bg-[#2a211c]/60 p-3 backdrop-blur-xl">
        <div className="mb-1 flex items-center gap-2 text-[#d8c2a6]">
          <Clock3 size={14} />
          <span className="text-[11px]">12:00 — 00:00</span>
        </div>
        <p className="text-[10px] text-[#c7b8a8]/70">Щодня</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#2a211c]/60 p-3 backdrop-blur-xl">
        <div className="mb-1 flex items-center gap-2 text-[#d8c2a6]">
          <MapPin size={14} />
          <span className="text-[11px]">вул. Золота, 1</span>
        </div>
        <p className="text-[10px] text-[#c7b8a8]/70">Київ</p>
      </div>

      <button
        onClick={onMenuClick}
        className="rounded-2xl border border-[#d6b17c]/30 bg-[#d6b17c]/20 p-3 text-left backdrop-blur-xl"
      >
        <div className="mb-1 flex items-center gap-2 text-[#ead4b8]">
          <UtensilsCrossed size={14} />
          <span className="text-[11px]">Меню</span>
        </div>
        <p className="text-[10px] text-[#c7b8a8]/70">Відкрити</p>
      </button>
    </section>
  );
}
