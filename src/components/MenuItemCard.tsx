type Props = {
  name: string;
  description: string;
  price: string;
  emoji: string;
};

export default function MenuItemCard({
  name,
  description,
  price,
  emoji,
}: Props) {
  return (
    <article className="flex gap-3 rounded-[24px] border border-white/10 bg-[#2a211c]/70 p-3 backdrop-blur-xl">
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[20px] bg-gradient-to-br from-[#6b4a35] to-[#1a1411] text-3xl">
        {emoji}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-[#f4eadf]">{name}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#c7b8a8]">
          {description}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#d6b17c]">{price}</span>

          <button className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d6b17c] text-xl font-light text-[#19120e]">
            +
          </button>
        </div>
      </div>
    </article>
  );
}
