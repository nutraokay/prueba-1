import { useEffect, useMemo, useState, type FormEvent } from "react";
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
import { EquipoFormModal } from "../components/EquipoFormModal";
import { RESPONSABLES, TURNOS } from "../data/equipos";
import { SEDES } from "../data/sedes";
import { useTemperatureReadings } from "../hooks/useTemperatureReadings";
import { useEquipos } from "../hooks/useEquipos";
import { useAuth } from "../context/AuthContext";
import {
  conEstado,
  estadoDeEquipo,
  tieneAlertaSostenida,
  type EstadoEquipo,
} from "../lib/temperatureLogic";
import type { Equipo, Turno } from "../types/temperature";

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

function IconoLapiz() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8} stroke="currentColor" className="h-4 w-4">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m16.5 4.5 3 3L7.5 19.5H4.5v-3L16.5 4.5Z"
      />
    </svg>
  );
}

function IconoArchivar() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8} stroke="currentColor" className="h-4 w-4">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 7h16M4 7l1 12a1 1 0 0 0 1 .9h12a1 1 0 0 0 1-.9L20 7M4 7l1-3h14l1 3M10 11h4"
      />
    </svg>
  );
}

export function TemperatureControl() {
  const { perfil } = useAuth();
  const esAdmin = perfil?.role === "admin";

  const {
    equipos: equiposTodos,
    equiposArchivados,
    cargando: cargandoEquipos,
    error: errorEquipos,
    crearEquipo,
    editarEquipo,
    archivarEquipo,
  } = useEquipos();
  const { registros, cargando: cargandoRegistros, error: errorRegistros, agregarRegistro } =
    useTemperatureReadings();

  const [sedeActiva, setSedeActiva] = useState<string>(esAdmin ? SEDES[0] : (perfil?.sede ?? ""));
  const sedeFiltro = esAdmin ? sedeActiva : (perfil?.sede ?? undefined);

  const equiposVisibles = useMemo(
    () => (esAdmin ? equiposTodos.filter((e) => e.sede === sedeActiva) : equiposTodos),
    [equiposTodos, esAdmin, sedeActiva],
  );

  const [equipoSeleccionado, setEquipoSeleccionado] = useState<string | null>(null);
  const [modalEquipo, setModalEquipo] = useState<{ abierto: boolean; equipo: Equipo | null }>({
    abierto: false,
    equipo: null,
  });
  const [mostrarArchivados, setMostrarArchivados] = useState(false);

  // Si el equipo seleccionado ya no está en la lista visible (cambió de sede,
  // se archivó, o es la primera carga), selecciona el primero disponible.
  useEffect(() => {
    if (equiposVisibles.length === 0) {
      setEquipoSeleccionado(null);
      return;
    }
    if (!equiposVisibles.some((e) => e.id === equipoSeleccionado)) {
      setEquipoSeleccionado(equiposVisibles[0].id);
    }
  }, [equiposVisibles, equipoSeleccionado]);

  const [form, setForm] = useState({
    equipoId: "",
    temperatura: "",
    turno: TURNOS[0] as Turno,
    responsable: RESPONSABLES[0],
  });
  useEffect(() => {
    if (!form.equipoId && equiposVisibles.length > 0) {
      setForm((f) => ({ ...f, equipoId: equiposVisibles[0].id }));
    }
  }, [equiposVisibles, form.equipoId]);

  const [confirmacion, setConfirmacion] = useState<string | null>(null);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const equipo = equiposVisibles.find((e) => e.id === equipoSeleccionado) ?? null;
  const historialEquipo = useMemo(
    () => (equipo ? conEstado(equipo, registros, sedeFiltro) : []),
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
    if (Number.isNaN(temp) || !form.equipoId) return;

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

  async function handleArchivar(eq: Equipo) {
    const ok = window.confirm(
      `¿Archivar "${eq.nombre}"? Ya no vas a poder registrar temperaturas en él, pero su historial se conserva. Puedes reactivarlo después.`,
    );
    if (!ok) return;
    await archivarEquipo(eq.id, true);
  }

  const cargando = cargandoEquipos || cargandoRegistros;
  const error = errorEquipos ?? errorRegistros;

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

        {cargando && equiposTodos.length === 0 && (
          <div className="mb-6 rounded-2xl border border-calypso-100 bg-white px-4 py-3 text-sm text-calypso-500">
            Cargando…
          </div>
        )}

        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-calypso-900">Estado de equipos</h2>
          {!esAdmin && (
            <button
              onClick={() => setModalEquipo({ abierto: true, equipo: null })}
              className="rounded-lg bg-calypso-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-calypso-700"
            >
              + Agregar equipo
            </button>
          )}
        </div>

        {!cargando && equiposVisibles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-calypso-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-calypso-500">
              {esAdmin
                ? "Esta sede todavía no tiene equipos configurados."
                : "Todavía no agregas ningún refrigerador o congelador."}
            </p>
            {!esAdmin && (
              <button
                onClick={() => setModalEquipo({ abierto: true, equipo: null })}
                className="mt-4 rounded-lg bg-calypso-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-calypso-700"
              >
                Agregar tu primer equipo
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Estado de equipos */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {equiposVisibles.map((eq) => {
                const historial = conEstado(eq, registros, sedeFiltro);
                const est = estadoDeEquipo(historial);
                const ultimo = historial[historial.length - 1];
                const seleccionado = eq.id === equipoSeleccionado;
                return (
                  <div
                    key={eq.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setEquipoSeleccionado(eq.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setEquipoSeleccionado(eq.id);
                    }}
                    className={`cursor-pointer rounded-2xl border bg-white p-4 text-left shadow-sm transition-all ${
                      seleccionado
                        ? "border-calypso-400 ring-2 ring-calypso-200"
                        : "border-calypso-100 hover:border-calypso-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 flex-1 text-sm font-semibold text-calypso-900">
                        {eq.nombre}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${ESTADO_STYLE[est]}`}
                      >
                        {ESTADO_LABEL[est]}
                      </span>
                    </div>
                    {eq.ubicacion && <p className="mt-1 text-xs text-calypso-400">{eq.ubicacion}</p>}
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-2xl font-semibold text-calypso-800">
                        {ultimo ? `${ultimo.temperatura}°C` : "—"}
                      </p>
                      <p className="text-[11px] text-calypso-400">
                        Rango {eq.tempMin}° a {eq.tempMax}°C
                      </p>
                    </div>
                    {!esAdmin && (
                      <div className="mt-3 flex gap-2 border-t border-calypso-50 pt-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setModalEquipo({ abierto: true, equipo: eq });
                          }}
                          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-calypso-500 hover:bg-calypso-50"
                        >
                          <IconoLapiz /> Editar
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleArchivar(eq);
                          }}
                          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-calypso-500 hover:bg-calypso-50"
                        >
                          <IconoArchivar /> Archivar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {alertaSostenida && equipo && (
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

            {equipo && (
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
                        <LineChart
                          data={datosGrafico}
                          margin={{ top: 10, right: 16, bottom: 0, left: 0 }}
                        >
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
                        registra lecturas. Para registrar una temperatura, entra con la cuenta de
                        la sede correspondiente.
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-sm font-semibold text-calypso-900">
                        Registrar temperatura
                      </h2>
                      <p className="text-xs text-calypso-400">La hora se registra automáticamente</p>

                      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                        <div>
                          <label className="text-xs font-medium text-calypso-600">Equipo</label>
                          <select
                            value={form.equipoId}
                            onChange={(e) => setForm((f) => ({ ...f, equipoId: e.target.value }))}
                            className="mt-1 w-full rounded-lg border border-calypso-200 bg-calypso-50/50 px-3 py-2 text-sm text-calypso-900 outline-none focus:border-calypso-400 focus:ring-2 focus:ring-calypso-100"
                          >
                            {equiposVisibles.map((eq) => (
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
                            onChange={(e) =>
                              setForm((f) => ({ ...f, temperatura: e.target.value }))
                            }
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
                          <label className="text-xs font-medium text-calypso-600">
                            Responsable
                          </label>
                          <select
                            value={form.responsable}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, responsable: e.target.value }))
                            }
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
                          <label className="text-xs font-medium text-calypso-600">
                            Hora del registro
                          </label>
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
                          <p className="text-center text-xs font-medium text-rose-600">
                            {errorEnvio}
                          </p>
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
            )}

            {/* Tabla de últimos registros */}
            {equipo && (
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
                            <td className="py-2 pr-4 text-calypso-700">
                              {formatHora(r.timestamp)}
                            </td>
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
            )}
          </>
        )}

        {/* Equipos archivados (solo cuentas de sede) */}
        {!esAdmin && equiposArchivados.length > 0 && (
          <div className="mt-6">
            <button
              onClick={() => setMostrarArchivados((v) => !v)}
              className="text-xs font-semibold uppercase tracking-wide text-calypso-400 hover:text-calypso-600"
            >
              {mostrarArchivados ? "Ocultar" : "Ver"} equipos archivados ({equiposArchivados.length})
            </button>
            {mostrarArchivados && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {equiposArchivados.map((eq) => (
                  <div
                    key={eq.id}
                    className="rounded-2xl border border-calypso-100 bg-calypso-50/50 p-4 opacity-75"
                  >
                    <p className="text-sm font-semibold text-calypso-700">{eq.nombre}</p>
                    <p className="mt-1 text-xs text-calypso-400">
                      Rango {eq.tempMin}° a {eq.tempMax}°C
                    </p>
                    <button
                      onClick={() => void archivarEquipo(eq.id, false)}
                      className="mt-3 text-xs font-medium text-calypso-600 hover:text-calypso-800"
                    >
                      Reactivar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {modalEquipo.abierto && (
        <EquipoFormModal
          equipoInicial={modalEquipo.equipo}
          onGuardar={(datos) =>
            modalEquipo.equipo ? editarEquipo(modalEquipo.equipo.id, datos) : crearEquipo(datos)
          }
          onCerrar={() => setModalEquipo({ abierto: false, equipo: null })}
        />
      )}
    </div>
  );
}
