export type Turno = "Mañana" | "Tarde" | "Noche";

export type TipoEquipo = "Refrigerador" | "Congelador";

export interface Equipo {
  id: string;
  nombre: string;
  tipo: TipoEquipo;
  ubicacion: string;
  tempMin: number;
  tempMax: number;
}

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
