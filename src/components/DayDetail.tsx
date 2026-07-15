import type { Entry } from "../types/entry";
import { formatDateLong } from "../lib/dateUtils";

interface DayDetailProps {
  dateKey: string;
  entries: Entry[];
  onClose: () => void;
  onAddEntry: () => void;
  onEditEntry: (entry: Entry) => void;
}

const RESULT_LABEL: Record<string, string> = {
  "funcionó": "funcionó ✓",
  parcial: "funcionó a medias",
  "no funcionó": "no funcionó esta vez",
};

export function DayDetail({ dateKey, entries, onClose, onAddEntry, onEditEntry }: DayDetailProps) {
  const sorted = entries.slice().sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-eucalipto-900/30 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop-in flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-eucalipto-100 px-6 py-4">
          <h2 className="text-base font-semibold capitalize text-eucalipto-900">
            {formatDateLong(dateKey)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-8 w-8 place-items-center rounded-full text-eucalipto-600 transition hover:bg-eucalipto-50"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {sorted.length === 0 ? (
            <div className="py-10 text-center text-eucalipto-400">
              <p className="text-3xl">🌤️</p>
              <p className="mt-2 text-sm">Todavía no hay registros este día.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {sorted.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => onEditEntry(entry)}
                    className={`w-full rounded-2xl border px-4 py-3 text-left transition hover:shadow-sm ${
                      entry.type === "positiva"
                        ? "border-eucalipto-200 bg-eucalipto-50/60"
                        : "border-rosado-200 bg-rosado-50/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        <span>{entry.type === "positiva" ? "🌿" : "🌊"}</span>
                        <span className={entry.type === "positiva" ? "text-eucalipto-800" : "text-rosado-700"}>
                          {entry.type === "positiva" ? "Sensación positiva" : "Craving"}
                        </span>
                      </span>
                      <span className="text-xs font-medium text-eucalipto-500">{entry.time}</span>
                    </div>
                    {entry.text && (
                      <p className="mt-1.5 text-sm text-eucalipto-800">{entry.text}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="rounded-full bg-white px-2 py-0.5 capitalize text-eucalipto-600 ring-1 ring-eucalipto-200">
                        intensidad {entry.intensity}
                      </span>
                      {entry.context && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-celeste-600 ring-1 ring-celeste-200">
                          {entry.context}
                        </span>
                      )}
                      {entry.result && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-rosado-600 ring-1 ring-rosado-200">
                          {RESULT_LABEL[entry.result]}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-eucalipto-100 px-6 py-4">
          <button
            type="button"
            onClick={onAddEntry}
            className="w-full rounded-xl bg-celeste-500 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-celeste-600 active:scale-[0.98]"
          >
            + Nueva entrada este día
          </button>
        </div>
      </div>
    </div>
  );
}
