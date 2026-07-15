import { useCallback, useEffect, useState } from "react";
import type { Entry, NewEntry } from "../types/entry";
import { createEntry, loadEntries, saveEntries } from "../lib/storage";

export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>(() => loadEntries());

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  const addEntry = useCallback((data: NewEntry) => {
    const entry = createEntry(data);
    setEntries((prev) => [...prev, entry]);
    return entry;
  }, []);

  const updateEntry = useCallback((id: string, data: Partial<NewEntry>) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { entries, addEntry, updateEntry, deleteEntry };
}
