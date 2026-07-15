import { useEffect, useState } from "react";
import type { CravingResult, Entry, EntryType, Intensity, NewEntry } from "../types/entry";
import { nowTimeKey, todayKey } from "../lib/dateUtils";

interface EntryFormProps {
  initialDate: string;
  editingEntry?: Entry | null;
  onClose: () => void;
  onSubmit: (data: NewEntry) => void;
  onDelete?: (id: string) => void;
}

const INTENSITIES: Intensity[] = ["baja", "media", "alta"];
const RESULTS: CravingResult[] = ["funcionó", "parcial", "no funcionó"];

export function EntryForm({ initialDate, editingEntry, onClose, onSubmit, onDelete }: EntryFormProps) {
  const [type, setType] = useState<EntryType | null>(editingEntry?.type ?? null);
  const [date, setDate] = useState(editingEntry?.date ?? initialDate);
  const [time, setTime] = useState(editingEntry?.time ?? nowTimeKey());
  const [intensity, setIntensity] = useState<Intensity>(editingEntry?.intensity ?? "media");
  const [text, setText] = useState(editingEntry?.text ?? "");
  const [context, setContext] = useState(editingEntry?.context ?? "");
  const [result, setResult] = useState<CravingResult | "">(editingEntry?.result ?? "");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const handleSubmit = () => {
    if (!type) return;
    onSubmit({
      date,
      time,
      type,
      intensity,
      text: text.trim(),
      context: context.trim() || undefined,
      result: type === "craving" && result ? result : undefined,
    });
  };

  const isEditing = Boolean(editingEntry);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-eucalipto-900/30 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop-in max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:max-w-md sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-eucalipto-900">
            {isEditing ? "Editar registro" : "Nuevo registro"}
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

        {!type ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setType("positiva")}
              className="group flex flex-col items-center gap-2 rounded-2xl border-2 border-eucalipto-200 bg-eucalipto-50 px-4 py-6 text-center transition hover:border-eucalipto-400 hover:bg-eucalipto-100 active:scale-[0.98]"
            >
              <span className="text-3xl">🌿</span>
              <span className="font-semibold text-eucalipto-800">Sensación positiva</span>
              <span className="text-xs text-eucalipto-600">Un momento bueno, un logro, calma</span>
            </button>
            <button
              type="button"
              onClick={() => setType("craving")}
              className="group flex flex-col items-center gap-2 rounded-2xl border-2 border-rosado-200 bg-rosado-50 px-4 py-6 text-center transition hover:border-rosado-400 hover:bg-rosado-100 active:scale-[0.98]"
            >
              <span className="text-3xl">🌊</span>
              <span className="font-semibold text-rosado-700">Craving</span>
              <span className="text-xs text-rosado-600">Ganas de consumir que aparecieron</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${
                type === "positiva" ? "bg-eucalipto-50 text-eucalipto-700" : "bg-rosado-50 text-rosado-700"
              }`}
            >
              <span>{type === "positiva" ? "🌿" : "🌊"}</span>
              <span>{type === "positiva" ? "Sensación positiva" : "Craving"}</span>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setType(null)}
                  className="ml-auto text-xs underline opacity-70 hover:opacity-100"
                >
                  cambiar
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-eucalipto-800">Fecha</span>
                <input
                  type="date"
                  value={date}
                  max={todayKey()}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-eucalipto-200 bg-white px-3 py-2 text-eucalipto-900 focus:border-eucalipto-400 focus:outline-none"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-eucalipto-800">Hora</span>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-eucalipto-200 bg-white px-3 py-2 text-eucalipto-900 focus:border-eucalipto-400 focus:outline-none"
                />
              </label>
            </div>

            <div>
              <span className="mb-2 block text-sm font-medium text-eucalipto-800">Intensidad</span>
              <div className="grid grid-cols-3 gap-2">
                {INTENSITIES.map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIntensity(i)}
                    className={`rounded-xl border-2 py-2 text-sm font-medium capitalize transition ${
                      intensity === i
                        ? type === "positiva"
                          ? "border-eucalipto-500 bg-eucalipto-500 text-white"
                          : "border-rosado-500 bg-rosado-500 text-white"
                        : "border-eucalipto-100 bg-white text-eucalipto-700 hover:border-eucalipto-300"
                    }`}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-eucalipto-800">
                {type === "positiva" ? "¿Qué pasó o qué sentiste?" : "¿Qué hiciste para resolverlo?"}
              </span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                placeholder={
                  type === "positiva"
                    ? "Ej: Fui al parque y ni me acordé de la marihuana"
                    : "Ej: Salí a caminar, tomé agua, llamé a un amigo…"
                }
                className="w-full resize-none rounded-xl border border-eucalipto-200 bg-white px-3 py-2 text-eucalipto-900 focus:border-eucalipto-400 focus:outline-none"
              />
            </label>

            {type === "craving" && (
              <div>
                <span className="mb-2 block text-sm font-medium text-eucalipto-800">¿Resultó?</span>
                <div className="grid grid-cols-3 gap-2">
                  {RESULTS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setResult(result === r ? "" : r)}
                      className={`rounded-xl border-2 py-2 text-xs font-medium capitalize transition ${
                        result === r
                          ? "border-celeste-500 bg-celeste-500 text-white"
                          : "border-celeste-100 bg-white text-celeste-700 hover:border-celeste-300"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-eucalipto-800">
                Contexto <span className="font-normal text-eucalipto-400">(opcional)</span>
              </span>
              <input
                type="text"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder={
                  type === "positiva" ? "Lugar, actividad, con quién…" : "Disparador, lugar, ánimo previo…"
                }
                className="w-full rounded-xl border border-eucalipto-200 bg-white px-3 py-2 text-eucalipto-900 focus:border-eucalipto-400 focus:outline-none"
              />
            </label>

            <div className="flex gap-2 pt-1">
              {isEditing && onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(editingEntry!.id)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-rosado-600 transition hover:bg-rosado-50"
                >
                  Eliminar
                </button>
              )}
              <button
                type="button"
                onClick={handleSubmit}
                className={`flex-1 rounded-xl py-3 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98] ${
                  type === "positiva"
                    ? "bg-eucalipto-500 hover:bg-eucalipto-600"
                    : "bg-rosado-500 hover:bg-rosado-600"
                }`}
              >
                Guardar registro
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
