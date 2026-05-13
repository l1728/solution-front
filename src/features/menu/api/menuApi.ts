import { apiClient } from "@/lib/apiClient";
import type { MenuItem } from "../types/menu.types";

export async function getMenu(): Promise<MenuItem[]> {
  const { data } = await apiClient.get("/menu");
  return data;
}