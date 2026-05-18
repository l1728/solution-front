"use client";

import { useEffect, useRef, useState } from "react";

import {
  createOrder,
  getOrdersBySession,
} from "@/features/orders/api/ordersApi";
import { closeSession } from "../api/chatApi";

import type { ChatMessageDto } from "@/features/chat/types/chat.types";
import type { TableDto } from "@/features/tables/types/table.types";
import type { MenuItem } from "@/features/menu/types/menu.types";

import { useWaiterStore } from "../../../../store/waiterStore";
import { useReserveTable } from "@/features/tables/hooks/useReserveTable";
import { useSendMessage } from "@/features/chat/hooks/useSendMessage";
import { useRestaurantTables } from "@/features/tables/hooks/useRestaurantTables";

import RestaurantHeader from "@/features/restaurant/components/RestaurantHeader";
import InfoCards from "@/features/restaurant/components/InfoCards";
import ChatMessage from "./ChatMessage";
import TableCard from "@/features/tables/components/TableCard";
import MenuBottomSheet from "@/features/menu/components/MenuBottomSheet";

type OrderItem = MenuItem & {
  quantity: number;
};

type LocalChatMessage = ChatMessageDto & {
  recommendedItems?: MenuItem[];
};

type ActiveOrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  menuItemId?: string;
};

type ActiveOrder = {
  id: string;
  status: string;
  total: number;
  estimatedMinutes?: number | null;
  estimatedReadyAt?: string | null;
  items: ActiveOrderItem[];
};

type ActionPanel = "PAYMENT" | "UNFINISHED_ORDER" | null;

