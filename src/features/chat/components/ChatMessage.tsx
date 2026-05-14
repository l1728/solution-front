type Props = {
  type: "ai" | "user";
  text: string;
};

export default function ChatMessage({ type, text }: Props) {
  const isUser = type === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="mt-5 h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#d6b17c]/30 bg-[#2a211c]">
          <img
            src="/waiter-avatar.png"
            alt="AI waiter"
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      )}

      <div className={`max-w-[78%] ${isUser ? "items-end" : "items-start"}`}>
        {!isUser && (
          <p className="mb-1 ml-1 text-[10px] uppercase tracking-[0.22em] text-[#cba77d]">
            AI-ОФІЦІАНТ
          </p>
        )}

        <div
          className={`glass-card rounded-[22px] px-4 py-3 shadow-[0_18px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl ${
            isUser
              ? "rounded-br-md bg-[#8a684e] text-[#fffaf5]"
              : " rounded-bl-md border border-[#6f5847]/30 text-[#f4eadf]"
          }`}
        >
          <p className="whitespace-pre-line text-[14px] leading-[1.65]">
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}
