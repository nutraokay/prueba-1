import { useAuth } from "../context/AuthContext";
import { useSidebar } from "../context/SidebarContext";

interface TopBarProps {
  titulo: string;
  subtitulo?: string;
}

export function TopBar({ titulo, subtitulo }: TopBarProps) {
  const { perfil } = useAuth();
  const { abrir } = useSidebar();
  const hoy = new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const etiquetaSede = perfil?.role === "admin" ? "Todas las sedes" : perfil?.sede;

  return (
    <header className="flex items-center justify-between gap-3 border-b border-calypso-100 bg-white px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={abrir}
          aria-label="Abrir menú"
          className="shrink-0 rounded-lg p-1.5 text-calypso-600 hover:bg-calypso-50 lg:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8} stroke="currentColor" className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-calypso-900 sm:text-xl">{titulo}</h1>
          {subtitulo && <p className="truncate text-sm text-calypso-500">{subtitulo}</p>}
        </div>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-sm font-medium capitalize text-calypso-700">{hoy}</p>
        {etiquetaSede && <p className="text-xs text-calypso-400">{etiquetaSede}</p>}
      </div>
    </header>
  );
}
