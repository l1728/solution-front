"use client";

import { useState } from "react";

type MenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  calories?: number;
  portion?: string;
  imageUrl?: string;
  allergens: string[];
};

type Props = {
  onClose: () => void;
  menu?: MenuItem[];
  onAddToOrder: (item: MenuItem) => void;
};

const categoryLabels: Record<string, string> = {
  soups: "Супи",
  dumplings: "Вареники",
  "main-courses": "Гарячі страви",
  "cold-appetizers": "Холодні закуски",
  drinks: "Напої",
  desserts: "Десерти",
  bakery: "Випічка",
};

export default function MenuBottomSheet({
  onClose,
  menu,
  onAddToOrder,
}: Props) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const menuItems = menu ?? [];
  const categories = Array.from(
    new Set(menuItems.map((item) => item.category)),
  );

  const visibleItems = activeCategory
    ? menuItems.filter((item) => item.category === activeCategory)
    : menuItems;

  return (
   <section className="flex h-full flex-col overflow-hidden rounded-t-[36px] border border-b-0 border-white/10 bg-[#181310]/95 p-4 shadow-2xl backdrop-blur-2xl">
      <button
        type="button"
        onClick={onClose}
        className="mx-auto mb-2 flex h-2 w-24 items-center justify-center"
      >
        <span className="h-1.5 w-12 rounded-full bg-white/25" />
      </button>

      <div className="mb-4 flex items-center justify-between">
        <div>
          {/* <p className="text-[11px] uppercase tracking-[0.25em] text-[#cba77d]">
            AURUM MENU
          </p> */}
          <h2 className="mt-1 text-2xl font-light text-[#f4eadf]">Меню</h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white/10 px-3 py-1.5 text-xs text-[#c7b8a8]"
        >
          Закрити
        </button>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() =>
              setActiveCategory((prev) => (prev === category ? null : category))
            }
            className={`shrink-0 rounded-full px-4 py-2 text-xs ${
              activeCategory === category
                ? "bg-[#d6b17c] text-[#19120e]"
                : "bg-white/10 text-[#d8c8b8]"
            }`}
          >
            {categoryLabels[category] ?? category}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
  {visibleItems.map((item) => (
          <div
            key={item.id}
            className="flex gap-3 rounded-3xl border border-white/10 bg-white/10 p-3 backdrop-blur-xl"
          >
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-20 w-20 shrink-0 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#3a2b22] text-3xl">
                🍽️
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#f3eadf]">
                  {item.name}
                </h3>

                <span className="shrink-0 text-sm font-semibold text-[#d6b17c]">
                  ${item.price}
                </span>
              </div>

              <p className="mt-1 line-clamp-2 text-xs text-[#c7b8a8]">
                {item.description}
              </p>

              <div className="mt-2 flex flex-wrap gap-1 text-[10px] text-[#c7b8a8]/80">
                {item.calories && <span>{item.calories} kcal</span>}
                {item.portion && <span>· {item.portion}</span>}
                {item.allergens.length > 0 && (
                  <span>· allergens: {item.allergens.join(", ")}</span>
                )}
              </div>

              <button
                onClick={() => onAddToOrder(item)}
                className="mt-3 rounded-full bg-[#d6b17c] px-4 py-1.5 text-xs font-semibold text-[#18120e]"
              >
                + Додати
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
