import Image from "next/image";
import { Users } from "lucide-react";

type Props = {
  tableNumber: number;
  seats: number;
  selected?: boolean;
  onClick?: () => void;
};

export default function TableCard({
  tableNumber,
  seats,
  selected = false,
  onClick,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative min-w-[165px] overflow-hidden rounded-[28px] border text-left shadow-2xl transition active:scale-[0.98] ${
        selected
          ? "border-emerald-400/70 shadow-emerald-500/20"
          : "border-white/10 hover:border-emerald-400/50"
      }`}
    >
      <div className="relative h-[180px]">
        <Image
          src={`/tables/table-${seats}.png`}
          alt={`Table ${tableNumber}`}
          fill
          sizes="165px"
          className="object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />

        <div className="absolute left-4 top-4 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/20 ring-1 ring-emerald-300/40">
          <span className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.95)]" />
        </div>

        <div className="absolute inset-x-0 bottom-0 z-20 p-4">
          <h3 className="text-lg font-semibold text-[#fff4e8]">
            Столик {tableNumber}
          </h3>

          <div className="mt-2 flex items-center gap-2 text-sm text-[#e2d0bd]">
            <Users size={15} className="text-[#d6b17c]" />
            <span>{seats} місця</span>
          </div>

          <p className="mt-2 text-[11px] text-emerald-300">Доступний</p>
        </div>

        {selected && (
          <div className="absolute inset-0 rounded-[28px] ring-2 ring-inset ring-emerald-400/80" />
        )}
      </div>
    </button>
  );
}
