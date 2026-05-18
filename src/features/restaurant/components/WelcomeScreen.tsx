import Image from "next/image";
import Link from "next/link";

export default function WelcomeScreen() {
  return (
    <main className="min-h-screen bg-black text-[#f3eadf]">
      <div className="relative mx-auto min-h-screen max-w-[430px] overflow-hidden bg-[#120f0d]">
        <Image
          src="/restaurant-bg.jpeg"
          alt="Restaurant interior"
          fill
          priority
          className="object-cover opacity-55"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-[#20160f]/30 to-black/70" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#d6b17c22,transparent_55%)]" />

        {/* <button className="absolute right-6 top-14 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/25 text-[#ead4b8] backdrop-blur-xl">
          ♙
        </button> */}

        <div className="relative z-20 flex min-h-screen flex-col px-6 pb-8 pt-16">
          <div className="text-center">
            <h1 className="font-serif text-[54px] font-light tracking-[0.28em] text-[#ead8c0] drop-shadow-2xl">
              AURUM
            </h1>
            <p className="-mt-1 text-[10px] uppercase tracking-[0.42em] text-[#ead8c0]/75">
              Restaurant & Lounge
            </p>
          </div>

          <div className="glass-card welcome-card relative mt-auto rounded-[34px] p-6">
            <Image
              src="/girl.png"
              alt="AI waitress"
              width={360}
              height={520}
              priority
              className="absolute top-[clamp(-200px,-18vh,-90px)] right-[-33px] z-30 w-[clamp(560px,170vw,810px)] object-contain"
            />
            <div className="relative z-30">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#d8bd98]">
                AI-ОФІЦІАНТ <span className="text-emerald-400">●</span>
              </p>

              <h2 className="mt-6 text-[40px] font-light leading-[1.12] text-[#f4eadf]">
                Вітаємо у <br />
                <span className="font-serif text-[#ead8c0]">AURUM</span>
              </h2>

              <p className="mt-5 max-w-[210px] text-sm leading-7 text-[#eadfd2]/90">
                Я ваш AI-офіціант і допоможу обрати столик та оформити
                замовлення
              </p>

              <div className="mt-24 flex items-center gap-4 rounded-[26px] border border-white/10 bg-[#15110f]/80 p-4 shadow-2xl backdrop-blur-xl">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#ead4b8]/20 bg-white/5 text-xl">
                  ✧
                </div>

                <p className="text-sm leading-6 text-[#f3eadf]">
                  Привіт! Готові обрати ідеальний столик для вашого вечора?
                </p>
              </div>

              <Link
                href="/chat"
                className="mt-7 flex w-full items-center justify-between rounded-full bg-[#ead4b8] px-7 py-4 text-base font-semibold text-[#18120e] shadow-[0_18px_45px_rgba(0,0,0,0.35)]"
              >
                <span className="flex-1 text-center">Почати</span>
                <span>→</span>
              </Link>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-[#c7b8a8]/60">
            Швидко · Зручно · Без черг
          </p>
        </div>
      </div>
    </main>
  );
}
