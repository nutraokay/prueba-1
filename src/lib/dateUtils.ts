const pad = (n: number) => String(n).padStart(2, "0");

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function toTimeKey(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function nowTimeKey(): string {
  return toTimeKey(new Date());
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const MESES_CORTOS = MESES.map((m) => m.slice(0, 3));

const DIAS_CORTOS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

export function monthLabel(year: number, month: number): string {
  return `${MESES[month][0].toUpperCase()}${MESES[month].slice(1)} ${year}`;
}

export function formatDateLong(key: string): string {
  const d = parseDateKey(key);
  return `${DIAS_CORTOS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

export function formatDateShort(key: string): string {
  const d = parseDateKey(key);
  return `${d.getDate()} ${MESES_CORTOS[d.getMonth()]}`;
}

/** Weeks are built as 7-cell rows starting on Monday, including days from adjacent months. */
export function buildMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday = 0
  const gridStart = new Date(year, month, 1 - startOffset);

  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    days.push(new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i));
  }
  return days;
}

export const WEEKDAY_LABELS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];

/** ISO-ish week key: Monday date of that week, as YYYY-MM-DD */
export function weekKeyForDate(d: Date): string {
  const dow = (d.getDay() + 6) % 7;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow);
  return toDateKey(monday);
}

export function addDays(key: string, delta: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function formatWeekRange(mondayKey: string): string {
  const start = parseDateKey(mondayKey);
  const end = parseDateKey(addDays(mondayKey, 6));
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${MESES_CORTOS[start.getMonth()]}`;
  }
  return `${start.getDate()} ${MESES_CORTOS[start.getMonth()]} – ${end.getDate()} ${MESES_CORTOS[end.getMonth()]}`;
}

/** Franja horaria amigable a partir de HH:mm */
export function timeBlock(time: string): string {
  const hour = Number(time.split(":")[0]);
  if (hour >= 5 && hour < 12) return "Mañana (5–12h)";
  if (hour >= 12 && hour < 18) return "Tarde (12–18h)";
  if (hour >= 18 && hour < 23) return "Noche (18–23h)";
  return "Madrugada (23–5h)";
}
