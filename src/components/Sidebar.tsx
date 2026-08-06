import { NavLink } from "react-router-dom";
import { MODULOS } from "../data/modules";
import { useAuth } from "../context/AuthContext";

function iniciales(texto: string) {
  return texto
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function Sidebar() {
  const { perfil, user, cerrarSesion } = useAuth();
  const esAdmin = perfil?.role === "admin";
  const nombreCuenta = esAdmin ? "Administrador" : (perfil?.sede ?? "Sede");
  const subtitulo = esAdmin ? "Todas las sedes" : user?.email;

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-calypso-100 bg-white">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-calypso-600 text-lg font-bold text-white">
          E
        </div>
        <div>
          <p className="text-base font-semibold text-calypso-900">EnNormaHoy</p>
          <p className="text-xs text-calypso-500">Panel del restaurante</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-blush-100 text-blush-700"
                : "text-calypso-700 hover:bg-calypso-50"
            }`
          }
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8} stroke="currentColor" className="h-5 w-5">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 11.5 12 4l8 7.5M6 10v9a1 1 0 0 0 1 1h3v-5h4v5h3a1 1 0 0 0 1-1v-9"
            />
          </svg>
          Inicio
        </NavLink>

        <p className="px-3 pt-5 pb-1 text-xs font-semibold uppercase tracking-wide text-calypso-400">
          Módulos
        </p>

        {MODULOS.map((modulo) => (
          <NavLink
            key={modulo.id}
            to={modulo.path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blush-100 text-blush-700"
                  : "text-calypso-700 hover:bg-calypso-50"
              }`
            }
          >
            <span className="shrink-0">{modulo.icono}</span>
            <span className="flex-1">{modulo.nombre}</span>
            {!modulo.activo && (
              <span className="rounded-full bg-calypso-100 px-2 py-0.5 text-[10px] font-semibold text-calypso-600">
                Pronto
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-calypso-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush-200 text-sm font-semibold text-blush-700">
            {iniciales(nombreCuenta) || "?"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-calypso-900">{nombreCuenta}</p>
            <p className="truncate text-xs text-calypso-500">{subtitulo}</p>
          </div>
        </div>
        <button
          onClick={() => void cerrarSesion()}
          className="mt-3 w-full rounded-lg border border-calypso-200 py-1.5 text-xs font-medium text-calypso-600 transition-colors hover:bg-calypso-50"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
