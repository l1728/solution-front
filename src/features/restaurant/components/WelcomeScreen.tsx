import Image from "next/image";
import Link from "next/link";

export default function WelcomeScreen() {
  return (
    <main className="min-h-screen bg-[#120f0d] text-[#f3eadf]">
      <div className="relative mx-auto min-h-screen max-w-[430px] overflow-hidden bg-gradient-to-b from-[#3a2a20] via-[#181310] to-[#0f0c0a]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#b98b5d33,transparent_45%)]" />
        <div className="absolute inset-0 bg-black/30" />

        <Image
          src="/girl.png"
          alt="AI waitress"
          width={420}
          height={700}
          priority
          className="absolute  bottom-[210px] right-[0px] z-100 w-[330px] object-contain"
        />

        <div className="relative z-20 flex min-h-screen flex-col px-5 pb-8 pt-10">
          <div className="text-center">
            <h1 className="text-[52px] font-light tracking-[0.35em] text-[#e8d5bd]">
              AURUM
            </h1>
            <p className="-mt-1 text-[10px] uppercase tracking-[0.45em] text-[#c9b39a]/70">
              Restaurant & Lounge
            </p>
          </div>

          <div className="mt-auto rounded-[36px] border border-white/10 bg-[#211913]/70 p-5 shadow-2xl backdrop-blur-2xl">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#cba77d]">
              AI-ОФІЦІАНТ <span className="text-emerald-400">●</span>
            </p>

            <h2 className="mt-4 text-4xl font-light leading-tight">
              Вітаємо у <br />
              <span className="font-serif text-[#e8d5bd]">AURUM</span>
            </h2>

            <p className="mt-4 max-w-[230px] text-sm leading-7 text-[#e8ddd0]">
              Я ваш AI-офіціант і допоможу обрати столик та оформити замовлення
            </p>

            <div className="mt-7 rounded-[26px] bg-[#171310]/80 p-4 shadow-xl">
              <p className="text-sm leading-6 text-[#f3eadf]">
                Привіт! Готові обрати ідеальний столик для вашого вечора?
              </p>
            </div>

            <Link
              href="/chat"
              className="mt-6 flex w-full items-center justify-center rounded-full bg-[#ead4b8] px-5 py-4 text-sm font-semibold text-[#18120e] shadow-xl"
            >
              Почати →
            </Link>
          </div>

          <p className="mt-5 text-center text-xs text-[#c7b8a8]/70">
            Швидко · Зручно · Без черг
          </p>
        </div>
      </div>
    </main>
  );
}
