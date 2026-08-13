export type Turno = "Mañana" | "Tarde" | "Noche";

export type TipoEquipo = "Refrigerador" | "Congelador";

export interface Equipo {
  id: string;
  sede: string;
  nombre: string;
  tipo: TipoEquipo;
  ubicacion: string;
  tempMin: number;
  tempMax: number;
  archivado: boolean;
}

export type DatosEquipo = Pick<Equipo, "nombre" | "tipo" | "ubicacion" | "tempMin" | "tempMax">;

export interface RegistroTemperatura {
  id: string;
  equipoId: string;
  temperatura: number;
  turno: Turno;
  timestamp: string; // ISO
  responsable: string;
  sede: string;
}

export interface RegistroConEstado extends RegistroTemperatura {
  fueraDeRango: boolean;
}
