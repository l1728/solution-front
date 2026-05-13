export type OrderStatus =
  | "DRAFT"
  | "CONFIRMED"
  | "COOKING"
  | "READY"
  | "SERVED"
  | "CANCELED";

export type OrderItemDto = {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
};

export type OrderDto = {
  id: string;
  sessionId: string;
  status: OrderStatus;
  total: number;
  estimatedMinutes?: number;
  estimatedReadyAt?: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDto[];
};

export type CreateOrderDto = {
  sessionId: string;
  items: {
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
};
