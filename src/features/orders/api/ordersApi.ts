import { apiClient } from "@/lib/apiClient";
import type {
  CreateOrderDto,
  OrderDto,
  OrderStatus,
} from "../types/order.types";

export async function createOrder(data: CreateOrderDto): Promise<OrderDto> {
  const response = await apiClient.post("/orders", data);
  return response.data;
}

export async function getOrdersBySession(
  sessionId: string,
): Promise<OrderDto[]> {
  const response = await apiClient.get(`/orders/session/${sessionId}`);
  return response.data;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<OrderDto> {
  const response = await apiClient.patch(`/orders/${orderId}/status`, {
    status,
  });

  return response.data;
}
