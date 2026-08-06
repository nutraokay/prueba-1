import { useAuth } from "../context/AuthContext";

interface TopBarProps {
  titulo: string;
  subtitulo?: string;
}

export function TopBar({ titulo, subtitulo }: TopBarProps) {
  const { perfil } = useAuth();
  const hoy = new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const etiquetaSede = perfil?.role === "admin" ? "Todas las sedes" : perfil?.sede;

  return (
    <header className="flex items-center justify-between border-b border-calypso-100 bg-white px-8 py-5">
      <div>
        <h1 className="text-xl font-semibold text-calypso-900">{titulo}</h1>
        {subtitulo && <p className="text-sm text-calypso-500">{subtitulo}</p>}
      </div>
      <div className="text-right">
        <p className="text-sm font-medium capitalize text-calypso-700">{hoy}</p>
        {etiquetaSede && <p className="text-xs text-calypso-400">{etiquetaSede}</p>}
      </div>
    </header>
  );
}
