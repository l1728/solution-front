import MenuItemCard from "./MenuItemCard";

type Props = {
  isExpanded: boolean;
  onToggleExpand: () => void;
};

const categories = [
  "Популярне",
  "Холодні закуски",
  "Гарячі страви",
  "Напої",
  "Десерти",
];

const items = [
  {
    name: "Український борщ",
    description: "Яловичий бульйон, буряк, пампушки, часник і сметана.",
    price: "280 ₴",
    emoji: "🍲",
  },
  {
    name: "Сало домашнє",
    description: "Подається з житнім хлібом, гірчицею та зеленню.",
    price: "190 ₴",
    emoji: "🥓",
  },
  {
    name: "Вареники з картоплею та грибами",
    description: "Домашні вареники з ніжною начинкою та смаженою цибулею.",
    price: "220 ₴",
    emoji: "🥟",
  },
  {
    name: "Котлета по-київськи",
    description: "Класична котлета з вершковим маслом та зеленню.",
    price: "320 ₴",
    emoji: "🍗",
  },
  {
    name: "Горілка особлива",
    description: "Охолоджена подача 50 мл.",
    price: "80 ₴",
    emoji: "🥃",
  },
];

export default function MenuBottomSheet({ isExpanded, onToggleExpand }: Props) {
  return (
    <section className="mt-3 h-full overflow-y-auto rounded-t-[36px] border border-white/10 bg-[#181310]/95 p-4 shadow-2xl backdrop-blur-2xl">
      <button
        type="button"
        onClick={onToggleExpand}
        className="mx-auto mb-4 flex h-6 w-24 items-center justify-center"
        aria-label={isExpanded ? "Зменшити меню" : "Розгорнути меню"}
      >
        <span className="h-1.5 w-12 rounded-full bg-white/25 transition group-hover:bg-white/40" />
      </button>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#cba77d]">
            AURUM MENU
          </p>
          <h2 className="mt-1 text-2xl font-light text-[#f4eadf]">Меню</h2>
        </div>

        <p className="text-xs text-[#c7b8a8]/60">
          {isExpanded ? "Згорнути" : "Розгорнути"}
        </p>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {categories.map((category, index) => (
          <button
            key={category}
            className={`shrink-0 rounded-full px-4 py-2 text-xs ${
              index === 0
                ? "bg-[#d6b17c] text-[#19120e]"
                : "bg-white/10 text-[#d8c8b8]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <MenuItemCard key={item.name} {...item} />
        ))}
      </div>
    </section>
  );
}
