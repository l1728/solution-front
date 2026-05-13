export type ChatSender = "CUSTOMER" | "AI" | "WAITER";

export type ChatMessageDto = {
  id?: string;
  sender: ChatSender;
  content: string;
  createdAt?: string;
};

export type SendChatResponse = {
  sessionId: string;
  answer: string;
  recommendedItemIds?: string[];
};
