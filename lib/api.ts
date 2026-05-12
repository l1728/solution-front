import { apiClient } from "./apiClient";

export type ChatSender = "CUSTOMER" | "AI";

export type ChatMessageDto = {
  id?: string;
  sender: ChatSender;
  content: string;
  createdAt?: string;
};

export type TableStatus = "FREE" | "RESERVED" | "OCCUPIED";

export type TableDto = {
  id: string;
  number: number;
  seats: number;
  status: TableStatus;
  posX: number;
  posY: number;
};

export type ReserveTableResponse = {
  sessionId: string;
  table: {
    id: string;
    number: number;
    status: TableStatus;
  };
  assistantMessage: string;
};

export type SendChatResponse = {
  sessionId: string;
  answer: string;
};

const RESTAURANT_SLUG = process.env.NEXT_PUBLIC_RESTAURANT_SLUG || "ai-demo";

export async function getRestaurantTables(): Promise<TableDto[]> {
  const { data } = await apiClient.get(
    `/restaurants/${RESTAURANT_SLUG}/tables`,
  );

  console.log("RESTAURANT TABLES:", data);

  return data;
}

export async function reserveTable(
  tableId: string,
  partySize: number,
): Promise<ReserveTableResponse> {
  const { data } = await apiClient.post(`/tables/${tableId}/reserve`, {
    partySize,
  });

  return data;
}

export async function sendMessage(
  sessionId: string,
  message: string,
): Promise<SendChatResponse> {
  const { data } = await apiClient.post("/chat/message", {
    sessionId,
    message,
  });

  return data;
}

export async function getMessages(
  sessionId: string,
): Promise<ChatMessageDto[]> {
  const { data } = await apiClient.get(`/chat/sessions/${sessionId}/messages`);

  return data;
}
export type CreateOrderDto = {
  sessionId: string;
  items: {
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
};

export async function createOrder(data: CreateOrderDto) {
  console.log("API CREATE ORDER DATA:", data);

  const response = await apiClient.post("/orders", data);
  return response.data;
}
