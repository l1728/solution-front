"use client";

import { useState } from "react";
import { RefreshCw, Users, Sparkles } from "lucide-react";
import { useRestaurantTables } from "@/features/tables/hooks/useRestaurantTables";
import { updateTableStatus } from "@/features/tables/api/tablesApi";

type TableStatus = "FREE" | "RESERVED" | "OCCUPIED" | "CLEANING";

const statuses: TableStatus[] = ["FREE", "RESERVED", "OCCUPIED", "CLEANING"];

function getStatusLabel(status: TableStatus | string) {
  if (status === "FREE") return "Вільний";
  if (status === "RESERVED") return "Бронь";
  if (status === "OCCUPIED") return "Зайнятий";
  if (status === "CLEANING") return "Прибирання";
  return status;
}

function getStatusClass(status: TableStatus | string) {
  if (status === "FREE")
    return "bg-emerald-400/15 text-emerald-300 border-emerald-400/30";
  if (status === "RESERVED")
    return "bg-yellow-400/15 text-yellow-300 border-yellow-400/30";
  if (status === "OCCUPIED")
    return "bg-red-400/15 text-red-300 border-red-400/30";
  if (status === "CLEANING")
    return "bg-orange-400/15 text-orange-300 border-orange-400/30";
  return "bg-white/10 text-white border-white/10";
}

export default function WaiterPage() {
  const { data: tables = [], isLoading, refetch } = useRestaurantTables();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleStatusChange(tableId: string, status: TableStatus) {
    try {
      setUpdatingId(tableId);
      await updateTableStatus(tableId, status);
      await refetch();
    } catch (error) {
      console.error("UPDATE TABLE STATUS ERROR:", error);
      alert("Не вдалося оновити статус столика");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#100c09] text-[#f3eadf]">
      <div className="mx-auto min-h-screen max-w-[430px] px-4 py-5">
        <div className="mb-5 rounded-[32px] border border-white/10 bg-[#211913]/80 p-5 shadow-2xl backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#d6b17c]">
                AURUM STAFF
              </p>
              <h1 className="mt-2 text-2xl font-light">Waiter Panel</h1>
            </div>

            <button
              onClick={() => refetch()}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-[#d6b17c]"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          <p className="mt-4 text-sm leading-6 text-[#c7b8a8]">
            Панель для демо: офіціант або адміністратор може змінювати статуси
            столиків у реальному часі.
          </p>
        </div>

        {isLoading && (
          <p className="rounded-2xl border border-white/10 bg-white/10 p-4 text-sm text-[#c7b8a8]">
            Завантажую столики...
          </p>
        )}

        <div className="space-y-3">
          {tables.map((table) => (
            <div
              key={table.id}
              className="rounded-[28px] border border-white/10 bg-[#211913]/75 p-4 shadow-xl backdrop-blur-xl"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">
                    Столик №{table.number}
                  </h2>

                  <div className="mt-1 flex items-center gap-2 text-sm text-[#c7b8a8]">
                    <Users size={15} className="text-[#d6b17c]" />
                    <span>{table.seats} місця</span>
                  </div>
                </div>

                <div
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClass(
                    table.status,
                  )}`}
                >
                  {getStatusLabel(table.status)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {statuses.map((status) => {
                  const isActive = table.status === status;
                  const isUpdating = updatingId === table.id;

                  return (
                    <button
                      key={status}
                      disabled={isUpdating || isActive}
                      onClick={() => handleStatusChange(table.id, status)}
                      className={`rounded-2xl border px-3 py-3 text-xs font-semibold transition ${
                        isActive
                          ? getStatusClass(status)
                          : "border-white/10 bg-white/5 text-[#f3eadf] active:scale-[0.98]"
                      } disabled:opacity-50`}
                    >
                      {isActive ? "✓ " : ""}
                      {getStatusLabel(status)}
                    </button>
                  );
                })}
              </div>

              {table.status === "CLEANING" && (
                <button
                  onClick={() => handleStatusChange(table.id, "FREE")}
                  disabled={updatingId === table.id}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#d6b17c] py-3 text-sm font-bold text-[#18120e] disabled:opacity-50"
                >
                  <Sparkles size={16} />
                  Прибирання завершено
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
