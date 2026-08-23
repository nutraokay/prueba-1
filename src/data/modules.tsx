import type { ReactNode } from "react";

export interface ModuloConfig {
  id: string;
  path: string;
  nombre: string;
  descripcion: string;
  icono: ReactNode;
  activo: boolean;
}

const iconWrapper = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8} stroke="currentColor" className="h-5 w-5">
    {path}
  </svg>
);

export const MODULOS: ModuloConfig[] = [
  {
    id: "temperatura",
    path: "/temperatura",
    nombre: "Control de Temperatura",
    descripcion: "Refrigeradores y congeladores",
    activo: true,
    icono: iconWrapper(
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 14.5V4a2 2 0 1 1 4 0v10.5a4 4 0 1 1-4 0Z M12 8h2.5"
      />,
    ),
  },
  {
    id: "higiene",
    path: "/higiene-personal",
    nombre: "Higiene del Personal",
    descripcion: "Checklist de indumentaria",
    activo: false,
    icono: iconWrapper(
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21c0-3.9 3.6-7 8-7s8 3.1 8 7"
      />,
    ),
  },
  {
    id: "limpieza",
    path: "/limpieza-desinfeccion",
    nombre: "Limpieza y Desinfección",
    descripcion: "Checklist de cocina",
    activo: false,
    icono: iconWrapper(
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 3v4M7 7 5 21h4L7 7Zm10-2 3 3-9 9-4 1 1-4 9-9Z"
      />,
    ),
  },
  {
    id: "plagas",
    path: "/control-plagas",
    nombre: "Control de Plagas",
    descripcion: "Registro esporádico",
    activo: false,
    icono: iconWrapper(
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 8a4 4 0 0 1 4 4c0 3-2 3-2 6H10c0-3-2-3-2-6a4 4 0 0 1 4-4Zm0 0V4M8 6 6 4m10 2 2-2M6 12H3m18 0h-3M8 18l-2 2m10-2 2 2"
      />,
    ),
  },
  {
    id: "mantencion",
    path: "/mantencion-equipos",
    nombre: "Mantención de Equipos",
    descripcion: "Registro esporádico",
    activo: false,
    icono: iconWrapper(
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 1 5.4-5.4L15 12l-3-3 2.7-2.7Z"
      />,
    ),
  },
  {
    id: "capacitacion",
    path: "/capacitacion",
    nombre: "Capacitación al Personal",
    descripcion: "Registro esporádico",
    activo: false,
    icono: iconWrapper(
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3 2 8l10 5 8-4v6M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5"
      />,
    ),
  },
];
