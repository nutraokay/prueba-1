import { Link } from "react-router-dom";
import { TopBar } from "../components/TopBar";
import { MODULOS } from "../data/modules";
import { EQUIPOS } from "../data/equipos";
import { SEDES } from "../data/sedes";
import { useTemperatureReadings } from "../hooks/useTemperatureReadings";
import { conEstado, estadoDeEquipo } from "../lib/temperatureLogic";
import { useAuth } from "../context/AuthContext";

export function Dashboard() {
  const { perfil } = useAuth();
  const { registros } = useTemperatureReadings();
  const esAdmin = perfil?.role === "admin";

  // El admin ve las 3 sedes juntas: cada combinación equipo × sede es un
  // refrigerador físico distinto, así que se evalúan por separado y no se
  // mezclan (evita que una sede "buena" tape una alerta de otra sede).
  const combinaciones = esAdmin
    ? EQUIPOS.flatMap((equipo) => SEDES.map((sede) => ({ equipo, sede })))
    : EQUIPOS.map((equipo) => ({ equipo, sede: perfil?.sede ?? undefined }));

  const estadosEquipos = combinaciones.map(({ equipo, sede }) => ({
    equipo,
    sede,
    estado: estadoDeEquipo(conEstado(equipo, registros, sede)),
  }));
  const enAlerta = estadosEquipos.filter((e) => e.estado === "alerta").length;
  const enAtencion = estadosEquipos.filter((e) => e.estado === "atencion").length;
  const registrosHoy = registros.filter(
    (r) => new Date(r.timestamp).toDateString() === new Date().toDateString(),
  ).length;
  const saludo = esAdmin ? "Hola, Administrador 👋" : `Hola, ${perfil?.sede} 👋`;

  return (
    <div className="flex h-full flex-col">
      <TopBar
        titulo={saludo}
        subtitulo="Resumen del cumplimiento sanitario de hoy"
      />

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <ResumenCard
            label="Equipos monitoreados"
            valor={String(combinaciones.length)}
            tono="calypso"
            detalle={esAdmin ? "En las 3 sedes" : "Refrigeradores y congeladores"}
          />
          <ResumenCard
            label="Registros de hoy"
            valor={String(registrosHoy)}
            tono="calypso"
            detalle="Temperaturas registradas"
          />
          <ResumenCard
            label="Alertas activas"
            valor={String(enAlerta)}
            tono={enAlerta > 0 ? "alerta" : "ok"}
            detalle={
              enAlerta > 0
                ? "Requieren acción inmediata"
                : enAtencion > 0
                  ? `${enAtencion} equipo(s) en observación`
                  : "Todo dentro de rango"
            }
          />
        </div>

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-base font-semibold text-calypso-900">Módulos de la plataforma</h2>
          <Link
            to="/temperatura"
            className="text-sm font-medium text-blush-600 hover:text-blush-700"
          >
            Ir a Control de Temperatura →
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULOS.map((modulo) => (
            <ModuloCard
              key={modulo.id}
              nombre={modulo.nombre}
              descripcion={modulo.descripcion}
              path={modulo.path}
              activo={modulo.activo}
              badge={
                modulo.id === "temperatura" && enAlerta > 0
                  ? `${enAlerta} alerta${enAlerta > 1 ? "s" : ""}`
                  : undefined
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ResumenCard({
  label,
  valor,
  detalle,
  tono,
}: {
  label: string;
  valor: string;
  detalle: string;
  tono: "calypso" | "alerta" | "ok";
}) {
  const tonos = {
    calypso: "text-calypso-700",
    alerta: "text-rose-600",
    ok: "text-calypso-700",
  } as const;

  return (
    <div className="rounded-2xl border border-calypso-100 bg-white p-5 shadow-sm">
      <p className="text-sm text-calypso-500">{label}</p>
      <p className={`mt-2 text-3xl font-semibold ${tonos[tono]}`}>{valor}</p>
      <p className="mt-1 text-xs text-calypso-400">{detalle}</p>
    </div>
  );
}

function ModuloCard({
  nombre,
  descripcion,
  path,
  activo,
  badge,
}: {
  nombre: string;
  descripcion: string;
  path: string;
  activo: boolean;
  badge?: string;
}) {
  return (
    <Link
      to={path}
      className="group flex flex-col justify-between rounded-2xl border border-calypso-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between">
          <h3 className="text-sm font-semibold text-calypso-900 group-hover:text-calypso-700">
            {nombre}
          </h3>
          {badge && (
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-semibold text-white">
              {badge}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-xs text-calypso-500">{descripcion}</p>
      </div>
      <span
        className={`mt-4 inline-flex w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold ${
          activo ? "bg-calypso-100 text-calypso-700" : "bg-blush-100 text-blush-600"
        }`}
      >
        {activo ? "Disponible" : "Próximamente"}
      </span>
    </Link>
  );
}
