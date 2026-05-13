import { apiClient } from "@/lib/apiClient";
import type { ChatMessageDto, SendChatResponse } from "../types/chat.types";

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

export async function closeSession(sessionId: string) {
  const { data } = await apiClient.patch(`/chat/sessions/${sessionId}/close`);
  return data;
}
