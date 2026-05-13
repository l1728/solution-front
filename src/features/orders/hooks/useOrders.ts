import { useQuery } from "@tanstack/react-query";
import { getOrdersBySession } from "../api/ordersApi";

export function useOrders(sessionId?: string | null) {
  return useQuery({
    queryKey: ["orders", sessionId],
    queryFn: () => getOrdersBySession(sessionId!),
    enabled: !!sessionId,
  });
}
