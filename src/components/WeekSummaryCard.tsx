import type { WeekSummary } from "../lib/stats";
import { intensityLabel } from "../lib/stats";

interface WeekSummaryCardProps {
  summary: WeekSummary;
  onChangeWeek: (delta: number) => void;
  isCurrentWeek: boolean;
}

export function WeekSummaryCard({ summary, onChangeWeek, isCurrentWeek }: WeekSummaryCardProps) {
  return (
    <div className="rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-eucalipto-100 backdrop-blur sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onChangeWeek(-1)}
          aria-label="Semana anterior"
          className="grid h-8 w-8 place-items-center rounded-full text-eucalipto-600 transition hover:bg-eucalipto-50"
        >
          ‹
        </button>
        <div className="text-center">
          <h3 className="text-sm font-semibold text-eucalipto-900">Semana del {summary.label}</h3>
          {isCurrentWeek && <span className="text-xs text-celeste-500">esta semana</span>}
        </div>
        <button
          type="button"
          onClick={() => onChangeWeek(1)}
          disabled={isCurrentWeek}
          aria-label="Semana siguiente"
          className="grid h-8 w-8 place-items-center rounded-full text-eucalipto-600 transition hover:bg-eucalipto-50 disabled:opacity-30"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-eucalipto-50 p-4 text-center">
          <p className="text-2xl font-bold text-eucalipto-700">{summary.positives.length}</p>
          <p className="text-xs font-medium text-eucalipto-600">sensaciones positivas 🌿</p>
          <p className="mt-1 text-xs text-eucalipto-500">
            intensidad promedio: {intensityLabel(summary.avgPositiveIntensity)}
          </p>
        </div>
        <div className="rounded-2xl bg-rosado-50 p-4 text-center">
          <p className="text-2xl font-bold text-rosado-600">{summary.cravings.length}</p>
          <p className="text-xs font-medium text-rosado-600">cravings registrados 🌊</p>
          <p className="mt-1 text-xs text-rosado-500">
            intensidad promedio: {intensityLabel(summary.avgCravingIntensity)}
          </p>
        </div>
      </div>

      {summary.topCravingBlock && (
        <p className="mt-4 rounded-xl bg-celeste-50 px-4 py-3 text-center text-sm text-celeste-700">
          Esta semana los cravings aparecieron más seguido en la <strong>{summary.topCravingBlock}</strong>
        </p>
      )}

      {summary.positives.length === 0 && summary.cravings.length === 0 && (
        <p className="mt-4 text-center text-sm text-eucalipto-400">
          Sin registros esta semana todavía. Cada entrada suma para ver tu progreso.
        </p>
      )}
    </div>
  );
}
