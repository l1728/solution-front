import { useQuery } from "@tanstack/react-query";
import { getRestaurantTables } from "../api/tablesApi";

export function useRestaurantTables() {
  return useQuery({
    queryKey: ["restaurant-tables"],
    queryFn: getRestaurantTables,
  });
}
