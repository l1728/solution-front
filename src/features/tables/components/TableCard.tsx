import Image from "next/image";
import { Users } from "lucide-react";

type TableStatus = "FREE" | "RESERVED" | "OCCUPIED" | "CLEANING" | string;

type Props = {
  tableNumber: number;
  seats: number;
  status?: TableStatus;
  statusLabel?: string;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

function getStatusStyle(status: TableStatus) {
  if (status === "FREE") {
    return {
      dot: "bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.95)]",
      ring: "bg-emerald-400/20 ring-emerald-300/40",
      text: "text-emerald-300",
      border: "hover:border-emerald-400/50",
    };
  }

  if (status === "CLEANING") {
    return {
      dot: "bg-orange-400 shadow-[0_0_16px_rgba(251,146,60,0.9)]",
      ring: "bg-orange-400/20 ring-orange-300/40",
      text: "text-orange-300",
      border: "border-orange-400/25",
    };
  }

  if (status === "OCCUPIED") {
    return {
      dot: "bg-red-400 shadow-[0_0_16px_rgba(248,113,113,0.9)]",
      ring: "bg-red-400/20 ring-red-300/40",
      text: "text-red-300",
      border: "border-red-400/25",
    };
  }

  return {
    dot: "bg-yellow-400 shadow-[0_0_16px_rgba(250,204,21,0.9)]",
    ring: "bg-yellow-400/20 ring-yellow-300/40",
    text: "text-yellow-300",
    border: "border-yellow-400/25",
  };
}

export default function TableCard({
  tableNumber,
  seats,
  status = "FREE",
  statusLabel = "Вільний",
  selected = false,
  disabled = false,
  onClick,
}: Props) {
  const style = getStatusStyle(status);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`group relative min-w-[165px] overflow-hidden rounded-[28px] border text-left shadow-2xl transition ${
        disabled ? "cursor-not-allowed opacity-60" : "active:scale-[0.98]"
      } ${
        selected
          ? "border-emerald-400/70 shadow-emerald-500/20"
          : `border-white/10 ${style.border}`
      }`}
    >
      <div className="relative h-[180px]">
        <Image
          src={`/tables/table-${seats}.png`}
          alt={`Table ${tableNumber}`}
          fill
          sizes="165px"
          className={`object-cover transition duration-500 ${
            disabled ? "grayscale" : "group-hover:scale-105"
          }`}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

        <div
          className={`absolute left-4 top-4 z-10 flex h-6 w-6 items-center justify-center rounded-full ring-1 ${style.ring}`}
        >
          <span className={`h-3 w-3 rounded-full ${style.dot}`} />
        </div>

        <div className="absolute inset-x-0 bottom-0 z-20 p-4">
          <h3 className="text-lg font-semibold text-[#fff4e8]">
            Столик {tableNumber}
          </h3>

          <div className="mt-2 flex items-center gap-2 text-sm text-[#e2d0bd]">
            <Users size={15} className="text-[#d6b17c]" />
            <span>{seats} місця</span>
          </div>

          <p className={`mt-2 text-[11px] font-medium ${style.text}`}>
            {statusLabel}
          </p>
        </div>

        {disabled && <div className="absolute inset-0 z-10 bg-black/20" />}

        {selected && (
          <div className="absolute inset-0 rounded-[28px] ring-2 ring-inset ring-emerald-400/80" />
        )}
      </div>
    </button>
  );
}
