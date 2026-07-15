import type { Entry, NewEntry } from "../types/entry";

const STORAGE_KEY = "sensaciones.entries.v1";

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function loadEntries(): Entry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Entry[];
  } catch {
    return [];
  }
}

export function saveEntries(entries: Entry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function createEntry(data: NewEntry): Entry {
  return {
    ...data,
    id: generateId(),
    createdAt: Date.now(),
  };
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function entriesToCsv(entries: Entry[]): string {
  const headers = [
    "fecha",
    "hora",
    "tipo",
    "intensidad",
    "texto",
    "contexto",
    "resultado",
  ];
  const rows = entries
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .map((e) =>
      [e.date, e.time, e.type, e.intensity, e.text, e.context ?? "", e.result ?? ""]
        .map((v) => csvEscape(String(v)))
        .join(","),
    );
  return [headers.join(","), ...rows].join("\n");
}

export function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportJson(entries: Entry[]): void {
  downloadFile(
    `registro-sensaciones-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(entries, null, 2),
    "application/json",
  );
}

export function exportCsv(entries: Entry[]): void {
  downloadFile(
    `registro-sensaciones-${new Date().toISOString().slice(0, 10)}.csv`,
    entriesToCsv(entries),
    "text/csv",
  );
}
