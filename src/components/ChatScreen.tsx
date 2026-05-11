"use client";

import { useEffect, useRef, useState } from "react";
import RestaurantHeader from "./RestaurantHeader";
import InfoCards from "./InfoCards";
import ChatMessage from "./ChatMessage";
import TableCard from "./TableCard";
import MenuBottomSheet from "./MenuBottomSheet";
import { ChatMessageDto, TableDto } from "../../lib/api";
import { useRestaurantTables } from "../../hooks/useRestaurantTables";
import { useReserveTable } from "../../hooks/useReserveTable";
import { useSendMessage } from "../../hooks/useSendMessage";
import { useWaiterStore } from "../../store/waiterStore";
import { useSessionMessages } from "../../hooks/useSessionMessages";

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessageDto[]>([]);
  const [input, setInput] = useState("");
  const [showTables, setShowTables] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const {
    sessionId,
    selectedTable,
    messages: storedMessages,
    hasHydrated,
    setSessionId,
    setSelectedTable,
    setMessages: setStoredMessages,
    addStoredMessage,
  } = useWaiterStore();

  const { data: savedMessages = [], isLoading: isMessagesLoading } =
    useSessionMessages(sessionId);

  const {
    data,
    isFetching: isTablesLoading,
    refetch: refetchTables,
  } = useRestaurantTables();

  const freeTables = (data ?? []).filter((table) => table.status === "FREE");

  console.log(freeTables);

  const reserveTableMutation = useReserveTable();
  const sendMessageMutation = useSendMessage();

  useEffect(() => {
    if (!hasHydrated) return;

    if (storedMessages.length > 0) {
      setMessages(storedMessages);
      setShowTables(false);
      return;
    }

    const initialMessages: ChatMessageDto[] = [
      {
        id: "welcome",
        sender: "AI",
        content:
          "Вітаю, я ваш AURUM AI-офіціант ✨\nЯк я можу допомогти вам сьогодні?",
        createdAt: new Date().toISOString(),
      },
      {
        id: "tables-offer",
        sender: "AI",
        content:
          "Ось вільні столики на сьогодні. Ви можете одразу обрати зручний варіант.",
        createdAt: new Date().toISOString(),
      },
    ];

    setMessages(initialMessages);
    setStoredMessages(initialMessages);
    setShowTables(true);
    refetchTables();
  }, [hasHydrated]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      chatEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }, 80);

    return () => clearTimeout(timeout);
  }, [
    messages,
    showTables,
    isMenuOpen,
    sendMessageMutation.isPending,
    isTablesLoading,
  ]);

  function addMessage(message: ChatMessageDto) {
    const fullMessage = {
      ...message,
      id: message.id || crypto.randomUUID(),
      createdAt: message.createdAt || new Date().toISOString(),
    };

    setMessages((prev) => [...prev, fullMessage]);
    addStoredMessage(fullMessage);
  }

  async function handleSend(customText?: string) {
    const text = customText || input.trim();
    if (!text) return;

    addMessage({
      sender: "CUSTOMER",
      content: text,
    });

    setInput("");

    const lowerText = text.toLowerCase();

    if (
      lowerText.includes("столик") ||
      lowerText.includes("забронювати") ||
      lowerText.includes("бронь")
    ) {
      await handleShowTables();
      return;
    }

    if (lowerText.includes("меню")) {
      setIsMenuOpen(true);

      addMessage({
        sender: "AI",
        content: "Звісно, відкриваю меню ресторану 👇",
      });

      return;
    }

    if (!sessionId) {
      addMessage({
        sender: "AI",
        content:
          "Спочатку оберіть столик, щоб я міг привʼязати замовлення до вашої сесії.",
      });

      return;
    }

    try {
      const response = await sendMessageMutation.mutateAsync({
        sessionId,
        message: text,
      });

      addMessage({
        sender: "AI",
        content: response.answer,
      });
    } catch {
      addMessage({
        sender: "AI",
        content:
          "Вибачте, зараз не вдалося отримати відповідь від AI-офіціанта.",
      });
    }
  }

  async function handleShowTables() {
    setShowTables(true);

    addMessage({
      sender: "AI",
      content:
        "Чудово! Ось вільні столики на сьогодні. Оберіть зручний варіант для вашого бронювання.",
    });

    const result = await refetchTables();

    console.log("TABLES FROM REFETCH:", result.data);

    if (!result.data || result.data.length === 0) {
      addMessage({
        sender: "AI",
        content: "Столики не прийшли з сервера.",
      });
    }
  }

  async function handleSelectTable(table: TableDto) {
    try {
      const result = await reserveTableMutation.mutateAsync({
        tableId: table.id,
        partySize: table.seats,
      });

      setSessionId(result.sessionId);

      setSelectedTable({
        id: table.id,
        number: table.number,
        seats: table.seats,
      });

      addMessage({
        sender: "CUSTOMER",
        content: `Столик ${table.number}`,
      });

      addMessage({
        sender: "AI",
        content: result.assistantMessage,
      });

      setShowTables(false);
    } catch {
      addMessage({
        sender: "AI",
        content: "Не вдалося забронювати столик. Спробуйте ще раз.",
      });
    }
  }

  return (
    <main className="min-h-screen bg-[#120f0d] text-[#f3eadf]">
      <div className="mx-auto h-screen max-w-[430px] overflow-hidden bg-gradient-to-b from-[#2b211b] via-[#181310] to-[#0f0c0a]">
        <div className="flex h-full flex-col px-4 pb-4 pt-5">
          <div className="sticky top-0 z-30 rounded-b-[28px] bg-[#1b1410]/85 pb-3 backdrop-blur-2xl">
            <RestaurantHeader />
            <InfoCards onMenuClick={() => setIsMenuOpen((prev) => !prev)} />
          </div>

          <section
            className={`min-h-0 flex-1 space-y-4 overflow-y-auto pt-4 transition-all duration-500 ${
              isMenuOpen ? "pb-8" : "pb-5"
            }`}
          >
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                type={message.sender === "CUSTOMER" ? "user" : "ai"}
                text={message.content}
              />
            ))}

            {showTables && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {isTablesLoading && (
                  <p className="text-xs text-[#c7b8a8]/70">
                    Завантажую столики...
                  </p>
                )}

                {!isTablesLoading && freeTables.length === 0 && (
                  <p className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-xs text-[#c7b8a8]">
                    Зараз немає вільних столиків
                  </p>
                )}

                {!isTablesLoading &&
                  freeTables.map((table) => (
                    <TableCard
                      key={table.id}
                      tableNumber={table.number}
                      seats={table.seats}
                      onClick={() => handleSelectTable(table)}
                    />
                  ))}
              </div>
            )}
            {isMessagesLoading && (
              <p className="pl-2 text-xs text-[#c7b8a8]/70">
                Відновлюю вашу сесію...
              </p>
            )}

            {sendMessageMutation.isPending && (
              <p className="pl-2 text-xs text-[#c7b8a8]/70">
                AI-офіціант друкує...
              </p>
            )}
            <div ref={chatEndRef} className="h-4" />
          </section>

          <div className="z-20 flex items-center gap-3 rounded-full border border-white/10 bg-[#211b17]/90 p-3 shadow-2xl backdrop-blur-xl">
            <button
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl"
            >
              +
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              placeholder="Напишіть повідомлення..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#b9aa9c]"
            />

            <button
              onClick={() => handleSend()}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d6b17c] text-[#18120e]"
            >
              ➤
            </button>
          </div>

          <div
            className={`shrink-0 overflow-hidden transition-all duration-500 ease-out ${
              isMenuOpen
                ? isMenuExpanded
                  ? "h-[62vh] translate-y-0 opacity-100"
                  : "h-[34vh] translate-y-0 opacity-100"
                : "h-0 translate-y-6 opacity-0"
            }`}
          >
            <MenuBottomSheet
              isExpanded={isMenuExpanded}
              onToggleExpand={() => setIsMenuExpanded((prev) => !prev)}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
