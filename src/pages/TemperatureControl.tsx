import { useMemo, useState, type FormEvent } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TopBar } from "../components/TopBar";
import { EQUIPOS, RESPONSABLES, TURNOS } from "../data/equipos";
import { SEDES } from "../data/sedes";
import { useTemperatureReadings } from "../hooks/useTemperatureReadings";
import { useAuth } from "../context/AuthContext";
import {
  conEstado,
  estadoDeEquipo,
  tieneAlertaSostenida,
  type EstadoEquipo,
} from "../lib/temperatureLogic";
import type { Turno } from "../types/temperature";

const ESTADO_LABEL: Record<EstadoEquipo, string> = {
  ok: "En rango",
  atencion: "Fuera de rango",
  alerta: "Alerta sostenida",
};

const ESTADO_STYLE: Record<EstadoEquipo, string> = {
  ok: "bg-calypso-100 text-calypso-700",
  atencion: "bg-amber-100 text-amber-700",
  alerta: "bg-rose-600 text-white",
};

function formatHora(iso: string) {
  return new Date(iso).toLocaleString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TemperatureControl() {
  const { perfil } = useAuth();
  const { registros, cargando, error, agregarRegistro } = useTemperatureReadings();
  const esAdmin = perfil?.role === "admin";

  const [sedeActiva, setSedeActiva] = useState<string>(esAdmin ? SEDES[0] : (perfil?.sede ?? ""));
  const sedeFiltro = esAdmin ? sedeActiva : (perfil?.sede ?? undefined);

  const [equipoSeleccionado, setEquipoSeleccionado] = useState(EQUIPOS[0].id);
  const [form, setForm] = useState({
    equipoId: EQUIPOS[0].id,
    temperatura: "",
    turno: TURNOS[0] as Turno,
    responsable: RESPONSABLES[0],
  });
  const [confirmacion, setConfirmacion] = useState<string | null>(null);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const equipo = EQUIPOS.find((e) => e.id === equipoSeleccionado)!;
  const historialEquipo = useMemo(
    () => conEstado(equipo, registros, sedeFiltro),
    [equipo, registros, sedeFiltro],
  );
  const alertaSostenida = tieneAlertaSostenida(historialEquipo);

  const datosGrafico = historialEquipo.map((r) => ({
    ...r,
    horaLabel: formatHora(r.timestamp),
  }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const temp = parseFloat(form.temperatura);
    if (Number.isNaN(temp)) return;

    setEnviando(true);
    setErrorEnvio(null);
    const { error } = await agregarRegistro({
      equipoId: form.equipoId,
      temperatura: temp,
      turno: form.turno,
      responsable: form.responsable,
    });
    setEnviando(false);

    if (error) {
      setErrorEnvio(error);
      return;
    }

    setEquipoSeleccionado(form.equipoId);
    setConfirmacion("Registro guardado correctamente.");
    setForm((f) => ({ ...f, temperatura: "" }));
    setTimeout(() => setConfirmacion(null), 3000);
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar
        titulo="Control de Temperatura"
        subtitulo="Refrigeradores y congeladores · registro y monitoreo"
      />

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {esAdmin && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-calypso-400">
              Comparando sede:
            </span>
            {SEDES.map((s) => (
              <button
                key={s}
                onClick={() => setSedeActiva(s)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  s === sedeActiva
                    ? "bg-calypso-600 text-white"
                    : "bg-white text-calypso-600 ring-1 ring-inset ring-calypso-200 hover:bg-calypso-50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {cargando && registros.length === 0 && (
          <div className="mb-6 rounded-2xl border border-calypso-100 bg-white px-4 py-3 text-sm text-calypso-500">
            Cargando registros…
          </div>
        )}

        {/* Estado de equipos */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EQUIPOS.map((eq) => {
            const historial = conEstado(eq, registros, sedeFiltro);
            const est = estadoDeEquipo(historial);
            const ultimo = historial[historial.length - 1];
            const seleccionado = eq.id === equipoSeleccionado;
            return (
              <button
                key={eq.id}
                onClick={() => setEquipoSeleccionado(eq.id)}
                className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition-all ${
                  seleccionado
                    ? "border-calypso-400 ring-2 ring-calypso-200"
                    : "border-calypso-100 hover:border-calypso-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-calypso-900">{eq.nombre}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${ESTADO_STYLE[est]}`}
                  >
                    {ESTADO_LABEL[est]}
                  </span>
                </div>
                <p className="mt-1 text-xs text-calypso-400">{eq.ubicacion}</p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-2xl font-semibold text-calypso-800">
                    {ultimo ? `${ultimo.temperatura}°C` : "—"}
                  </p>
                  <p className="text-[11px] text-calypso-400">
                    Rango {eq.tempMin}° a {eq.tempMax}°C
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {alertaSostenida && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-5 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
              !
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-rose-700">
                Alerta: temperatura sostenida fuera de rango en {equipo.nombre}
              </p>
              <p className="text-xs text-rose-600">
                Se registraron 3 o más lecturas consecutivas fuera del rango seguro
                ({equipo.tempMin}° a {equipo.tempMax}°C). Revisa el equipo y notifica al
                encargado de cocina.
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Gráfico */}
          <div className="rounded-2xl border border-calypso-100 bg-white p-5 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-calypso-900">
                  Historial de temperatura — {equipo.nombre}
                </h2>
                <p className="text-xs text-calypso-400">
                  Zona sombreada = rango seguro ({equipo.tempMin}° a {equipo.tempMax}°C)
                </p>
              </div>
            </div>

            {datosGrafico.length === 0 ? (
              <div className="mt-4 flex h-80 w-full items-center justify-center rounded-xl border border-dashed border-calypso-200 text-sm text-calypso-400">
                Aún no hay registros para este equipo.
              </div>
            ) : (
              <div className="mt-4 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={datosGrafico} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ece4f5" />
                    <XAxis
                      dataKey="horaLabel"
                      tick={{ fontSize: 11, fill: "#7a6a8f" }}
                      interval="preserveStartEnd"
                      minTickGap={30}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#7a6a8f" }}
                      domain={["dataMin - 3", "dataMax + 3"]}
                      width={56}
                      tickFormatter={(value: number) => `${Math.round(value)}°C`}
                    />
                    <ReferenceArea
                      y1={equipo.tempMin}
                      y2={equipo.tempMax}
                      fill="#8965b8"
                      fillOpacity={0.1}
                      strokeOpacity={0}
                    />
                    <Tooltip
                      formatter={(value) => [`${value}°C`, "Temperatura"]}
                      labelFormatter={(label) => `Registro: ${label}`}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #eee7f7",
                        fontSize: 12,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="temperatura"
                      stroke="#714f9c"
                      strokeWidth={2}
                      dot={(props) => {
                        const { cx, cy, payload, index } = props;
                        const fuera = payload.fueraDeRango;
                        return (
                          <circle
                            key={`dot-${index}`}
                            cx={cx}
                            cy={cy}
                            r={fuera ? 4.5 : 3}
                            fill={fuera ? "#e11d48" : "#714f9c"}
                            stroke="#fff"
                            strokeWidth={1}
                          />
                        );
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="mt-3 flex items-center gap-4 text-xs text-calypso-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-calypso-600" /> En rango
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Fuera de rango
              </span>
            </div>
          </div>

          {/* Formulario (solo cuentas de sede — el admin ve en modo comparación) */}
          <div className="rounded-2xl border border-calypso-100 bg-white p-5 shadow-sm">
            {esAdmin ? (
              <>
                <h2 className="text-sm font-semibold text-calypso-900">Modo comparación</h2>
                <p className="mt-2 text-sm text-calypso-500">
                  Tu cuenta de administrador puede ver los registros de las 3 sedes, pero no
                  registra lecturas. Para registrar una temperatura, entra con la cuenta de la
                  sede correspondiente.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-sm font-semibold text-calypso-900">Registrar temperatura</h2>
                <p className="text-xs text-calypso-400">La hora se registra automáticamente</p>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  <div>
                    <label className="text-xs font-medium text-calypso-600">Equipo</label>
                    <select
                      value={form.equipoId}
                      onChange={(e) => setForm((f) => ({ ...f, equipoId: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
                    >
                      {EQUIPOS.map((eq) => (
                        <option key={eq.id} value={eq.id}>
                          {eq.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-calypso-600">
                      Temperatura (°C)
                    </label>
                    <input
                      required
                      type="number"
                      step="0.1"
                      placeholder="Ej: 3.5"
                      value={form.temperatura}
                      onChange={(e) => setForm((f) => ({ ...f, temperatura: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-calypso-600">Turno</label>
                    <select
                      value={form.turno}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, turno: e.target.value as Turno }))
                      }
                      className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
                    >
                      {TURNOS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-calypso-600">Responsable</label>
                    <select
                      value={form.responsable}
                      onChange={(e) => setForm((f) => ({ ...f, responsable: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
                    >
                      {RESPONSABLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-calypso-600">Hora del registro</label>
                    <input
                      disabled
                      value={new Date().toLocaleString("es-CL", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      className="mt-1 w-full cursor-not-allowed rounded-lg border border-calypso-100 bg-calypso-50 px-3 py-2 text-sm text-calypso-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={enviando}
                    className="w-full rounded-lg bg-calypso-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-calypso-700 disabled:opacity-60"
                  >
                    {enviando ? "Guardando…" : "Guardar registro"}
                  </button>

                  {errorEnvio && (
                    <p className="text-center text-xs font-medium text-rose-600">{errorEnvio}</p>
                  )}
                  {confirmacion && (
                    <p className="text-center text-xs font-semibold text-blush-700">
                      ✓ {confirmacion}
                    </p>
                  )}
                </form>
              </>
            )}
          </div>
        </div>

        {/* Tabla de últimos registros */}
        <div className="mt-6 rounded-2xl border border-calypso-100 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-calypso-900">
            Últimos registros — {equipo.nombre}
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-calypso-400">
                  <th className="py-2 pr-4 font-medium">Fecha y hora</th>
                  <th className="py-2 pr-4 font-medium">Turno</th>
                  <th className="py-2 pr-4 font-medium">Responsable</th>
                  <th className="py-2 pr-4 font-medium">Temperatura</th>
                  <th className="py-2 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {historialEquipo.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-calypso-400">
                      Sin registros todavía.
                    </td>
                  </tr>
                )}
                {[...historialEquipo]
                  .reverse()
                  .slice(0, 8)
                  .map((r) => (
                    <tr key={r.id} className="border-t border-calypso-50">
                      <td className="py-2 pr-4 text-calypso-700">{formatHora(r.timestamp)}</td>
                      <td className="py-2 pr-4 text-calypso-700">{r.turno}</td>
                      <td className="py-2 pr-4 text-calypso-700">{r.responsable}</td>
                      <td className="py-2 pr-4 font-medium text-calypso-900">
                        {r.temperatura}°C
                      </td>
                      <td className="py-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            r.fueraDeRango
                              ? "bg-rose-100 text-rose-700"
                              : "bg-calypso-100 text-calypso-700"
                          }`}
                        >
                          {r.fueraDeRango ? "Fuera de rango" : "En rango"}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
