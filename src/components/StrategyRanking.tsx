import type { StrategyStat } from "../lib/stats";

interface StrategyRankingProps {
  strategies: StrategyStat[];
}

export function StrategyRanking({ strategies }: StrategyRankingProps) {
  const top = strategies.slice(0, 6);

  return (
    <div className="rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-eucalipto-100 backdrop-blur sm:p-6">
      <h3 className="mb-1 text-sm font-semibold text-eucalipto-900">Estrategias que te han funcionado</h3>
      <p className="mb-4 text-xs text-eucalipto-500">
        Ordenadas por qué tan seguido resolvieron el craving.
      </p>
      {top.length === 0 ? (
        <p className="py-6 text-center text-sm text-eucalipto-400">
          Cuando registres cravings y cómo los resolviste, aquí verás qué te sirve más.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {top.map((s, i) => (
            <li
              key={s.strategy}
              className="flex items-center gap-3 rounded-2xl bg-celeste-50 px-4 py-3"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-celeste-400 text-xs font-bold text-white">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-eucalipto-900">{s.strategy}</p>
                <p className="text-xs text-eucalipto-500">
                  usada {s.timesUsed} {s.timesUsed === 1 ? "vez" : "veces"} · funcionó {s.timesWorked}
                  {s.timesPartial > 0 ? `, a medias ${s.timesPartial}` : ""}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-celeste-600 ring-1 ring-celeste-200">
                {Math.round(s.successRate * 100)}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
