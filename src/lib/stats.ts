import type { Entry, Intensity } from "../types/entry";
import { addDays, formatWeekRange, timeBlock, weekKeyForDate, parseDateKey } from "./dateUtils";

const INTENSITY_SCORE: Record<Intensity, number> = { baja: 1, media: 2, alta: 3 };

export function avgIntensity(entries: Entry[]): number {
  if (entries.length === 0) return 0;
  const sum = entries.reduce((acc, e) => acc + INTENSITY_SCORE[e.intensity], 0);
  return sum / entries.length;
}

export function intensityLabel(score: number): string {
  if (score === 0) return "—";
  if (score < 1.67) return "baja";
  if (score < 2.34) return "media";
  return "alta";
}

export interface WeekSummary {
  weekKey: string;
  label: string;
  positives: Entry[];
  cravings: Entry[];
  avgPositiveIntensity: number;
  avgCravingIntensity: number;
  topCravingBlock: string | null;
}

export function summarizeWeek(entries: Entry[], mondayKey: string): WeekSummary {
  const end = addDays(mondayKey, 6);
  const inWeek = entries.filter((e) => e.date >= mondayKey && e.date <= end);
  const positives = inWeek.filter((e) => e.type === "positiva");
  const cravings = inWeek.filter((e) => e.type === "craving");

  const blockCounts = new Map<string, number>();
  for (const c of cravings) {
    const block = timeBlock(c.time);
    blockCounts.set(block, (blockCounts.get(block) ?? 0) + 1);
  }
  let topCravingBlock: string | null = null;
  let topCount = 0;
  for (const [block, count] of blockCounts) {
    if (count > topCount) {
      topCount = count;
      topCravingBlock = block;
    }
  }

  return {
    weekKey: mondayKey,
    label: formatWeekRange(mondayKey),
    positives,
    cravings,
    avgPositiveIntensity: avgIntensity(positives),
    avgCravingIntensity: avgIntensity(cravings),
    topCravingBlock,
  };
}

export function currentWeekKey(): string {
  return weekKeyForDate(new Date());
}

export function lastNWeekKeys(n: number, fromWeekKey: string): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    keys.push(addDays(fromWeekKey, -7 * i));
  }
  return keys;
}

export interface TrendPoint {
  weekKey: string;
  label: string;
  cravingCount: number;
  positiveCount: number;
  avgCravingIntensity: number;
}

export function buildTrend(entries: Entry[], weeks: number): TrendPoint[] {
  const from = currentWeekKey();
  return lastNWeekKeys(weeks, from).map((weekKey) => {
    const s = summarizeWeek(entries, weekKey);
    return {
      weekKey,
      label: s.label,
      cravingCount: s.cravings.length,
      positiveCount: s.positives.length,
      avgCravingIntensity: Math.round(s.avgCravingIntensity * 10) / 10,
    };
  });
}

export interface StrategyStat {
  strategy: string;
  timesUsed: number;
  timesWorked: number;
  timesPartial: number;
  timesFailed: number;
  successRate: number;
}

export function rankStrategies(entries: Entry[]): StrategyStat[] {
  const cravings = entries.filter((e) => e.type === "craving" && e.text.trim());
  const map = new Map<string, StrategyStat>();
  for (const c of cravings) {
    const key = c.text.trim();
    const existing = map.get(key) ?? {
      strategy: key,
      timesUsed: 0,
      timesWorked: 0,
      timesPartial: 0,
      timesFailed: 0,
      successRate: 0,
    };
    existing.timesUsed += 1;
    if (c.result === "funcionó") existing.timesWorked += 1;
    else if (c.result === "parcial") existing.timesPartial += 1;
    else if (c.result === "no funcionó") existing.timesFailed += 1;
    map.set(key, existing);
  }
  const list = Array.from(map.values()).map((s) => ({
    ...s,
    successRate: s.timesUsed ? (s.timesWorked + s.timesPartial * 0.5) / s.timesUsed : 0,
  }));
  return list.sort((a, b) => b.successRate - a.successRate || b.timesUsed - a.timesUsed);
}

export function topAchievements(entries: Entry[], limit = 10): Entry[] {
  return entries
    .filter((e) => e.type === "positiva")
    .slice()
    .sort((a, b) => {
      const scoreDiff = INTENSITY_SCORE[b.intensity] - INTENSITY_SCORE[a.intensity];
      if (scoreDiff !== 0) return scoreDiff;
      return b.date.localeCompare(a.date) || b.time.localeCompare(a.time);
    })
    .slice(0, limit);
}

export type DayBalance = "positiva" | "craving" | "mixto" | "vacío";

export function dayBalance(dayEntries: Entry[]): DayBalance {
  if (dayEntries.length === 0) return "vacío";
  const positives = dayEntries.filter((e) => e.type === "positiva").length;
  const cravings = dayEntries.filter((e) => e.type === "craving").length;
  if (positives > 0 && cravings === 0) return "positiva";
  if (cravings > 0 && positives === 0) return "craving";
  return "mixto";
}

export function groupByDate(entries: Entry[]): Map<string, Entry[]> {
  const map = new Map<string, Entry[]>();
  for (const e of entries) {
    const list = map.get(e.date) ?? [];
    list.push(e);
    map.set(e.date, list);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.time.localeCompare(b.time));
  }
  return map;
}

export function monthEntryCount(entries: Entry[], year: number, month: number): number {
  return entries.filter((e) => {
    const d = parseDateKey(e.date);
    return d.getFullYear() === year && d.getMonth() === month;
  }).length;
}
