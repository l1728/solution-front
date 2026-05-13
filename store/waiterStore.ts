import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ChatMessageDto } from "../src/lib/api";

type SelectedTable = {
  id: string;
  number: number;
  seats: number;
};

type WaiterState = {
  sessionId: string | null;
  selectedTable: SelectedTable | null;
  messages: ChatMessageDto[];
  hasHydrated: boolean;

  setSessionId: (sessionId: string) => void;
  setSelectedTable: (table: SelectedTable) => void;
  setMessages: (messages: ChatMessageDto[]) => void;
  addStoredMessage: (message: ChatMessageDto) => void;
  setHasHydrated: (value: boolean) => void;
  resetSession: () => void;
};

export const useWaiterStore = create<WaiterState>()(
  persist(
    (set) => ({
      sessionId: null,
      selectedTable: null,
      messages: [],
      hasHydrated: false,

      setSessionId: (sessionId) => set({ sessionId }),
      setSelectedTable: (table) => set({ selectedTable: table }),
      setMessages: (messages) => set({ messages }),
      addStoredMessage: (message) =>
        set((state) => ({
          messages: [...state.messages, message],
        })),

      setHasHydrated: (value) => set({ hasHydrated: value }),

      resetSession: () =>
        set({
          sessionId: null,
          selectedTable: null,
          messages: [],
        }),
    }),
    {
      name: "aurum-waiter-store",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
