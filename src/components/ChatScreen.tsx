"use client";

import { useEffect, useRef, useState } from "react";
import RestaurantHeader from "./RestaurantHeader";
import InfoCards from "./InfoCards";
import ChatMessage from "./ChatMessage";
import TableCard from "./TableCard";
import MenuBottomSheet from "./MenuBottomSheet";
import { ChatMessageDto, TableDto, createOrder } from "../../lib/api";
import { useRestaurantTables } from "../../hooks/useRestaurantTables";
import { useReserveTable } from "../../hooks/useReserveTable";
import { useSendMessage } from "../../hooks/useSendMessage";
import { useWaiterStore } from "../../store/waiterStore";

type MenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  allergens: string[];
  imageUrl?: string;
};
type OrderItem = MenuItem & {
  quantity: number;
};

type LocalChatMessage = ChatMessageDto & {
  recommendedItems?: MenuItem[];
};

export default function ChatScreen() {
  const [messages, setMessages] = useState<LocalChatMessage[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [input, setInput] = useState("");
  const [showTables, setShowTables] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);

  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [orderStatus, setOrderStatus] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const {
    sessionId,
    messages: storedMessages,
    hasHydrated,
    setSessionId,
    setSelectedTable,
    setMessages: setStoredMessages,
    addStoredMessage,
  } = useWaiterStore();

  const {
    data: tables = [],
    isFetching: isTablesLoading,
    refetch: refetchTables,
  } = useRestaurantTables();

  const reserveTableMutation = useReserveTable();
  const sendMessageMutation = useSendMessage();

  const freeTables = tables.filter((table) => table.status === "FREE");

  useEffect(() => {
    async function loadMenu() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
          console.error("NEXT_PUBLIC_API_URL is missing");
          return;
        }

        const res = await fetch(`${apiUrl}/menu`);

        if (!res.ok) {
          throw new Error("Failed to fetch menu");
        }

        const data = await res.json();

        const menuArray = Array.isArray(data)
          ? data
          : Array.isArray(data.default)
            ? data.default
            : [];

        setMenu(menuArray);
      } catch (error) {
        console.error("Failed to load menu:", error);
      }
    }

    loadMenu();
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;

    if (storedMessages.length > 0) {
      setMessages(storedMessages as LocalChatMessage[]);
      setShowTables(false);
      return;
    }

    const initialMessages: LocalChatMessage[] = [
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
  }, [messages, showTables, isMenuOpen, sendMessageMutation.isPending]);

  function addMessage(message: LocalChatMessage) {
    const fullMessage: LocalChatMessage = {
      ...message,
      id: message.id || crypto.randomUUID(),
      createdAt: message.createdAt || new Date().toISOString(),
    };

    setMessages((prev) => [...prev, fullMessage]);

    const messageForStore: ChatMessageDto = {
      id: fullMessage.id,
      sender: fullMessage.sender,
      content: fullMessage.content,
      createdAt: fullMessage.createdAt,
    };

    addStoredMessage(messageForStore);
  }

  function addToOrder(item: MenuItem) {
    setOrderItems((prev) => {
      const existingItem = prev.find((orderItem) => orderItem.id === item.id);

      if (existingItem) {
        return prev.map((orderItem) =>
          orderItem.id === item.id
            ? { ...orderItem, quantity: orderItem.quantity + 1 }
            : orderItem,
        );
      }

      return [...prev, { ...item, quantity: 1 }];
    });
  }

  function decreaseOrderItem(itemId: string) {
    setOrderItems((prev) =>
      prev
        .map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeOrderItem(itemId: string) {
    setOrderItems((prev) => prev.filter((item) => item.id !== itemId));
  }

  async function confirmOrder() {
    console.log("CONFIRM ORDER ITEMS:", orderItems);
    console.log("CONFIRM ORDER SESSION:", sessionId);
    if (!sessionId || orderItems.length === 0) return;

    const itemsToSubmit = orderItems.map((item) => ({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    const orderText = orderItems
      .map((item) => `${item.name} × ${item.quantity}`)
      .join(", ");

    try {
      console.log("CREATE ORDER PAYLOAD:", {
        sessionId,
        items: itemsToSubmit,
      });

      await createOrder({
        sessionId,
        items: itemsToSubmit,
      });

      addMessage({
        sender: "AI",
        content: `Дякую! Ваше замовлення прийнято: ${orderText}. Передаю його на кухню 👨‍🍳`,
      });

      setIsOrderOpen(false);
      setOrderItems([]);
      setOrderStatus("Готується на кухні · 15–20 хв");
    } catch (error) {
      console.error("CREATE ORDER ERROR:", error);
      console.error("ORDER ERROR RESPONSE:", (error as any)?.response?.data);

      addMessage({
        sender: "AI",
        content: "Не вдалося підтвердити замовлення. Спробуйте ще раз.",
      });
    }
  }

  async function handleSend(customText?: string) {
    const text = customText || input.trim();
    if (!text || sendMessageMutation.isPending) return;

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
      console.log("SEND MESSAGE REQUEST:", {
        sessionId,
        message: text,
      });

      const response = await sendMessageMutation.mutateAsync({
        sessionId,
        message: text,
      });

      console.log("SEND MESSAGE RESPONSE:", response);

      const recommendedItems = Array.isArray(menu)
        ? menu.filter((item) => response.recommendedItemIds?.includes(item.id))
        : [];

      addMessage({
        sender: "AI",
        content: response.answer,
        recommendedItems,
      });
    } catch (error) {
      console.error("SEND MESSAGE ERROR:", error);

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
    } catch (error) {
      console.error("RESERVE TABLE ERROR:", error);

      addMessage({
        sender: "AI",
        content: "Не вдалося забронювати столик. Спробуйте ще раз.",
      });
    }
  }

  const orderTotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const orderQuantity = orderItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  return (
    <main className="min-h-screen bg-[#120f0d] text-[#f3eadf]">
      <div className="mx-auto  h-screen max-w-[430px] overflow-hidden bg-gradient-to-b from-[#2b211b] via-[#181310] to-[#0f0c0a]">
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
              <div key={message.id} className="space-y-2">
                <ChatMessage
                  type={message.sender === "CUSTOMER" ? "user" : "ai"}
                  text={message.content}
                />

                {message.recommendedItems &&
                  message.recommendedItems.length > 0 && (
                    <div className="ml-2 flex gap-3 overflow-x-auto pb-2">
                      {message.recommendedItems.map((item) => (
                        <div
                          key={item.id}
                          className="min-w-[170px] rounded-3xl border border-white/10 bg-white/10 p-3 backdrop-blur-xl"
                        >
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="mb-2 h-20 w-full rounded-2xl object-cover"
                            />
                          ) : (
                            <div className="mb-2 flex h-20 items-center justify-center rounded-2xl bg-[#3a2b22] text-3xl">
                              🍽️
                            </div>
                          )}

                          <div className="text-sm font-semibold text-[#f3eadf]">
                            {item.name}
                          </div>

                          <div className="mt-1 line-clamp-2 text-xs text-[#c7b8a8]">
                            {item.description}
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-sm font-semibold text-[#d6b17c]">
                              ${item.price}
                            </span>

                            <button
                              onClick={() => addToOrder(item)}
                              className="rounded-full bg-[#d6b17c] px-3 py-1 text-xs font-semibold text-[#18120e]"
                            >
                              + Додати
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {showTables && (
              <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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

            {sendMessageMutation.isPending && (
              <p className="pl-2 text-xs text-[#c7b8a8]/70">
                AI-офіціант друкує...
              </p>
            )}

            <div ref={chatEndRef} className="h-4" />
          </section>

          {orderStatus && (
            <div className="z-20 mb-2 rounded-2xl border border-[#d6b17c]/30 bg-[#211b17]/95 px-4 py-3 text-sm text-[#f3eadf]">
              <span className="text-[#d6b17c]">Статус:</span> {orderStatus}
            </div>
          )}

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
              disabled={sendMessageMutation.isPending}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d6b17c] text-[#18120e] disabled:opacity-50"
            >
              ➤
            </button>
          </div>
          {orderQuantity > 0 && (
            <button
              onClick={() => setIsOrderOpen((prev) => !prev)}
              className="z-20 mb-2 flex items-center justify-between rounded-2xl border border-[#d6b17c]/30 bg-[#211b17]/95 px-4 py-3 shadow-2xl backdrop-blur-xl"
            >
              <div className="text-left">
                <div className="text-xs uppercase tracking-[0.22em] text-[#d6b17c]">
                  Моє замовлення
                </div>
                <div className="text-sm font-semibold text-[#f3eadf]">
                  {orderQuantity} позицій
                </div>
              </div>

              <div className="rounded-full bg-[#d6b17c] px-4 py-2 text-sm font-bold text-[#18120e]">
                ${orderTotal}
              </div>
            </button>
          )}
          {isOrderOpen && orderQuantity > 0 && (
            <div className="z-20 mb-3 rounded-3xl border border-white/10 bg-[#1b1410]/95 p-4 shadow-2xl backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-semibold text-[#f3eadf]">
                  Деталі замовлення
                </div>

                <button
                  onClick={() => setIsOrderOpen(false)}
                  className="text-xs text-[#c7b8a8]"
                >
                  Закрити
                </button>
              </div>

              <div className="space-y-2">
                {orderItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-[#f3eadf]">
                        {item.name}
                      </div>
                      <div className="text-xs text-[#c7b8a8]">
                        {item.category}
                      </div>
                    </div>

                    <div className="ml-3 flex items-center gap-2">
                      <button
                        onClick={() => decreaseOrderItem(item.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-sm text-[#f3eadf]"
                      >
                        −
                      </button>

                      <span className="min-w-5 text-center text-sm font-semibold text-[#f3eadf]">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => addToOrder(item)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d6b17c] text-sm font-bold text-[#18120e]"
                      >
                        +
                      </button>

                      <button
                        onClick={() => removeOrderItem(item.id)}
                        className="ml-1 text-xs text-[#c7b8a8]"
                      >
                        🗑
                      </button>

                      <div className="min-w-10 text-right text-sm font-semibold text-[#d6b17c]">
                        ${item.price * item.quantity}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={confirmOrder}
                className="mt-4 w-full rounded-2xl bg-[#d6b17c] py-3 text-sm font-bold text-[#18120e]"
              >
                Підтвердити замовлення
              </button>
            </div>
          )}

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
              menu={menu}
              onAddToOrder={addToOrder}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
