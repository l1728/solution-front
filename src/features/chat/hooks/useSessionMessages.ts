import { useQuery } from "@tanstack/react-query";
import { getMessages } from "../api/chatApi";

export function useSessionMessages(sessionId: string | null) {
  return useQuery({
    queryKey: ["session-messages", sessionId],
    queryFn: () => getMessages(sessionId as string),
    enabled: Boolean(sessionId),
  });
}
