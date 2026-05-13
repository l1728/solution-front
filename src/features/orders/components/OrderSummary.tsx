export default function OrderSummary() {
  return (
    <section className="rounded-[30px] border border-[#d6b17c]/30 bg-[#2a211c]/75 p-4 shadow-2xl backdrop-blur-xl">
      <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#cba77d]">
        Моє замовлення
      </p>

      <div className="space-y-3">
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-[#f4eadf]">Український борщ</span>
          <span className="text-[#c7b8a8]">2 порції</span>
          <span className="font-semibold text-[#d6b17c]">560 ₴</span>
        </div>

        <div className="flex justify-between gap-3 text-sm">
          <span className="text-[#f4eadf]">Сало домашнє</span>
          <span className="text-[#c7b8a8]">1 порція</span>
          <span className="font-semibold text-[#d6b17c]">190 ₴</span>
        </div>

        <div className="flex justify-between gap-3 text-sm">
          <span className="text-[#f4eadf]">Настоянка на журавлині</span>
          <span className="text-[#c7b8a8]">50 мл</span>
          <span className="font-semibold text-[#d6b17c]">95 ₴</span>
        </div>
      </div>

      <div className="my-4 h-px bg-white/10" />

      <div className="flex items-center justify-between">
        <span className="text-sm text-[#c7b8a8]">Разом</span>
        <span className="text-xl font-semibold text-[#f4eadf]">845 ₴</span>
      </div>

      <div className="mt-4 rounded-2xl bg-[#15110f]/70 p-3">
        <p className="text-xs text-[#c7b8a8]">Статус</p>
        <p className="mt-1 text-sm font-medium text-[#d6b17c]">В очікуванні</p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2">
        <button className="rounded-full bg-[#d6b17c] px-4 py-3 text-sm font-semibold text-[#19120e]">
          Оплатити зараз карткою
        </button>

        <button className="rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-[#f4eadf]">
          Оплатити офіціанту
        </button>
      </div>
    </section>
  );
}
