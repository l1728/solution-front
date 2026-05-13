export type TableStatus = "FREE" | "RESERVED" | "OCCUPIED" | "CLEANING";

export type TableDto = {
  id: string;
  number: number;
  seats: number;
  status: TableStatus;
  posX: number | null;
  posY: number | null;
};

export type ReserveTableResponse = {
  sessionId: string;
  table: {
    id: string;
    number: number;
    status: TableStatus;
  };
  assistantMessage: string;
};
