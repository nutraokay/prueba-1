import type { Entry } from "../types/entry";
import { buildMonthGrid, monthLabel, todayKey, toDateKey, WEEKDAY_LABELS } from "../lib/dateUtils";
import { dayBalance, groupByDate } from "../lib/stats";

interface CalendarViewProps {
  year: number;
  month: number;
  entries: Entry[];
  onChangeMonth: (delta: number) => void;
  onSelectDay: (dateKey: string) => void;
}

const DOT_STYLES: Record<string, string> = {
  positiva: "bg-eucalipto-400",
  craving: "bg-rosado-400",
  mixto: "bg-celeste-400",
  vacío: "",
};

export function CalendarView({ year, month, entries, onChangeMonth, onSelectDay }: CalendarViewProps) {
  const byDate = groupByDate(entries);
  const grid = buildMonthGrid(year, month);
  const today = todayKey();

  return (
    <div className="rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-eucalipto-100 backdrop-blur sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onChangeMonth(-1)}
          aria-label="Mes anterior"
          className="grid h-9 w-9 place-items-center rounded-full text-eucalipto-600 transition hover:bg-eucalipto-50"
        >
          ‹
        </button>
        <h2 className="text-base font-semibold capitalize text-eucalipto-900 sm:text-lg">
          {monthLabel(year, month)}
        </h2>
        <button
          type="button"
          onClick={() => onChangeMonth(1)}
          aria-label="Mes siguiente"
          className="grid h-9 w-9 place-items-center rounded-full text-eucalipto-600 transition hover:bg-eucalipto-50"
        >
          ›
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase tracking-wide text-eucalipto-400">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {grid.map((date) => {
          const key = toDateKey(date);
          const inMonth = date.getMonth() === month;
          const dayEntries = byDate.get(key) ?? [];
          const balance = dayBalance(dayEntries);
          const isToday = key === today;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDay(key)}
              className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-xl text-sm transition ${
                inMonth ? "text-eucalipto-900" : "text-eucalipto-300"
              } ${isToday ? "ring-2 ring-celeste-400" : ""} hover:bg-eucalipto-50 active:scale-95`}
            >
              <span className={isToday ? "font-bold" : ""}>{date.getDate()}</span>
              <span className="flex h-1.5 items-center gap-0.5">
                {balance !== "vacío" && (
                  <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[balance]}`} />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-eucalipto-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-eucalipto-400" /> día con más calma
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rosado-400" /> día con cravings
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-celeste-400" /> día mixto
        </span>
      </div>
    </div>
  );
}
