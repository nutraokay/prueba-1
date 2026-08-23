import { TopBar } from "../components/TopBar";
import type { ModuloConfig } from "../data/modules";

export function Placeholder({ modulo }: { modulo: ModuloConfig }) {
  return (
    <div className="flex h-full flex-col">
      <TopBar titulo={modulo.nombre} subtitulo={modulo.descripcion} />
      <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-dashed border-calypso-200 bg-white px-10 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-calypso-50 text-calypso-500">
            <span className="scale-150">{modulo.icono}</span>
          </div>
          <h2 className="text-lg font-semibold text-calypso-900">Próximamente</h2>
          <p className="text-sm text-calypso-500">
            El módulo <span className="font-medium text-calypso-700">{modulo.nombre}</span> está en
            desarrollo y estará disponible en una próxima versión de la plataforma.
          </p>
          <span className="mt-2 rounded-full bg-blush-100 px-4 py-1.5 text-xs font-semibold text-blush-700">
            En construcción
          </span>
        </div>
      </div>
    </div>
  );
}