export default function ChatScreen() {
  const [messages, setMessages] = useState<LocalChatMessage[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [activeOrders, setActiveOrders] = useState<ActiveOrder[]>([]);

  const [input, setInput] = useState("");
  const [showTables, setShowTables] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [actionPanel, setActionPanel] = useState<ActionPanel>(null);
  const [isVisitClosed, setIsVisitClosed] = useState(false);

  const [pendingTable, setPendingTable] = useState<TableDto | null>(null);
  const [showPartySizePicker, setShowPartySizePicker] = useState(false);

  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);

  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(
    null,
  );

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const didInitChatRef = useRef(false);

  const {
    sessionId,
    messages: storedMessages,
    hasHydrated,
    setSessionId,
    setSelectedTable,
    setMessages: setStoredMessages,
    addStoredMessage,
    resetSession,
  } = useWaiterStore();

  const {
    data: tables = [],
    isLoading: isTablesLoading,
    refetch: refetchTables,
  } = useRestaurantTables();

  const reserveTableMutation = useReserveTable();
  const sendMessageMutation = useSendMessage();

  const freeTables = tables.filter((table) => table.status === "FREE");

  const latestOrder = activeOrders[0];

  const unfinishedOrders = activeOrders.filter(
    (order) => order.status === "CONFIRMED" || order.status === "COOKING",
  );

  const backendOrdersTotal = activeOrders.reduce(
    (sum, order) => sum + order.total,
    0,
  );

  const backendItemsCount = activeOrders.reduce(
    (sum, order) =>
      sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );

  const orderTotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const orderQuantity = orderItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const statusLabel = latestOrder
    ? `${latestOrder.status} · ${latestOrder.estimatedMinutes ?? 25} хв`
    : null;

  const hasOrders = activeOrders.length > 0;

  const hasReadyOrServedOrder = activeOrders.some(
    (order) => order.status === "READY" || order.status === "SERVED",
  );

  const hasCookingOrConfirmedOrder = activeOrders.some(
    (order) => order.status === "CONFIRMED" || order.status === "COOKING",
  );

  const canRequestCheck =
    hasOrders && hasReadyOrServedOrder && !hasCookingOrConfirmedOrder;

  // LOAD MENU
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

  // LOAD ORDERS BY SESSION
  useEffect(() => {
    async function loadOrders() {
      if (!sessionId) return;

      try {
        const orders = await getOrdersBySession(sessionId);
        setActiveOrders(orders as ActiveOrder[]);
      } catch (error) {
        console.error("LOAD ORDERS ERROR:", error);
      }
    }

    loadOrders();
  }, [sessionId]);

  // HYDRATE CHAT FROM LOCAL STORAGE
  useEffect(() => {
    if (!hasHydrated) return;
    if (didInitChatRef.current) return;

    didInitChatRef.current = true;

    if (storedMessages.length > 0) {
      setMessages(storedMessages as LocalChatMessage[]);

      if (!sessionId) {
        setShowTables(true);
        refetchTables();
      } else {
        setShowTables(false);
      }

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
          "Ось столики ресторану та їх поточний статус ✨ Ви можете обрати будь-який вільний столик для бронювання.",
        createdAt: new Date().toISOString(),
      },
    ];

    setMessages(initialMessages);
    setStoredMessages(initialMessages);
    setShowTables(true);
    refetchTables();
  }, [
    hasHydrated,
    storedMessages.length,
    sessionId,
    refetchTables,
    setStoredMessages,
  ]);

  // AUTO SCROLL CHAT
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
    showPartySizePicker,
    isMenuOpen,
    isOrderOpen,
    actionPanel,
    sendMessageMutation.isPending,
  ]);

  // ADD CHAT MESSAGE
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

  // ADD ITEM TO LOCAL CART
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

  // DECREASE ITEM IN LOCAL CART
  function decreaseOrderItem(itemId: string) {
    setOrderItems((prev) =>
      prev
        .map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  // REMOVE ITEM FROM LOCAL CART
  function removeOrderItem(itemId: string) {
    setOrderItems((prev) => prev.filter((item) => item.id !== itemId));
  }

  // CONFIRM ORDER
  async function confirmOrder() {
    if (!sessionId) {
      addMessage({
        sender: "AI",
        content: "Спочатку оберіть столик, щоб я міг привʼязати замовлення.",
      });
      return;
    }

    if (orderItems.length === 0) {
      addMessage({
        sender: "AI",
        content: "Ваше замовлення порожнє.",
      });
      return;
    }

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
      const createdOrder = await createOrder({
        sessionId,
        items: itemsToSubmit,
      });

      setActiveOrders((prev) => [createdOrder as ActiveOrder, ...prev]);

      addMessage({
        sender: "AI",
        content: `Дякую! Ваше замовлення прийнято: ${orderText}. Передаю його на кухню 👨‍🍳`,
      });

      setIsOrderOpen(true);
      setOrderItems([]);
    } catch (error) {
      console.error("CREATE ORDER ERROR:", error);
      console.error("ORDER ERROR RESPONSE:", (error as any)?.response?.data);

      addMessage({
        sender: "AI",
        content: "Не вдалося підтвердити замовлення. Спробуйте ще раз.",
      });
    }
  }

  // SEND CHAT MESSAGE
  async function handleSend(customText?: string) {
    const text = customText || input.trim();
    if (!text || sendMessageMutation.isPending || isVisitClosed) return;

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

    if (
      lowerText.includes("рахунок") ||
      lowerText.includes("розрахуйте") ||
      lowerText.includes("оплатити") ||
      lowerText.includes("я вже йду")
    ) {
      requestCheck({ addCustomerMessage: false });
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

      const recommendedItems = Array.isArray(menu)
        ? menu.filter((item) =>
            response.recommendedItemIds?.some(
              (id: string) =>
                id.trim().toLowerCase() === item.id.trim().toLowerCase(),
            ),
          )
        : [];

      console.log("RESPONSE IDS:", response.recommendedItemIds);
      console.log("RECOMMENDED ITEMS BEFORE ADD:", recommendedItems);
      console.log("MENU:", menu);
      console.log("AI IDS:", response.recommendedItemIds);
      console.log("FOUND ITEMS:", recommendedItems);

      const aiMessage: LocalChatMessage = {
        id: crypto.randomUUID(),
        sender: "AI",
        content: response.answer,
        createdAt: new Date().toISOString(),
        recommendedItems,
      };

      console.log("AI MESSAGE TO ADD:", aiMessage);

      setMessages((prev) => [...prev, aiMessage]);

      addStoredMessage({
        id: aiMessage.id,
        sender: aiMessage.sender,
        content: aiMessage.content,
        createdAt: aiMessage.createdAt,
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

  // SHOW TABLES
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

  // SELECT TABLE
  function handleSelectTable(table: TableDto) {
    setPendingTable(table);
    setShowPartySizePicker(true);
    setShowTables(false);
    setAdultsCount(2);
    setChildrenCount(0);

    addMessage({
      sender: "CUSTOMER",
      content: `Столик ${table.number}`,
    });

    addMessage({
      sender: "AI",
      content: `Чудово, столик №${table.number} має ${table.seats} місць. Скільки вас буде?`,
    });
  }

  // SELECT TABLE - CONFIRM PARTY SIZE
  async function handleConfirmPartySize(partySize: number) {
    if (!pendingTable) return;

    try {
      const result = await reserveTableMutation.mutateAsync({
        tableId: pendingTable.id,
        partySize,
      });

      setSessionId(result.sessionId);

      setSelectedTable({
        id: pendingTable.id,
        number: pendingTable.number,
        seats: pendingTable.seats,
      });

      addMessage({
        sender: "CUSTOMER",
        content: `${partySize} ${partySize === 1 ? "гість" : "гостей"}`,
      });

      addMessage({
        sender: "AI",
        content: result.assistantMessage,
      });

      setPendingTable(null);
      setShowPartySizePicker(false);
    } catch (error) {
      console.error("RESERVE TABLE ERROR:", error);

      addMessage({
        sender: "AI",
        content: "Не вдалося забронювати столик. Спробуйте ще раз.",
      });
    }
  }

  // REQUEST CHECK
  function requestCheck(options?: { addCustomerMessage?: boolean }) {
    setActionPanel(null);

    if (options?.addCustomerMessage !== false) {
      addMessage({
        sender: "CUSTOMER",
        content: "Я хочу розрахуватись.",
      });
    }

    if (activeOrders.length === 0) {
      addMessage({
        sender: "AI",
        content: "У вас поки немає активних замовлень.",
      });
      return;
    }

    if (unfinishedOrders.length > 0) {
      addMessage({
        sender: "AI",
        content:
          "Бачу, що частина вашого замовлення ще готується. Ви можете трохи зачекати, забрати неготові позиції з собою або покликати офіціанта.",
      });

      setActionPanel("UNFINISHED_ORDER");
      return;
    }

    addMessage({
      sender: "AI",
      content: "Звісно. Як вам зручніше оплатити?",
    });

    setActionPanel("PAYMENT");
  }

  // FINISH VISIT AND CLEAN LOCAL STORAGE
  async function finishVisit(paymentMethod: "CARD" | "WAITER") {
    if (!sessionId) return;

    setActionPanel(null);

    if (paymentMethod === "CARD") {
      addMessage({
        sender: "CUSTOMER",
        content: "Оплатити карткою.",
      });

      addMessage({
        sender: "AI",
        content:
          "Демо-оплата карткою підтверджена. Дякуємо за візит до AURUM ✨",
      });
    }

    if (paymentMethod === "WAITER") {
      addMessage({
        sender: "CUSTOMER",
        content: "Оплатити офіціанту.",
      });

      addMessage({
        sender: "AI",
        content:
          "Дякуємо! Офіціант скоро підійде до вас для розрахунку. Гарного вечора ✨",
      });
    }

    try {
      await closeSession(sessionId);
    } catch (error) {
      console.error("CLOSE SESSION ERROR:", error);
    }

    setIsVisitClosed(true);
    setIsOrderOpen(false);
    setIsMenuOpen(false);
    setShowTables(false);
    setActiveOrders([]);
    setOrderItems([]);

    resetSession();

    if (typeof window !== "undefined") {
      localStorage.removeItem("aurum-waiter-store");
    }
  }

  function getTableStatusLabel(status: string) {
    if (status === "FREE") return "Вільний";
    if (status === "RESERVED") return "Заброньований";
    if (status === "OCCUPIED") return "Зайнятий";
    if (status === "CLEANING") return "Прибирання";
    return status;
  }

  function canSelectTable(status: string) {
    return status === "FREE";
  }

  return (
    <main className="min-h-screen bg-[#120f0d] text-[#f3eadf]">
      <div className="relative mx-auto h-screen max-w-[430px] overflow-hidden bg-[#120f0d]">
        <img
          src="/restaurant-bg2.jpeg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        {/* <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-[#120f0d]/75 to-black/90" />{" "} */}
        <div className="relative z-10 flex h-full flex-col px-4 pb-4 pt-5">
          {" "}
          {/* HEADER */}
          <div className="sticky top-0 z-30 rounded-b-[28px] bg-[#1b1410]/85 pb-3 backdrop-blur-2xl">
            <RestaurantHeader />
            <InfoCards
              onMenuClick={() => setIsMenuOpen((prev) => !prev)}
              onOrderClick={() => setIsOrderOpen(true)}
              orderQuantity={orderQuantity}
              orderTotal={orderTotal}
            />
          </div>
          {/* CHAT AREA */}
          <section className="min-h-0 flex-1 space-y-4 overflow-y-auto pb-36 pt-4 transition-all duration-500">
            {messages.map((message) => (
              <div key={message.id} className="space-y-2">
                <ChatMessage
                  type={message.sender === "CUSTOMER" ? "user" : "ai"}
                  text={message.content}
                />
                {/* {message.recommendedItems && (
                  <p className="ml-12 text-xs text-red-300">
                    cards: {message.recommendedItems.length}
                  </p>
                )} */}

                {/* AI RECOMMENDED ITEMS */}
                {message.recommendedItems &&
                  message.recommendedItems.length > 0 && (
                    <div className="ml-12 flex gap-3 overflow-x-auto pb-8 pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {" "}
                      {message.recommendedItems.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedMenuItem(item)}
                          className="min-w-[170px] rounded-3xl border border-white/10 bg-white/10 p-3 text-left shadow-2xl backdrop-blur-xl transition active:scale-[0.98]"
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
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {/* ACTION PANEL: UNFINISHED ORDER */}
            {actionPanel === "UNFINISHED_ORDER" && (
              <div className="ml-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    addMessage({
                      sender: "CUSTOMER",
                      content: "Я зачекаю.",
                    });
                    addMessage({
                      sender: "AI",
                      content: "Добре, я повідомлю вас, коли все буде готово.",
                    });
                    setActionPanel(null);
                  }}
                  className="rounded-2xl border border-white/10 bg-white/10 px-3 py-3 text-xs text-[#f3eadf]"
                >
                  Почекати
                </button>

                <button
                  onClick={() => {
                    addMessage({
                      sender: "CUSTOMER",
                      content: "Заберу з собою.",
                    });
                    addMessage({
                      sender: "AI",
                      content:
                        "Звісно. Я передам кухні, щоб неготові позиції підготували з собою.",
                    });
                    setActionPanel("PAYMENT");
                  }}
                  className="rounded-2xl border border-[#d6b17c]/30 bg-[#d6b17c] px-3 py-3 text-xs font-semibold text-[#18120e]"
                >
                  Забрати з собою
                </button>

                <button
                  onClick={() => {
                    addMessage({
                      sender: "CUSTOMER",
                      content: "Покличте офіціанта.",
                    });
                    addMessage({
                      sender: "AI",
                      content: "Звісно, офіціант скоро підійде до вас.",
                    });
                    setActionPanel(null);
                  }}
                  className="rounded-2xl border border-white/10 bg-white/10 px-3 py-3 text-xs text-[#f3eadf]"
                >
                  Покликати офіціанта
                </button>

                <button
                  onClick={() => {
                    addMessage({
                      sender: "CUSTOMER",
                      content: "Скасувати неготове.",
                    });
                    addMessage({
                      sender: "AI",
                      content:
                        "Добре. Для скасування неготових позицій я покличу офіціанта, щоб підтвердити зміни.",
                    });
                    setActionPanel(null);
                  }}
                  className="rounded-2xl border border-white/10 bg-white/10 px-3 py-3 text-xs text-[#f3eadf]"
                >
                  Скасувати неготове
                </button>
              </div>
            )}

            {/* ACTION PANEL: PAYMENT */}
            {actionPanel === "PAYMENT" && (
              <div className="ml-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => finishVisit("CARD")}
                  className="rounded-2xl border border-[#d6b17c]/30 bg-white/10 px-3 py-3 text-xs text-[#f3eadf]"
                >
                  💳 Оплатити карткою
                </button>

                <button
                  onClick={() => finishVisit("WAITER")}
                  className="rounded-2xl border border-[#d6b17c]/30 bg-[#d6b17c] px-3 py-3 text-xs font-semibold text-[#18120e]"
                >
                  🛎 Оплатити офіціанту
                </button>
              </div>
            )}

            {/* TABLE CARDS */}
            {showTables && (
              <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {isTablesLoading && (
                  <p className="text-xs text-[#c7b8a8]/70">
                    Завантажую столики...
                  </p>
                )}

                {!isTablesLoading && tables.length === 0 && (
                  <p className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-xs text-[#c7b8a8]">
                    Столики не знайдені
                  </p>
                )}

                {!isTablesLoading &&
                  tables.map((table) => (
                    <TableCard
                      key={table.id}
                      tableNumber={table.number}
                      seats={table.seats}
                      status={table.status}
                      statusLabel={getTableStatusLabel(table.status)}
                      disabled={!canSelectTable(table.status)}
                      onClick={() => {
                        if (!canSelectTable(table.status)) return;
                        handleSelectTable(table);
                      }}
                    />
                  ))}
              </div>
            )}

            {/* PARTY SIZE PICKER */}
            {showPartySizePicker && pendingTable && (
              <div className="glass-card space-y-4 rounded-[28px] p-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#d6b17c]">
                    Кількість гостей
                  </p>
                  <p className="mt-1 text-xs text-[#c7b8a8]">
                    Столик №{pendingTable.number} · до {pendingTable.seats}{" "}
                    гостей
                  </p>
                </div>

                <div className="space-y-3">
                  <GuestCounter
                    label="Дорослі"
                    value={adultsCount}
                    min={1}
                    max={pendingTable.seats - childrenCount}
                    onMinus={() => setAdultsCount((v) => Math.max(1, v - 1))}
                    onPlus={() =>
                      setAdultsCount((v) =>
                        Math.min(pendingTable.seats - childrenCount, v + 1),
                      )
                    }
                  />

                  <GuestCounter
                    label="Діти"
                    value={childrenCount}
                    min={0}
                    max={pendingTable.seats - adultsCount}
                    onMinus={() => setChildrenCount((v) => Math.max(0, v - 1))}
                    onPlus={() =>
                      setChildrenCount((v) =>
                        Math.min(pendingTable.seats - adultsCount, v + 1),
                      )
                    }
                  />
                </div>

                <button
                  onClick={() =>
                    handleConfirmPartySize(adultsCount + childrenCount)
                  }
                  className="w-full rounded-2xl bg-[#d6b17c] py-3 text-sm font-bold text-[#18120e]"
                >
                  Підтвердити · {adultsCount + childrenCount} гостей
                </button>
              </div>
            )}

            {/* AI TYPING */}
            {sendMessageMutation.isPending && (
              <p className="pl-2 text-xs text-[#c7b8a8]/70">
                AI-офіціант друкує...
              </p>
            )}

            <div ref={chatEndRef} className="h-4" />
          </section>
          {/* ORDER STATUS BAR */}
          {statusLabel && !isVisitClosed && (
            <button
              onClick={() => setIsOrderOpen((prev) => !prev)}
              className="z-20 mb-2 flex w-full items-center justify-between rounded-2xl border border-[#d6b17c]/30 bg-[#211b17]/95 px-4 py-3 text-sm text-[#f3eadf] shadow-xl backdrop-blur-xl"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d6b17c]/15 text-sm">
                  ⏳
                </span>

                <div className="min-w-0 text-left">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#d6b17c]">
                    Order status
                  </div>
                  <div className="truncate text-sm font-semibold">
                    {statusLabel}
                  </div>
                </div>
              </div>

              <span className="shrink-0 text-xs text-[#c7b8a8]">
                {isOrderOpen ? "Закрити" : "Моє замовлення"}
              </span>
            </button>
          )}
          {/* REQUEST CHECK BUTTON */}
          {canRequestCheck && !isVisitClosed && (
            <button
              onClick={() => requestCheck()}
              className="mb-2 w-full rounded-2xl border border-[#d6b17c]/30 bg-[#d6b17c] py-3 text-sm font-bold text-[#18120e]"
            >
              Попросити рахунок
            </button>
          )}
          {/* EXISTING ORDERS PANEL */}
          {isOrderOpen && activeOrders.length > 0 && !isVisitClosed && (
            <div className="z-20 mb-3 max-h-[35vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#1b1410]/95 p-4 shadow-2xl backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#f3eadf]">
                    Мої замовлення
                  </div>
                  <div className="text-xs text-[#c7b8a8]">
                    {backendItemsCount} позицій · ${backendOrdersTotal}
                  </div>
                </div>

                <button
                  onClick={() => setIsOrderOpen(false)}
                  className="text-xs text-[#c7b8a8]"
                >
                  Закрити
                </button>
              </div>

              <div className="space-y-3">
                {activeOrders.map((order, orderIndex) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#d6b17c]">
                        Order #{activeOrders.length - orderIndex}
                      </span>
                      <span className="text-xs text-[#c7b8a8]">
                        {order.status} · {order.estimatedMinutes ?? 25} хв
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between gap-3 text-xs text-[#c7b8a8]"
                        >
                          <span className="min-w-0 truncate">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="shrink-0 text-[#d6b17c]">
                            ${item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2 flex justify-between border-t border-white/10 pt-2 text-sm">
                      <span>Total</span>
                      <span className="font-semibold text-[#d6b17c]">
                        ${order.total}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* INPUT BAR */}
          <div className="z-20 flex items-center gap-3 rounded-full border border-white/10 bg-[#211b17]/90 p-3 shadow-2xl backdrop-blur-xl">
            <button
              onClick={() => setIsMenuOpen((prev) => !prev)}
              disabled={isVisitClosed}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl disabled:opacity-40"
            >
              +
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              disabled={isVisitClosed}
              placeholder={
                isVisitClosed
                  ? "Дякуємо за візит ✨"
                  : "Напишіть повідомлення..."
              }
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#b9aa9c] disabled:opacity-60"
            />

            <button
              onClick={() => handleSend()}
              disabled={sendMessageMutation.isPending || isVisitClosed}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d6b17c] text-[#18120e] disabled:opacity-50"
            >
              ➤
            </button>
          </div>
          {/* NEW ORDER MODAL */}
          {isOrderOpen && orderQuantity > 0 && !isVisitClosed && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm">
              <div className="flex max-h-[70vh] w-full flex-col rounded-[32px] border border-white/10 bg-[#1b1410]/95 p-4 shadow-2xl backdrop-blur-xl">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-semibold text-[#f3eadf]">
                    Нове замовлення
                  </div>

                  <button
                    onClick={() => setIsOrderOpen(false)}
                    className="text-xs text-[#c7b8a8]"
                  >
                    Закрити
                  </button>
                </div>

                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
            </div>
          )}
        </div>

        {selectedMenuItem && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/55 px-4 backdrop-blur-md">
            <div className="relative max-h-[82vh] w-full overflow-hidden rounded-[34px] border border-white/15 bg-[#1b1410]/95 shadow-2xl backdrop-blur-2xl">
              <button
                onClick={() => setSelectedMenuItem(null)}
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-lg text-[#f3eadf] backdrop-blur-xl"
              >
                ×
              </button>

              {selectedMenuItem.imageUrl ? (
                <img
                  src={selectedMenuItem.imageUrl}
                  alt={selectedMenuItem.name}
                  className="h-64 w-full object-cover"
                />
              ) : (
                <div className="flex h-64 w-full items-center justify-center bg-[#2a211c] text-5xl">
                  🍽️
                </div>
              )}

              <div className="p-5">
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#d6b17c]">
                      {selectedMenuItem.category}
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold leading-tight text-[#fff4e8]">
                      {selectedMenuItem.name}
                    </h2>
                  </div>

                  <div className="rounded-full bg-[#d6b17c] px-4 py-2 text-sm font-bold text-[#18120e]">
                    ${selectedMenuItem.price}
                  </div>
                </div>

                <p className="text-sm leading-6 text-[#d8c8b8]">
                  {selectedMenuItem.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {"calories" in selectedMenuItem && (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-[#f3eadf]">
                      {(selectedMenuItem as any).calories} kcal
                    </span>
                  )}

                  {"portion" in selectedMenuItem && (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-[#f3eadf]">
                      {(selectedMenuItem as any).portion}
                    </span>
                  )}

                  {selectedMenuItem.allergens?.length > 0 && (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-[#f3eadf]">
                      allergens: {selectedMenuItem.allergens.join(", ")}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => {
                    addToOrder(selectedMenuItem);
                    setSelectedMenuItem(null);
                  }}
                  className="mt-6 w-full rounded-2xl bg-[#d6b17c] py-4 text-sm font-bold text-[#18120e]"
                >
                  + Додати до замовлення
                </button>
              </div>
            </div>
          </div>
        )}
        {/* MENU MODAL */}
        <div
          className={`absolute inset-x-0 bottom-0 z-40 h-[80vh] px-4 transition-all duration-500 ease-out ${
            isMenuOpen && !isVisitClosed
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-full opacity-0"
          }`}
        >
          <MenuBottomSheet
            onClose={() => setIsMenuOpen(false)}
            menu={menu}
            onAddToOrder={addToOrder}
          />
        </div>
      </div>
    </main>
  );
}

function GuestCounter({
  label,
  value,
  onMinus,
  onPlus,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onMinus: () => void;
  onPlus: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <span className="text-sm text-[#f3eadf]">{label}</span>

      <div className="flex items-center gap-3">
        <button
          onClick={onMinus}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-lg"
        >
          −
        </button>

        <span className="w-5 text-center text-sm font-semibold">{value}</span>

        <button
          onClick={onPlus}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d6b17c] text-lg font-bold text-[#18120e]"
        >
          +
        </button>
      </div>
    </div>
  );
}
