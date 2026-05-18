import { apiClient } from "@/lib/apiClient";
import type { ReserveTableResponse, TableDto } from "../types/table.types";

const RESTAURANT_SLUG = process.env.NEXT_PUBLIC_RESTAURANT_SLUG || "ai-demo";

export async function updateTableStatus(
  tableId: string,
  status: "FREE" | "RESERVED" | "OCCUPIED" | "CLEANING",
) {
  const response = await apiClient.patch(`/tables/${tableId}/status`, {
    status,
  });

  return response.data;
}

export async function getRestaurantTables(): Promise<TableDto[]> {
  const { data } = await apiClient.get(
    `/restaurants/${RESTAURANT_SLUG}/tables`,
  );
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
