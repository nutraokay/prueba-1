import { useEffect, useState, type FormEvent } from "react";
import type { DatosEquipo, Equipo, TipoEquipo } from "../types/temperature";

interface EquipoFormModalProps {
  equipoInicial: Equipo | null;
  onGuardar: (datos: DatosEquipo) => Promise<{ error: string | null }>;
  onCerrar: () => void;
}

const VALORES_VACIOS: DatosEquipo = {
  nombre: "",
  tipo: "Refrigerador",
  ubicacion: "",
  tempMin: 0,
  tempMax: 5,
};

export function EquipoFormModal({ equipoInicial, onGuardar, onCerrar }: EquipoFormModalProps) {
  const [form, setForm] = useState<DatosEquipo>(equipoInicial ?? VALORES_VACIOS);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(equipoInicial ?? VALORES_VACIOS);
    setError(null);
  }, [equipoInicial]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.tempMin >= form.tempMax) {
      setError("La temperatura mínima debe ser menor que la máxima.");
      return;
    }
    setEnviando(true);
    setError(null);
    const { error } = await onGuardar(form);
    setEnviando(false);
    if (error) {
      setError(error);
      return;
    }
    onCerrar();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-calypso-900/40 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg">
        <h2 className="text-base font-semibold text-calypso-900">
          {equipoInicial ? "Editar equipo" : "Agregar equipo"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-medium text-calypso-600">Nombre</label>
            <input
              required
              autoFocus
              type="text"
              placeholder="Ej: Refrigerador Cocina 2"
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-calypso-600">Tipo</label>
            <select
              value={form.tipo}
              onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value as TipoEquipo }))}
              className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
            >
              <option value="Refrigerador">Refrigerador</option>
              <option value="Congelador">Congelador</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-calypso-600">Ubicación (opcional)</label>
            <input
              type="text"
              placeholder="Ej: Cocina fría"
              value={form.ubicacion}
              onChange={(e) => setForm((f) => ({ ...f, ubicacion: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-calypso-600">Temp. mínima (°C)</label>
              <input
                required
                type="number"
                step="0.1"
                value={form.tempMin}
                onChange={(e) => setForm((f) => ({ ...f, tempMin: parseFloat(e.target.value) }))}
                className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-calypso-600">Temp. máxima (°C)</label>
              <input
                required
                type="number"
                step="0.1"
                value={form.tempMax}
                onChange={(e) => setForm((f) => ({ ...f, tempMax: parseFloat(e.target.value) }))}
                className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
              />
            </div>
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onCerrar}
              className="flex-1 rounded-lg border border-calypso-200 py-2.5 text-sm font-semibold text-calypso-600 transition-colors hover:bg-calypso-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="flex-1 rounded-lg bg-calypso-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-calypso-700 disabled:opacity-60"
            >
              {enviando ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
