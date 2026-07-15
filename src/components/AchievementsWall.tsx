import type { Entry } from "../types/entry";
import { formatDateShort } from "../lib/dateUtils";

interface AchievementsWallProps {
  entries: Entry[];
}

export function AchievementsWall({ entries }: AchievementsWallProps) {
  return (
    <div className="rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-eucalipto-100 backdrop-blur sm:p-6">
      <h3 className="mb-1 text-sm font-semibold text-eucalipto-900">Muro de logros ✨</h3>
      <p className="mb-4 text-xs text-eucalipto-500">Tus momentos más intensos de calma y bienestar.</p>
      {entries.length === 0 ? (
        <p className="py-6 text-center text-sm text-eucalipto-400">
          Cada sensación positiva que registres va a aparecer aquí.
        </p>
      ) : (
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {entries.map((e) => (
            <li key={e.id} className="rounded-2xl bg-eucalipto-50 px-4 py-3">
              <p className="text-xs font-medium text-eucalipto-500">
                {formatDateShort(e.date)} · {e.time}
              </p>
              <p className="mt-1 text-sm text-eucalipto-900">{e.text || "Sensación positiva"}</p>
              {e.context && <p className="mt-1 text-xs text-eucalipto-600">{e.context}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
