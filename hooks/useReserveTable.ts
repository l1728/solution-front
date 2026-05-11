import { useMutation } from "@tanstack/react-query";
import { reserveTable } from "../lib/api";

export function useReserveTable() {
  return useMutation({
    mutationFn: ({
      tableId,
      partySize,
    }: {
      tableId: string;
      partySize: number;
    }) => reserveTable(tableId, partySize),
  });
}
