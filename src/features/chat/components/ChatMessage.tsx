type Props = {
  type: "ai" | "user";
  text: string;
};

export default function ChatMessage({ type, text }: Props) {
  const isUser = type === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-[26px] px-4 py-3 shadow-2xl backdrop-blur-xl ${
          isUser
            ? "bg-[#8d6b4f]/80 text-[#f6ede3]"
            : "border border-white/10 bg-[#2a211c]/70 text-[#f3eadf]"
        }`}
      >
        {!isUser && (
          <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-[#cba77d]">
            AI-ОФІЦІАНТ
          </p>
        )}

        <p className="whitespace-pre-line text-[15px] leading-7">{text}</p>
      </div>
    </div>
  );
}
