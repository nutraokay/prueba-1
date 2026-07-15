import { useMemo, useState } from "react";
import type { Entry, NewEntry } from "./types/entry";
import { todayKey } from "./lib/dateUtils";
import { groupByDate } from "./lib/stats";
import { exportCsv, exportJson } from "./lib/storage";
import { useEntries } from "./hooks/useEntries";
import { CalendarView } from "./components/CalendarView";
import { DayDetail } from "./components/DayDetail";
import { EntryForm } from "./components/EntryForm";
import { ResumenView } from "./components/ResumenView";

type Tab = "calendario" | "resumen";

export default function App() {
  const { entries, addEntry, updateEntry, deleteEntry } = useEntries();
  const [tab, setTab] = useState<Tab>("calendario");

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formDate, setFormDate] = useState(todayKey());
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const byDate = useMemo(() => groupByDate(entries), [entries]);
  const selectedDayEntries = selectedDate ? byDate.get(selectedDate) ?? [] : [];

  const changeMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const openQuickAdd = () => {
    setEditingEntry(null);
    setFormDate(todayKey());
    setFormOpen(true);
  };

  const openAddForDay = () => {
    if (!selectedDate) return;
    setEditingEntry(null);
    setFormDate(selectedDate);
    setFormOpen(true);
  };

  const openEditEntry = (entry: Entry) => {
    setEditingEntry(entry);
    setFormDate(entry.date);
    setFormOpen(true);
  };

  const handleSubmit = (data: NewEntry) => {
    if (editingEntry) {
      updateEntry(editingEntry.id, data);
    } else {
      addEntry(data);
    }
    setFormOpen(false);
    setEditingEntry(null);
    setSelectedDate(data.date);
  };

  const handleDelete = (id: string) => {
    deleteEntry(id);
    setFormOpen(false);
    setEditingEntry(null);
  };

  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-30 border-b border-eucalipto-100/80 bg-celeste-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-lg font-bold text-eucalipto-900">Mi registro diario</h1>
            <p className="text-xs text-eucalipto-500">un espacio para ti, sin juicio</p>
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => setExportMenuOpen((v) => !v)}
              aria-label="Exportar datos"
              className="grid h-9 w-9 place-items-center rounded-full text-eucalipto-600 transition hover:bg-eucalipto-100"
            >
              ⬇
            </button>
            {exportMenuOpen && (
              <div
                className="absolute right-0 top-11 z-40 w-48 rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-eucalipto-100 animate-pop-in"
                onMouseLeave={() => setExportMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    exportJson(entries);
                    setExportMenuOpen(false);
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left text-sm text-eucalipto-800 hover:bg-eucalipto-50"
                >
                  Exportar como JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportCsv(entries);
                    setExportMenuOpen(false);
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left text-sm text-eucalipto-800 hover:bg-eucalipto-50"
                >
                  Exportar como CSV
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mx-auto flex max-w-2xl gap-1 px-4 pb-3 sm:px-6">
          <button
            type="button"
            onClick={() => setTab("calendario")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === "calendario"
                ? "bg-eucalipto-500 text-white shadow-sm"
                : "text-eucalipto-600 hover:bg-eucalipto-100"
            }`}
          >
            Calendario
          </button>
          <button
            type="button"
            onClick={() => setTab("resumen")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === "resumen"
                ? "bg-eucalipto-500 text-white shadow-sm"
                : "text-eucalipto-600 hover:bg-eucalipto-100"
            }`}
          >
            Resumen
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-5 sm:px-6">
        {tab === "calendario" ? (
          <CalendarView
            year={year}
            month={month}
            entries={entries}
            onChangeMonth={changeMonth}
            onSelectDay={setSelectedDate}
          />
        ) : (
          <ResumenView entries={entries} />
        )}
      </main>

      <button
        type="button"
        onClick={openQuickAdd}
        aria-label="Registrar una sensación ahora"
        className="fixed bottom-6 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-rosado-400 text-2xl text-white shadow-lg transition hover:bg-rosado-500 active:scale-95 sm:bottom-8 sm:right-8"
      >
        +
      </button>

      {selectedDate && !formOpen && (
        <DayDetail
          dateKey={selectedDate}
          entries={selectedDayEntries}
          onClose={() => setSelectedDate(null)}
          onAddEntry={openAddForDay}
          onEditEntry={openEditEntry}
        />
      )}

      {formOpen && (
        <EntryForm
          initialDate={formDate}
          editingEntry={editingEntry}
          onClose={() => {
            setFormOpen(false);
            setEditingEntry(null);
          }}
          onSubmit={handleSubmit}
          onDelete={editingEntry ? handleDelete : undefined}
        />
      )}
    </div>
  );
}
