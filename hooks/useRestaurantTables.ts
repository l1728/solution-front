import { useQuery } from "@tanstack/react-query";
import { getRestaurantTables } from "../lib/api";

export function useRestaurantTables() {
  return useQuery({
    queryKey: ["restaurant-tables"],
    queryFn: getRestaurantTables,
    enabled: false,
  });
}
