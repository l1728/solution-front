import { useMutation } from "@tanstack/react-query";
import { sendMessage } from "../lib/api";

export function useSendMessage() {
  return useMutation({
    mutationFn: ({
      sessionId,
      message,
    }: {
      sessionId: string;
      message: string;
    }) => sendMessage(sessionId, message),
  });
}
